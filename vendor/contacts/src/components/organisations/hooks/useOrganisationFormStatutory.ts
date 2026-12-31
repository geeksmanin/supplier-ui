import React, { useState, useCallback } from 'react';
import { INDIAN_STATES_GST_OPTIONS, useToast } from '@geeksman/core-ui';
import {
  OfficialGstTaxpayerDetails,
  fetchOfficialGstCaptcha,
  fetchOfficialGstTaxpayerDetails,
} from '../services/gstService';
import type { OrganisationAddressItem } from './organisationForm.types';

interface UseOrganisationFormGstArgs {
  gstin: string;
  setGstin: (v: string) => void;
  setRegType: React.Dispatch<React.SetStateAction<string>>;
  isPanUserEdited: boolean;
  setPan: (v: string) => void;
  setPlaceOfSupply: (v: string) => void;
  setConstitutionType: (v: string) => void;
  setName: (v: string) => void;
  mailingName: string;
  isMailingNameUserEdited: boolean;
  setMailingName: (v: string) => void;
  setAddress: (v: string) => void;
  setAdditionalAddresses: React.Dispatch<React.SetStateAction<OrganisationAddressItem[]>>;
}

export function useOrganisationFormStatutory({
  gstin,
  setGstin,
  setRegType,
  isPanUserEdited,
  setPan,
  setPlaceOfSupply,
  setConstitutionType,
  setName,
  mailingName,
  isMailingNameUserEdited,
  setMailingName,
  setAddress,
  setAdditionalAddresses,
}: UseOrganisationFormGstArgs) {
  const { showToast } = useToast();
  const fetchingGstDetails = false;
  const [gstVerifiedDetails, setGstVerifiedDetails] = useState<any>(null);
  const [captchaBase64, setCaptchaBase64] = useState<string>('');
  const [captchaInput, setCaptchaInput] = useState<string>('');
  const [gstCookies, setGstCookies] = useState<string>('');
  const [loadingCaptcha, setLoadingCaptcha] = useState<boolean>(false);
  const [submittingGstDetails, setSubmittingGstDetails] = useState<boolean>(false);
  const [gstErrorMsg, setGstErrorMsg] = useState<string>('');

  const loadCaptcha = useCallback(async () => {
    setLoadingCaptcha(true);
    setGstErrorMsg('');
    try {
      const res = await fetchOfficialGstCaptcha();
      setCaptchaBase64(res.captchaBase64 || '');
      if (res.cookies) {
        setGstCookies(res.cookies);
      }
    } catch {
      setGstErrorMsg('Could not load Captcha. Click retry.');
    } finally {
      setLoadingCaptcha(false);
    }
  }, []);

  const handleGstinChange = useCallback(
    (val: string) => {
      const uppercaseGst = val.toUpperCase();
      setGstin(uppercaseGst);
      setGstVerifiedDetails(null);
      setCaptchaInput('');
      setGstErrorMsg('');

      if (uppercaseGst.length === 15) {
        setTimeout(() => {
          loadCaptcha();
        }, 0);
      } else {
        setCaptchaBase64('');
      }

      if (uppercaseGst.trim().length > 0) {
        setRegType((prev) => (prev === 'Composition' || prev === 'SEZ / Overseas' ? prev : 'Regular'));
      } else {
        setRegType('Unregistered');
      }

      if (!isPanUserEdited && uppercaseGst.length >= 12) {
        const extractedPan = uppercaseGst.substring(2, 12);
        if (/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(extractedPan) || uppercaseGst.length === 15) {
          setPan(extractedPan);
        }
      }

      if (uppercaseGst.length >= 2) {
        const stateCodePrefix = uppercaseGst.substring(0, 2);
        const matchedState = INDIAN_STATES_GST_OPTIONS.find((opt) => opt.value.startsWith(stateCodePrefix));
        if (matchedState) {
          setPlaceOfSupply(matchedState.value);
        }
      }
    },
    [isPanUserEdited, loadCaptcha, setGstin, setPan, setPlaceOfSupply, setRegType]
  );

  const handleOfficialGstSuccess = useCallback(
    (details: OfficialGstTaxpayerDetails) => {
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
      const nameToUse =
        tradeNameVal && tradeNameVal.trim() !== ''
          ? tradeNameVal.trim()
          : legalNameVal && legalNameVal.trim() !== ''
          ? legalNameVal.trim()
          : '';
      if (nameToUse) {
        setName(nameToUse);
        if (!mailingName || !isMailingNameUserEdited) {
          setMailingName(nameToUse);
        }
      }

      const principalAddrText = details.principalAddress || raw.pradr?.adr || details.raw?.result?.primary_address?.value || '';
      const pradrObj = raw.pradr?.addr || {};
      const cityVal = pradrObj.dst || pradrObj.city || '';
      const stateVal = pradrObj.stcd || pradrObj.state || '';
      let pinVal = pradrObj.pncd || pradrObj.pincode || '';
      if (!pinVal && principalAddrText) {
        const match = principalAddrText.match(/\b\d{6}\b/);
        if (match) pinVal = match[0];
      }

      const addrLine1Parts = [pradrObj.bno || '', pradrObj.st || '', pradrObj.loc || ''].filter(Boolean);
      const fullLine1 = addrLine1Parts.length > 0 ? addrLine1Parts.join(', ') : principalAddrText;

      if (fullLine1) {
        setAddress(fullLine1);
        setAdditionalAddresses((prev) => {
          const withoutBilling = prev.filter((a) => a.type !== 'BILLING');
          const billingAddr: OrganisationAddressItem = {
            id: String(Date.now()),
            type: 'BILLING',
            line1: fullLine1,
            line2: '',
            district: cityVal || '',
            city: cityVal || '',
            state: stateVal || '',
            pinCode: pinVal || '',
            isPrimary: true,
          };
          return [billingAddr, ...withoutBilling];
        });
      }

      if (stateVal) {
        const matched = INDIAN_STATES_GST_OPTIONS.find(
          (opt) =>
            opt.label.toLowerCase().includes(stateVal.toLowerCase()) ||
            opt.value.toLowerCase().includes(stateVal.toLowerCase())
        );
        if (matched) {
          setPlaceOfSupply(matched.value);
        }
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
    },
    [
      isMailingNameUserEdited,
      mailingName,
      setAdditionalAddresses,
      setAddress,
      setConstitutionType,
      setMailingName,
      setName,
      setPlaceOfSupply,
      setRegType,
      showToast,
    ]
  );

  const handleVerifyGstWithCaptcha = useCallback(async () => {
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
      const errMsg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Invalid Captcha or verification failed.';
      setGstErrorMsg(errMsg);
      loadCaptcha();
      setCaptchaInput('');
    } finally {
      setSubmittingGstDetails(false);
    }
  }, [gstin, captchaInput, gstCookies, handleOfficialGstSuccess, loadCaptcha]);

  return {
    fetchingGstDetails,
    gstVerifiedDetails,
    setGstVerifiedDetails,
    captchaBase64,
    captchaInput,
    setCaptchaInput,
    loadingCaptcha,
    submittingGstDetails,
    gstErrorMsg,
    loadCaptcha,
    handleGstinChange,
    handleVerifyGstWithCaptcha,
  };
}
