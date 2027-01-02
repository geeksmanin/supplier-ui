import { useState, useEffect, useCallback } from 'react';
import { usePicklistMaster } from './usePicklistMaster';

export interface DesignationOption {
  value: string;
  label: string;
  code?: string;
}

interface PicklistDesignationItem {
  name?: string;
  code?: string;
}

interface PicklistResponseShape {
  data?: PicklistDesignationItem[];
}

const DEFAULT_DESIGNATION_FALLBACK: DesignationOption[] = [
  { value: 'Owner / Proprietor', label: 'Owner / Proprietor' },
  { value: 'Partner', label: 'Partner' },
  { value: 'Director', label: 'Director' },
  { value: 'CEO / Founder', label: 'CEO / Founder' },
  { value: 'Manager', label: 'Manager' },
  { value: 'Accountant', label: 'Accountant' },
  { value: 'Procurement Head', label: 'Procurement Head' },
  { value: 'Sales Executive', label: 'Sales Executive' },
  { value: 'Pharmacist', label: 'Pharmacist' },
  { value: 'Authorized Signatory', label: 'Authorized Signatory' },
  { value: 'Staff', label: 'Staff' },
  { value: 'Other', label: 'Other' },
];

const cachedByEndpoint: Record<string, DesignationOption[]> = {};
const inflightByEndpoint: Record<string, Promise<DesignationOption[]> | null> = {};

export function invalidateContactDesignationsCache() {
  Object.keys(cachedByEndpoint).forEach((k) => delete cachedByEndpoint[k]);
}

export function useContactDesignations(customerScope = false) {
  const endpoint = customerScope ? '/contacts/customer/contact-designations' : '/contacts/contact-designations';
  const { fetchPicklist } = usePicklistMaster();
  const [options, setOptions] = useState<DesignationOption[]>(
    cachedByEndpoint[endpoint] || DEFAULT_DESIGNATION_FALLBACK
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadDesignations = useCallback(async (force = false) => {
    if (!force && cachedByEndpoint[endpoint]?.length) {
      setOptions(cachedByEndpoint[endpoint]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (!inflightByEndpoint[endpoint] || force) {
        inflightByEndpoint[endpoint] = fetchPicklist(endpoint, { status: 'ACTIVE', limit: 200 }).then(
          (list: PicklistDesignationItem[] | PicklistResponseShape) => {
            const items = Array.isArray(list) ? list : Array.isArray(list?.data) ? list.data : [];
            const mapped: DesignationOption[] = items
              .filter((item): item is PicklistDesignationItem & { name: string } => Boolean(item?.name))
              .map((item) => ({
                value: String(item.name),
                label: String(item.name),
                code: item.code ? String(item.code) : undefined,
              }));
            if (mapped.length > 0) {
              cachedByEndpoint[endpoint] = mapped;
              return mapped;
            }
            return DEFAULT_DESIGNATION_FALLBACK;
          }
        );
      }
      const resolved = await inflightByEndpoint[endpoint];
      if (resolved && resolved.length > 0) {
        setOptions(resolved);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load designations');
      setOptions(DEFAULT_DESIGNATION_FALLBACK);
    } finally {
      inflightByEndpoint[endpoint] = null;
      setLoading(false);
    }
  }, [endpoint, fetchPicklist]);

  useEffect(() => {
    void loadDesignations();
  }, [loadDesignations]);

  return { options, loading, error, refresh: () => loadDesignations(true) };
}
