import React, { useState } from 'react';
import { INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import {
  OfficialGstTaxpayerDetails,
  fetchOfficialGstCaptcha,
  fetchOfficialGstTaxpayerDetails,
  deduplicateTradeNames,
  checkSharedStatutory,
  SharedStatutoryMatch,
} from '../services/gstService';

interface UseOrganisationFormPageGstArgs {
  isEdit: boolean;
  id?: string;
  showToast: (msg: string, type: 'success' | 'error' | 'info' | 'warning') => void;
  setName: (v: string) => void;
  setTradeName: (v: string) => void;
  setMailingName: (v: string) => void;
  isMailingNameUserEdited: boolean;
  mailingName: string;
  setConstitutionType: (v: string) => void;
  setAddress: (v: string) => void;
  setAdditionalAddresses: React.Dispatch<React.SetStateAction<any[]>>;
  gstin: string;
  setGstin: (v: string) => void;
  pan: string;
  setPan: (v: string) => void;
  isPanUserEdited: boolean;
  setIsPanUserEdited: (v: boolean) => void;
  setPlaceOfSupply: (v: string) => void;
  setRegType: React.Dispatch<React.SetStateAction<string>>;
}

export function useOrganisationFormPageGst(args: UseOrganisationFormPageGstArgs) {
  const {
    isEdit, id, showToast, setName, setTradeName, setMailingName, isMailingNameUserEdited, mailingName,
    setConstitutionType, setAddress, setAdditionalAddresses, gstin, setGstin, setPan, isPanUserEdited,
    setIsPanUserEdited, setPlaceOfSupply, setRegType,
  } = args;

  const [additionalTradeNames, setAdditionalTradeNames] = useState<string[]>([]);
  const [sharedStatutoryMatches, setSharedStatutoryMatches] = useState<SharedStatutoryMatch[]>([]);
  const [gstVerifiedDetails, setGstVerifiedDetails] = useState<any>(null);
  const [showCaptchaModal, setShowCaptchaModal] = useState(false);
  const [captchaBase64, setCaptchaBase64] = useState<string>('');
  const [captchaInput, setCaptchaInput] = useState<string>('');
  const [gstCookies, setGstCookies] = useState<string>('');
  const [loadingCaptcha, setLoadingCaptcha] = useState<boolean>(false);
  const [submittingGstDetails, setSubmittingGstDetails] = useState<boolean>(false);
  const [gstErrorMsg, setGstErrorMsg] = useState<string>('');

  const loadCaptcha = async () => {
    setLoadingCaptcha(true);
    setGstErrorMsg('');
    try {
      const res = await fetchOfficialGstCaptcha();
      setCaptchaBase64(res.captchaBase64);
      if (res.cookies) setGstCookies(res.cookies);
    } catch (err: any) {
      setGstErrorMsg(err.message || 'Could not load Captcha.');
    } finally {
      setLoadingCaptcha(false);
    }
  };

  const handleOfficialGstSuccess = (details: OfficialGstTaxpayerDetails) => {
    const raw = details.raw || {};
    const constitutionVal = raw.ctb || raw.constitution?.value || details.raw?.result?.constitution?.value || '';
    if (constitutionVal) {
      const lowerConst = constitutionVal.toLowerCase();
      if (lowerConst.includes('proprietor')) setConstitutionType('Sole Proprietorship');
      else if (lowerConst.includes('private') || lowerConst.includes('pvt')) setConstitutionType('Private Limited');
      else if (lowerConst.includes('public')) setConstitutionType('Public Limited');
      else if (lowerConst.includes('llp') || lowerConst.includes('limited liability partnership')) setConstitutionType('LLP');
      else if (lowerConst.includes('partnership')) setConstitutionType('Partnership');
      else if (lowerConst.includes('opc') || lowerConst.includes('one person company')) setConstitutionType('One Person Company (OPC)');
      else setConstitutionType(constitutionVal);
    }

    const tradeNameVal = details.tradeName || raw.tradeNam || raw.tradeName || details.raw?.result?.trade_name?.value || '';
    const legalNameVal = details.legalName || raw.lgnm || raw.legalName || details.raw?.result?.legal_name?.value || '';
    const rawAdditional = details.additionalTradeNames || raw.additionalTradeNames || raw.adtnlTrdNam;
    const mergedTradeNames = deduplicateTradeNames(tradeNameVal, [
      ...(Array.isArray(rawAdditional) ? rawAdditional : []),
      legalNameVal,
    ]);
    setAdditionalTradeNames(mergedTradeNames);

    const legalToUse = legalNameVal && legalNameVal.trim() !== '' ? legalNameVal.trim() : tradeNameVal.trim();
    const tradeToUse = tradeNameVal && tradeNameVal.trim() !== '' ? tradeNameVal.trim() : legalToUse;
    if (legalToUse) setName(legalToUse);
    if (tradeToUse) {
      setTradeName(tradeToUse);
      if (!mailingName || !isMailingNameUserEdited) setMailingName(tradeToUse);
    }

    const principalAddrText = details.principalAddress || raw.pradr?.adr || details.raw?.result?.primary_address?.value || '';
    const pradrObj = raw.pradr?.addr || {};
    const bno = pradrObj.bno || '';
    const st = pradrObj.st || '';
    const loc = pradrObj.loc || '';
    const cityVal = pradrObj.dst || pradrObj.city || '';
    const stateVal = pradrObj.stcd || pradrObj.state || '';
    let pinVal = pradrObj.pncd || pradrObj.pincode || '';
    if (!pinVal && principalAddrText) {
      const match = principalAddrText.match(/\b\d{6}\b/);
      if (match) pinVal = match[0];
    }

    const fullLine1 = [bno, st, loc].filter(Boolean).join(', ') || principalAddrText || '';
    let matchedStateVal = stateVal;
    if (details.gstin && details.gstin.length >= 2) {
      const matchedState = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(details.gstin.substring(0, 2)));
      if (matchedState) matchedStateVal = matchedState.value;
    }

    if (fullLine1) {
      setAddress(fullLine1);
      const newAddr = {
        id: String(Date.now()),
        type: 'BILLING',
        line1: fullLine1,
        line2: loc,
        district: pradrObj.dst || pradrObj.district || cityVal || '',
        city: cityVal,
        state: matchedStateVal,
        pinCode: pinVal,
        isPrimary: true,
      };
      setAdditionalAddresses(prev => [newAddr, ...prev.filter(a => a.type !== 'BILLING')]);
    }

    setGstin(details.gstin.toUpperCase());
    if (!isPanUserEdited && details.gstin.length >= 12) {
      const extractedPan = details.gstin.toUpperCase().substring(2, 12);
      if (/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(extractedPan)) setPan(extractedPan);
    }
    if (details.gstin.length >= 2) {
      const matchedState = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(details.gstin.substring(0, 2)));
      if (matchedState) setPlaceOfSupply(matchedState.value);
    }

    const rawTaxpayerType = details.taxpayerType || raw.dty || raw.taxpayerType || details.raw?.result?.tax_payer_type?.value || '';
    if (rawTaxpayerType) {
      const lower = String(rawTaxpayerType).trim().toLowerCase();
      if (lower.includes('composition') || lower.includes('composite') || lower.includes('cmp')) setRegType('Composition');
      else if (lower.includes('sez') || lower.includes('overseas')) setRegType('SEZ / Overseas');
      else if (lower.includes('unregistered')) setRegType('Unregistered');
      else setRegType('Regular');
    } else {
      setRegType('Regular');
    }

    setGstVerifiedDetails({
      legal_name: { value: legalNameVal || '—' },
      trade_name: { value: tradeNameVal || '—' },
      additional_trade_names: { value: mergedTradeNames.filter(Boolean).join(', ') || '—' },
      constitution: { value: constitutionVal || '—' },
      tax_payer_type: { value: rawTaxpayerType || '—' },
      status: { value: details.status || raw.sts || raw.status || details.raw?.result?.status?.value || '—' },
      state_jurisdiction: { value: details.stateJurisdiction || raw.stj || raw.stateJurisdiction || details.raw?.result?.state_jurisdiction?.value || '—' },
      center_jurisdiction: { value: details.centerJurisdiction || raw.ctj || raw.centerJurisdiction || details.raw?.result?.central_jurisdiction?.value || '' },
      registration_date: { value: details.registrationDate || raw.rgdt || raw.registrationDate || details.raw?.result?.registration_date?.value || '' },
      principal_address: { value: fullLine1 || '—' },
      is_official: true,
    });
    showToast('Official Govt GST Taxpayer & Address Details loaded successfully!', 'success');
  };

  const handleGstinChange = (val: string) => {
    const uppercaseGst = val.toUpperCase();
    setGstin(uppercaseGst);
    setGstVerifiedDetails(null);
    setCaptchaInput('');
    setGstErrorMsg('');

    if (uppercaseGst.length === 15) {
      setTimeout(() => void loadCaptcha(), 0);
      checkSharedStatutory(uppercaseGst, uppercaseGst.substring(2, 12), isEdit ? id : undefined)
        .then(res => setSharedStatutoryMatches(Array.isArray(res?.matches) ? res.matches : []))
        .catch(() => setSharedStatutoryMatches([]));
    } else {
      setCaptchaBase64('');
      setSharedStatutoryMatches([]);
    }

    if (uppercaseGst.trim().length > 0) {
      setRegType(prev => (prev === 'Composition' || prev === 'SEZ / Overseas' ? prev : 'Regular'));
    } else {
      setRegType('Unregistered');
    }

    if (!isPanUserEdited && uppercaseGst.length >= 12) {
      const extractedPan = uppercaseGst.substring(2, 12);
      if (/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(extractedPan) || uppercaseGst.length === 15) setPan(extractedPan);
    }

    if (uppercaseGst.length >= 2) {
      const matchedState = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(uppercaseGst.substring(0, 2)));
      if (matchedState) setPlaceOfSupply(matchedState.value);
    }
  };

  const handleVerifyGstWithCaptcha = async () => {
    if (!gstin || gstin.trim().length !== 15) {
      setGstErrorMsg('GSTIN must be 15 characters long.');
      return;
    }
    if (!captchaInput.trim()) {
      setGstErrorMsg('Please enter Captcha code.');
      return;
    }
    setSubmittingGstDetails(true);
    setGstErrorMsg('');
    try {
      const details = await fetchOfficialGstTaxpayerDetails(gstin, captchaInput, gstCookies);
      handleOfficialGstSuccess(details);
    } catch (err: any) {
      const errMsg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Invalid Captcha or verification failed.';
      setGstErrorMsg(errMsg);
      void loadCaptcha();
      setCaptchaInput('');
    } finally {
      setSubmittingGstDetails(false);
    }
  };

  const handlePanChange = (val: string) => {
    setPan(val.toUpperCase());
    setIsPanUserEdited(true);
  };

  return {
    additionalTradeNames, setAdditionalTradeNames,
    sharedStatutoryMatches, setSharedStatutoryMatches,
    gstVerifiedDetails, setGstVerifiedDetails,
    showCaptchaModal, setShowCaptchaModal,
    captchaBase64, captchaInput, setCaptchaInput,
    loadingCaptcha, submittingGstDetails, gstErrorMsg,
    loadCaptcha, handleOfficialGstSuccess, handleGstinChange, handleVerifyGstWithCaptcha, handlePanChange,
  };
}
