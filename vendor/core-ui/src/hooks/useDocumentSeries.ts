import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  DocumentSeries,
  DocumentType,
  fetchDocumentSeriesList,
} from '../services/documentSeriesService';

export const DOCUMENT_SERIES_UPDATED_EVENT = 'document_series_updated';

export function dispatchDocumentSeriesUpdated(documentType?: DocumentType) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(DOCUMENT_SERIES_UPDATED_EVENT, { detail: { documentType } })
    );
  }
}

export interface UseDocumentSeriesOptions {
  documentType: DocumentType;
  businessCode?: string;
  preferredSeriesCode?: string;
  preferredSeriesId?: number;
  activeOnly?: boolean;
  enabled?: boolean;
}

export interface UseDocumentSeriesResult {
  seriesList: DocumentSeries[];
  defaultSeriesId?: number;
  selectedSeriesId?: number;
  selectedSeriesCode: string;
  selectedSeries: DocumentSeries | null;
  nextPreview: string;
  allowManualOverride: boolean;
  loading: boolean;
  error: string | null;
  selectSeriesById: (id: number | undefined) => void;
  selectSeriesByCode: (code: string) => void;
  refresh: () => Promise<void>;
}

export function useDocumentSeries(options: UseDocumentSeriesOptions): UseDocumentSeriesResult {
  const {
    documentType,
    businessCode,
    preferredSeriesCode,
    preferredSeriesId,
    activeOnly = true,
    enabled = true,
  } = options;

  const [seriesList, setSeriesList] = useState<DocumentSeries[]>([]);
  const [defaultSeriesId, setDefaultSeriesId] = useState<number | undefined>(undefined);
  const [selectedSeriesId, setSelectedSeriesId] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!enabled || !documentType) {
      setSeriesList([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDocumentSeriesList({
        document_type: documentType,
        business_code: businessCode || undefined,
        active_only: activeOnly,
      });
      const items = res.items || [];
      setSeriesList(items);
      setDefaultSeriesId(res.default_series_id);

      setSelectedSeriesId((prevId) => {
        if (preferredSeriesId && items.some((s) => s.id === preferredSeriesId)) {
          return preferredSeriesId;
        }
        if (preferredSeriesCode) {
          const prefMatch = items.find(
            (s) => s.series_code.toUpperCase() === preferredSeriesCode.toUpperCase()
          );
          if (prefMatch) return prefMatch.id;
        }
        if (prevId && items.some((s) => s.id === prevId)) {
          return prevId;
        }
        if (res.default_series_id && items.some((s) => s.id === res.default_series_id)) {
          return res.default_series_id;
        }
        const def = items.find((s) => s.is_default);
        return def?.id ?? items[0]?.id;
      });
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load document series');
    } finally {
      setLoading(false);
    }
  }, [enabled, documentType, businessCode, activeOnly, preferredSeriesCode, preferredSeriesId]);

  useEffect(() => {
    void load();
  }, [load]);

  // Apply preferredSeriesCode / preferredSeriesId dynamically when e.g. POS counter switches
  useEffect(() => {
    if (!seriesList.length) return;
    if (preferredSeriesId) {
      const byId = seriesList.find((s) => s.id === preferredSeriesId);
      if (byId) {
        setSelectedSeriesId(byId.id);
        return;
      }
    }
    if (preferredSeriesCode) {
      const byCode = seriesList.find(
        (s) => s.series_code.toUpperCase() === preferredSeriesCode.toUpperCase()
      );
      if (byCode) {
        setSelectedSeriesId(byCode.id);
      }
    }
  }, [preferredSeriesCode, preferredSeriesId, seriesList]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handler = (ev: Event) => {
      const custom = ev as CustomEvent<{ documentType?: DocumentType }>;
      if (!custom.detail?.documentType || custom.detail.documentType === documentType) {
        void load();
      }
    };
    window.addEventListener(DOCUMENT_SERIES_UPDATED_EVENT, handler);
    return () => window.removeEventListener(DOCUMENT_SERIES_UPDATED_EVENT, handler);
  }, [documentType, load]);

  const selectSeriesById = useCallback((id: number | undefined) => {
    setSelectedSeriesId(id);
  }, []);

  const selectSeriesByCode = useCallback(
    (code: string) => {
      const found = seriesList.find(
        (s) => s.series_code.toUpperCase() === (code || '').trim().toUpperCase()
      );
      if (found) {
        setSelectedSeriesId(found.id);
      }
    },
    [seriesList]
  );

  const selectedSeries = useMemo(
    () => seriesList.find((s) => s.id === selectedSeriesId) || null,
    [seriesList, selectedSeriesId]
  );

  return {
    seriesList,
    defaultSeriesId,
    selectedSeriesId: selectedSeries?.id,
    selectedSeriesCode: selectedSeries?.series_code || '',
    selectedSeries,
    nextPreview: selectedSeries?.next_preview || '',
    allowManualOverride: selectedSeries ? selectedSeries.allow_manual_override : true,
    loading,
    error,
    selectSeriesById,
    selectSeriesByCode,
    refresh: load,
  };
}
