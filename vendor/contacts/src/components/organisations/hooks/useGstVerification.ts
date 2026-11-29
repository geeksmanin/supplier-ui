import { useState, useCallback, useEffect } from 'react';
import { INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import {
  fetchOfficialGstCaptcha,
  fetchOfficialGstTaxpayerDetails,
  OfficialGstTaxpayerDetails,
} from '../services/gstService';

export interface ParsedGstTaxpayerDetails {
  gstin: string;
  legalName: string;
  tradeName: string;
  constitution: string;
  pan: string;
  placeOfSupply: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  status?: string;
  taxpayerType?: string;
  raw?: any;
}

export interface UseGstVerificationOptions {
  initialGstin?: string;
  onGstVerified?: (parsed: ParsedGstTaxpayerDetails, raw: OfficialGstTaxpayerDetails) => void;
  onError?: (errMsg: string) => void;
}

export function parseTaxpayerDetails(details: OfficialGstTaxpayerDetails): ParsedGstTaxpayerDetails {
  const raw = details.raw || {};
  const pradr = raw.pradr?.addr || {};

  // 1. Legal Name & Trade / Brand Name
  const legalName = (details.legalName || raw.lgnm || raw.legalName || details.raw?.result?.legal_name?.value || '').trim();
  const tradeName = (details.tradeName || raw.tradeNam || raw.tradeName || details.raw?.result?.trade_name?.value || legalName).trim();

  // 2. Constitution mapping
  const rawConst = (details.constitutionOfBusiness || raw.ctb || raw.constitution?.value || details.raw?.result?.constitution?.value || '').toLowerCase();
  let constitution = 'Private Limited';
  if (rawConst.includes('proprietor')) {
    constitution = 'Sole Proprietorship';
  } else if (rawConst.includes('private') || rawConst.includes('pvt')) {
    constitution = 'Private Limited Company';
  } else if (rawConst.includes('public')) {
    constitution = 'Public Limited Company';
  } else if (rawConst.includes('llp') || rawConst.includes('limited liability')) {
    constitution = 'Limited Liability Partnership (LLP)';
  } else if (rawConst.includes('partnership')) {
    constitution = 'Partnership';
  } else if (rawConst.includes('one person') || rawConst.includes('opc')) {
    constitution = 'One Person Company (OPC)';
  } else if (rawConst.includes('trust') || rawConst.includes('society')) {
    constitution = 'Trust / Society / NGO';
  } else if (rawConst.includes('gov')) {
    constitution = 'Government Entity';
  } else if (rawConst) {
    constitution = details.constitutionOfBusiness || rawConst;
  }

  // 3. Address fields
  const principalAddrText = details.principalAddress || raw.pradr?.adr || details.raw?.result?.primary_address?.value || '';
  const bno = pradr.bno || '';
  const bnm = pradr.bnm || '';
  const st = pradr.st || '';
  const loc = pradr.loc || '';

  const streetParts = [bno, bnm, st].filter(Boolean);
  const addressLine1 = streetParts.length > 0 ? streetParts.join(', ') : (loc || principalAddrText);
  const addressLine2 = loc && streetParts.length > 0 ? loc : '';

  const city = pradr.city || pradr.dst || '';
  const district = pradr.dst || pradr.city || '';
  const state = pradr.stcd || pradr.state || raw.stcd || '';

  let pincode = pradr.pncd || pradr.pincode || '';
  if (!pincode && principalAddrText) {
    const pinMatch = principalAddrText.match(/\b\d{6}\b/);
    if (pinMatch) pincode = pinMatch[0];
  }

  // 4. PAN & Place of Supply
  let pan = '';
  if (details.gstin && details.gstin.length === 15) {
    pan = details.gstin.substring(2, 12);
  }

  let placeOfSupply = '';
  if (details.gstin && details.gstin.length >= 2) {
    const stateCode = details.gstin.substring(0, 2);
    const match = INDIAN_STATES_GST_OPTIONS.find((s) => s.value.startsWith(stateCode));
    if (match) placeOfSupply = match.value;
  }

  return {
    gstin: details.gstin || '',
    legalName,
    tradeName: tradeName || legalName,
    constitution,
    pan,
    placeOfSupply,
    addressLine1,
    addressLine2,
    city,
    district,
    state,
    pincode,
    status: details.status,
    taxpayerType: details.taxpayerType,
    raw
  };
}

export function useGstVerification(options: UseGstVerificationOptions = {}) {
  const { initialGstin = '', onGstVerified, onError } = options;

  const [gstin, setGstin] = useState(initialGstin);
  const [captchaBase64, setCaptchaBase64] = useState<string>('');
  const [captchaInput, setCaptchaInput] = useState<string>('');
  const [gstCookies, setGstCookies] = useState<string | undefined>(undefined);
  const [loadingCaptcha, setLoadingCaptcha] = useState<boolean>(false);
  const [submittingGstDetails, setSubmittingGstDetails] = useState<boolean>(false);
  const [gstErrorMsg, setGstErrorMsg] = useState<string | undefined>(undefined);
  const [gstVerified, setGstVerified] = useState<boolean>(false);
  const [verifiedTaxpayer, setVerifiedTaxpayer] = useState<OfficialGstTaxpayerDetails | undefined>(undefined);

  // Fetch a fresh Captcha from the Official GST Portal
  const loadCaptcha = useCallback(async () => {
    setLoadingCaptcha(true);
    setGstErrorMsg(undefined);
    try {
      const res = await fetchOfficialGstCaptcha();
      setCaptchaBase64(res.captchaBase64 || '');
      if (res.cookies) setGstCookies(res.cookies);
      setCaptchaInput('');
    } catch (err: any) {
      const msg = err.message || 'Could not load Captcha. Please try again.';
      setGstErrorMsg(msg);
      if (onError) onError(msg);
    } finally {
      setLoadingCaptcha(false);
    }
  }, [onError]);

  // Handle GSTIN change with auto-load trigger when 15 chars reached
  const handleGstinChange = useCallback((val: string) => {
    const uppercase = val.toUpperCase().trim();
    setGstin(uppercase);
    setGstVerified(false);
    setVerifiedTaxpayer(undefined);
    setGstErrorMsg(undefined);

    if (uppercase.length === 15 && !captchaBase64 && !loadingCaptcha) {
      loadCaptcha();
    }
  }, [captchaBase64, loadingCaptcha, loadCaptcha]);

  // Submit Captcha and verify GSTIN
  const handleVerifyGst = useCallback(async (): Promise<boolean> => {
    const cleanGst = gstin.trim().toUpperCase();
    if (!cleanGst || cleanGst.length !== 15) {
      const msg = 'Please enter a valid 15-digit GSTIN.';
      setGstErrorMsg(msg);
      if (onError) onError(msg);
      return false;
    }

    if (!captchaInput || !captchaInput.trim()) {
      const msg = 'Please enter the 6-character Captcha shown.';
      setGstErrorMsg(msg);
      if (onError) onError(msg);
      return false;
    }

    setSubmittingGstDetails(true);
    setGstErrorMsg(undefined);

    try {
      const details: OfficialGstTaxpayerDetails = await fetchOfficialGstTaxpayerDetails(
        cleanGst,
        captchaInput.trim(),
        gstCookies
      );

      const parsed = parseTaxpayerDetails(details);
      setGstVerified(true);
      setVerifiedTaxpayer(details);

      if (onGstVerified) {
        onGstVerified(parsed, details);
      }
      return true;
    } catch (err: any) {
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Invalid Captcha or verification failed. Refreshing Captcha...';
      setGstErrorMsg(msg);
      if (onError) onError(msg);
      // Reload captcha on failure for instant retry
      loadCaptcha();
      setCaptchaInput('');
      return false;
    } finally {
      setSubmittingGstDetails(false);
    }
  }, [gstin, captchaInput, gstCookies, onGstVerified, onError, loadCaptcha]);

  const resetGstVerification = useCallback(() => {
    setGstin('');
    setCaptchaBase64('');
    setCaptchaInput('');
    setGstCookies(undefined);
    setLoadingCaptcha(false);
    setSubmittingGstDetails(false);
    setGstErrorMsg(undefined);
    setGstVerified(false);
    setVerifiedTaxpayer(undefined);
  }, []);

  return {
    gstin,
    setGstin,
    handleGstinChange,
    captchaBase64,
    captchaInput,
    setCaptchaInput,
    gstCookies,
    loadingCaptcha,
    submittingGstDetails,
    gstErrorMsg,
    setGstErrorMsg,
    gstVerified,
    setGstVerified,
    verifiedTaxpayer,
    loadCaptcha,
    handleVerifyGst,
    resetGstVerification
  };
}
