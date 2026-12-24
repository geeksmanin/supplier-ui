import { useState, useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';
import { lookupHSNReference, invalidateHSNReferenceCache, HSNRecord } from './useHSNReference';

export interface HSNTaxResolution {
  hsn: string;
  taxRate: number;       // e.g. 18
  cgstRate: number;      // e.g. 9
  sgstRate: number;      // e.g. 9
  igstRate: number;      // e.g. 18 (or 0 if intra-state)
  isInterState: boolean;
  description?: string;
}

// Module-level in-memory cache and in-flight promise deduplication (Singleflight pattern)
const taxRateCache = new Map<string, number>();
const inFlightRequests = new Map<string, Promise<number>>();

/**
 * Invalidates cached HSN tax rates and underlying HSN reference records.
 */
export function invalidateHSNCache(code?: string): void {
  if (code) {
    const clean = String(code).trim();
    taxRateCache.delete(clean);
    inFlightRequests.delete(clean);
  } else {
    taxRateCache.clear();
    inFlightRequests.clear();
  }
  invalidateHSNReferenceCache(code);
}

/**
 * Extracts normalized HSN code from any product or variant payload structure.
 */
export function extractHSNCode(productOrVariant: any): string {
  if (!productOrVariant) return '';
  const raw =
    productOrVariant.hsn ||
    productOrVariant.hsn_code ||
    productOrVariant.hsnCode ||
    productOrVariant.product?.hsn ||
    productOrVariant.product?.hsn_code ||
    productOrVariant.product?.hsnCode ||
    '';
  return String(raw).trim();
}

/**
 * Extracts 2-digit Indian GST state code from GSTIN or state code field.
 */
export function extractStateCode(gstinOrCode?: string): string {
  if (!gstinOrCode) return '';
  const trimmed = String(gstinOrCode).trim();
  if (trimmed.length >= 2 && /^\d{2}/.test(trimmed)) {
    return trimmed.substring(0, 2);
  }
  return '';
}

/**
 * Resolves the GST tax rate for an HSN code with singleflight request deduplication and in-memory caching.
 */
export async function resolveHSNTaxRate(hsnCode: string): Promise<number> {
  const cleanCode = String(hsnCode).trim();
  if (!cleanCode) return 0;

  if (taxRateCache.has(cleanCode)) {
    return taxRateCache.get(cleanCode)!;
  }

  if (inFlightRequests.has(cleanCode)) {
    return inFlightRequests.get(cleanCode)!;
  }

  const reqPromise = (async () => {
    try {
      const rec = await lookupHSNReference(cleanCode);
      if (rec && typeof rec.igst === 'number' && !isNaN(rec.igst)) {
        taxRateCache.set(cleanCode, rec.igst);
        return rec.igst;
      }
      taxRateCache.set(cleanCode, 0);
      return 0;
    } catch (err) {
      console.warn(`Failed to resolve tax rate for HSN ${cleanCode}:`, err);
      taxRateCache.set(cleanCode, 0);
      return 0;
    } finally {
      inFlightRequests.delete(cleanCode);
    }
  })();

  inFlightRequests.set(cleanCode, reqPromise);
  return reqPromise;
}

/**
 * useHsnTaxResolver — Canonical domain hook for HSN & GST resolution (ADR-20261123-hsn-tax-resolver).
 * Encapsulates:
 *   1. Hierarchical HSN inheritance (Variant ➔ Parent Product)
 *   2. Singleflight promise deduplication & in-memory caching for high-speed POS scanning
 *   3. Intra-state (CGST/SGST) vs Inter-state (IGST) tax distribution
 *   4. Direct compatibility with FastVoucherEntryLayout catalogConfig.resolveTaxRate
 */
export function useHsnTaxResolver() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fast Voucher compatible callback: (productOrVariant) => Promise<number>
   */
  const resolveTaxRate = useCallback(async (productOrVariant: any): Promise<number> => {
    if (!productOrVariant) return 0;

    // 1. Direct explicit tax rate on entity or parent product takes highest precedence
    const directRate = Number(
      productOrVariant.tax_percent ??
      productOrVariant.tax_rate ??
      productOrVariant.gst_rate ??
      productOrVariant.igst ??
      productOrVariant.product?.tax_percent ??
      productOrVariant.product?.tax_rate ??
      productOrVariant.product?.gst_rate ??
      0
    );
    if (directRate > 0) {
      return directRate;
    }

    // 2. Resolve via HSN code lookup
    const hsn = extractHSNCode(productOrVariant);
    if (!hsn) return 0;

    return resolveHSNTaxRate(hsn);
  }, []);

  /**
   * Resolves complete tax breakdown including state split (CGST, SGST, IGST).
   */
  const resolveTaxBreakdown = useCallback(async (
    productOrVariant: any,
    party?: { gstin?: string; state_code?: string; state?: string } | null,
    branchStateCode?: string
  ): Promise<HSNTaxResolution> => {
    setLoading(true);
    setError(null);
    try {
      const hsn = extractHSNCode(productOrVariant);
      const taxRate = await resolveTaxRate(productOrVariant);

      const partyState = party?.state_code || extractStateCode(party?.gstin);
      const branchState = branchStateCode || (typeof window !== 'undefined' ? localStorage.getItem('branch_state_code') || '' : '');

      const isInterState = Boolean(partyState && branchState && partyState !== branchState);

      const half = +(taxRate / 2).toFixed(2);
      const cgstRate = isInterState ? 0 : half;
      const sgstRate = isInterState ? 0 : +(taxRate - half).toFixed(2);
      const igstRate = isInterState ? taxRate : 0;

      return {
        hsn,
        taxRate,
        cgstRate,
        sgstRate,
        igstRate,
        isInterState,
      };
    } catch (err: any) {
      const msg = err?.message || 'Failed to resolve tax breakdown';
      setError(msg);
      return {
        hsn: extractHSNCode(productOrVariant),
        taxRate: 0,
        cgstRate: 0,
        sgstRate: 0,
        igstRate: 0,
        isInterState: false,
      };
    } finally {
      setLoading(false);
    }
  }, [resolveTaxRate]);

  return {
    resolveTaxRate,
    resolveTaxBreakdown,
    lookupHSN: lookupHSNReference,
    loading,
    error,
  };
}

export const useHSNTaxResolver = useHsnTaxResolver;
export default useHsnTaxResolver;
