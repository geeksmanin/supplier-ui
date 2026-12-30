import { useState, useEffect, useCallback, useRef } from 'react';
import { normalizeSearchToken } from '@geeksman/core-ui';
import { Organisation, OrganisationBaseFilter, UpsertOrganisationOptions } from './types';
import { organisationService } from './services/organisationService';

export interface UseOrganisationsOptions {
  /** If false, does not fetch automatically on mount. Default: true */
  autoFetch?: boolean;
  /** Max records to return. Default: 50 */
  limit?: number;
  /** Fixed base filters applied to every search */
  baseFilter?: OrganisationBaseFilter;
}

export interface UseOrganisationsReturn {
  organisations: Organisation[];
  isLoading: boolean;
  error: string | null;
  /** Search organisations by name or code */
  searchOrganisations: (searchTerm: string) => Promise<Organisation[]>;
  /** Get a single organisation by ID (checks cache first, then API) */
  getOrganisationById: (id: string) => Promise<Organisation | null>;
  /** Force-refresh the current list */
  refresh: () => Promise<void>;
  /** Direct map of cached organisations by ID */
  cache: Record<string, Organisation>;
  /** Create a new organisation */
  createOrganisation: (payload: any) => Promise<Organisation>;
  /** Update an existing organisation */
  updateOrganisation: (id: string, payload: any) => Promise<Organisation>;
  /** Upsert organisation: updates if exists by code/tax_number or creates new, auto-provisions credentials */
  upsertOrganisation: (
    payload: any,
    options?: UpsertOrganisationOptions
  ) => Promise<{ organisation: Organisation; contactId?: string }>;
}

export function useOrganisations(options: UseOrganisationsOptions = {}): UseOrganisationsReturn {
  const { autoFetch = true, limit = 50, baseFilter } = options;

  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, Organisation>>({});

  const cacheRef = useRef<Record<string, Organisation>>({});
  cacheRef.current = cache;

  const baseFilterRef = useRef(baseFilter);
  baseFilterRef.current = baseFilter;

  // Search organisations
  const searchOrganisations = useCallback(
    async (searchTerm: string): Promise<Organisation[]> => {
      setIsLoading(true);
      setError(null);
      try {
        const list = await organisationService.searchOrganisations(
          searchTerm,
          baseFilterRef.current,
          limit
        );

        // Update local cache
        const nextCache = { ...cacheRef.current };
        list.forEach((org) => {
          if (org?.id) {
            nextCache[org.id] = org;
          }
        });
        setCache(nextCache);
        setOrganisations(list);
        return list;
      } catch (err: any) {
        if (err?.name === 'AbortError' || err?.name === 'CanceledError') {
          return [];
        }
        setError('Failed to fetch organisations');

        // Client-side fuzzy fallback if network fails
        if (searchTerm.trim()) {
          const normQuery = normalizeSearchToken(searchTerm.trim());
          const fallback = Object.values(cacheRef.current).filter((org) => {
            const normName = normalizeSearchToken(org.name || '');
            const normCode = normalizeSearchToken(org.code || '');
            return normName.includes(normQuery) || normCode.includes(normQuery);
          });
          return fallback;
        }
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    [limit]
  );

  // Fetch single organisation by ID
  const getOrganisationById = useCallback(async (id: string): Promise<Organisation | null> => {
    if (!id) return null;
    if (cacheRef.current[id]) {
      return cacheRef.current[id];
    }
    try {
      const org = await organisationService.getOrganisationById(id);
      if (org?.id) {
        setCache((prev) => ({ ...prev, [org.id]: org }));
        return org;
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const refresh = useCallback(async () => {
    await searchOrganisations('');
  }, [searchOrganisations]);

  // Initial load
  useEffect(() => {
    if (autoFetch) {
      searchOrganisations('');
    }
  }, [autoFetch, searchOrganisations]);

  // Create organisation
  const createOrganisation = useCallback(async (payload: any): Promise<Organisation> => {
    setIsLoading(true);
    setError(null);
    try {
      const org = await organisationService.createOrganisation(payload);
      if (org?.id) {
        setCache((prev) => ({ ...prev, [org.id]: org }));
        setOrganisations((prev) => [org, ...prev.filter((o) => o.id !== org.id)]);
      }
      return org;
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to create organisation');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update organisation
  const updateOrganisation = useCallback(async (id: string, payload: any): Promise<Organisation> => {
    setIsLoading(true);
    setError(null);
    try {
      const org = await organisationService.updateOrganisation(id, payload);
      if (org?.id) {
        setCache((prev) => ({ ...prev, [org.id]: org }));
        setOrganisations((prev) => prev.map((o) => (o.id === org.id ? org : o)));
      }
      return org;
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to update organisation');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Upsert organisation
  const upsertOrganisation = useCallback(
    async (
      payload: any,
      options: UpsertOrganisationOptions = {}
    ): Promise<{ organisation: Organisation; contactId?: string }> => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await organisationService.upsertOrganisation(payload, options);
        const { organisation: org, contactId } = result;
        if (org?.id) {
          setCache((prev) => ({ ...prev, [org.id]: org }));
          setOrganisations((prev) => {
            const exists = prev.some((o) => o.id === org.id);
            return exists ? prev.map((o) => (o.id === org.id ? org : o)) : [org, ...prev];
          });
        }
        return { organisation: org, contactId };
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || 'Failed to upsert organisation');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return {
    organisations,
    isLoading,
    error,
    searchOrganisations,
    getOrganisationById,
    refresh,
    cache,
    createOrganisation,
    updateOrganisation,
    upsertOrganisation,
  };
}
