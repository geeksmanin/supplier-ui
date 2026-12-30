import { useState, useCallback } from 'react';
import { useToast } from '@geeksman/core-ui';
import { GstTaxpayerDetailsResponse } from '../components/organisations/cards/types';
import { fetchOfficialGstCaptcha, fetchOfficialGstTaxpayerDetails } from '../components/organisations/services/gstService';

export interface GstCaptchaData {
  captcha: string; // Base64 image data or string
  cookies: string;
}

export interface UseGovtGSTPortalReturn {
  captchaData: GstCaptchaData | null;
  taxpayerDetails: GstTaxpayerDetailsResponse | null;
  loadingCaptcha: boolean;
  loadingLookup: boolean;
  error: string | null;
  fetchGstCaptcha: () => Promise<GstCaptchaData | null>;
  lookupGstTaxpayer: (gstin: string, captcha?: string, cookies?: string) => Promise<GstTaxpayerDetailsResponse | null>;
  reset: () => void;
}

export function useGovtGSTPortal(): UseGovtGSTPortalReturn {
  const [captchaData, setCaptchaData] = useState<GstCaptchaData | null>(null);
  const [taxpayerDetails, setTaxpayerDetails] = useState<GstTaxpayerDetailsResponse | null>(null);
  const [loadingCaptcha, setLoadingCaptcha] = useState(false);
  const [loadingLookup, setLoadingLookup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const fetchGstCaptcha = useCallback(async (): Promise<GstCaptchaData | null> => {
    setLoadingCaptcha(true);
    setError(null);
    try {
      const data = await fetchOfficialGstCaptcha();
      const parsed: GstCaptchaData = {
        captcha: data?.captchaBase64 || '',
        cookies: (data as any)?.cookies || '',
      };
      setCaptchaData(parsed);
      return parsed;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Could not fetch GST captcha';
      setError(msg);
      console.warn('[useGovtGSTPortal] Could not fetch GST captcha:', err);
      return null;
    } finally {
      setLoadingCaptcha(false);
    }
  }, []);

  const lookupGstTaxpayer = useCallback(
    async (gstin: string, captcha = '', cookies = ''): Promise<GstTaxpayerDetailsResponse | null> => {
      const trimmedGstin = gstin.trim().toUpperCase();
      if (!trimmedGstin) {
        const msg = 'Please enter a valid GSTIN';
        setError(msg);
        showToast(msg, 'error');
        return null;
      }

      setLoadingLookup(true);
      setError(null);
      try {
        const resolvedCookies = cookies || captchaData?.cookies || '';
        const details = await fetchOfficialGstTaxpayerDetails(trimmedGstin, captcha.trim(), resolvedCookies.trim());
        const raw = details?.raw || {};
        if (!raw) {
          throw new Error('No taxpayer details returned for this GSTIN.');
        }

        const pradr = raw.pradr?.addr || {};
        const parsed: GstTaxpayerDetailsResponse = {
          gstin: raw.gstin || trimmedGstin,
          legal_name: raw.lgnm || raw.legal_name || '',
          trade_name: raw.tradeNam || raw.trade_name || raw.lgnm || '',
          constitution_of_business: raw.ctb || raw.constitution_of_business || '',
          taxpayer_type: raw.dty || raw.taxpayer_type || '',
          status: raw.sts || raw.status || 'Active',
          registration_date: raw.rgdt || '',
          principal_address: {
            address_line1: [pradr.bno, pradr.bnm, pradr.st].filter(Boolean).join(', ') || pradr.loc || '',
            address_line2: [pradr.loc, pradr.dst].filter(Boolean).join(', '),
            city: pradr.city || pradr.dst || '',
            district: pradr.dst || '',
            state: pradr.stcd || raw.stcd || '',
            pincode: pradr.pncd || '',
          },
        };

        setTaxpayerDetails(parsed);
        return parsed;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to verify GSTIN';
        setError(msg);
        showToast(msg, 'error');
        return null;
      } finally {
        setLoadingLookup(false);
      }
    },
    [captchaData, showToast]
  );

  const reset = useCallback(() => {
    setCaptchaData(null);
    setTaxpayerDetails(null);
    setError(null);
  }, []);

  return {
    captchaData,
    taxpayerDetails,
    loadingCaptcha,
    loadingLookup,
    error,
    fetchGstCaptcha,
    lookupGstTaxpayer,
    reset,
  };
}
