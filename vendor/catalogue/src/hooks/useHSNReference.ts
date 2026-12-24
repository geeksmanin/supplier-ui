import { useState, useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface HSNRecord {
  hsn: string;
  description: string;
  chapter?: number;
  chapter_title?: string;
  igst: number;
  bcd?: number;
  sws?: number;
  cess?: number;
}

const hsnCache = new Map<string, HSNRecord | null>();

/**
 * Invalidates cached HSN reference records (single code or entire cache).
 * Should be called whenever a tenant custom HSN override is created, updated, or deleted.
 */
export function invalidateHSNReferenceCache(code?: string): void {
  if (code) {
    hsnCache.delete(String(code).trim());
  } else {
    hsnCache.clear();
  }
}

export const createCatalogueHsnMaster = (payload: {
  code: string;
  description?: string;
  tax_rules: { tax_type: string; rate: number }[];
}) => apiClient.post('/catalogue/hsn-masters', payload);

/**
 * Looks up HSN master record by code (e.g. 1349, 3923, 8471).
 * Uses GET /catalogue/hsn-reference/:code.
 */
export async function lookupHSNReference(code: string): Promise<HSNRecord | null> {
  if (!code) return null;
  const cleanCode = String(code).trim();
  if (!cleanCode) return null;

  if (hsnCache.has(cleanCode)) {
    return hsnCache.get(cleanCode) || null;
  }

  try {
    const res = await apiClient.get(`/catalogue/hsn-reference/${encodeURIComponent(cleanCode)}`)
      .catch(() => null);

    let record: HSNRecord | null = null;
    if (res?.data?.data) {
      if (Array.isArray(res.data.data.records) && res.data.data.records.length > 0) {
        record = res.data.data.records[0];
      } else if (res.data.data.hsn) {
        record = res.data.data;
      }
    } else if (res?.data?.hsn) {
      record = res.data;
    }

    hsnCache.set(cleanCode, record);
    return record;
  } catch (err) {
    console.warn(`Failed to lookup HSN record for ${cleanCode}:`, err);
    hsnCache.set(cleanCode, null);
    return null;
  }
}

export function useHSNReference() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookupHSN = useCallback(async (code: string): Promise<HSNRecord | null> => {
    if (!code) return null;
    setLoading(true);
    setError(null);
    try {
      const record = await lookupHSNReference(code);
      return record;
    } catch (err: any) {
      setError(err?.message || 'Failed to lookup HSN');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    lookupHSN,
    loading,
    error,
  };
}
