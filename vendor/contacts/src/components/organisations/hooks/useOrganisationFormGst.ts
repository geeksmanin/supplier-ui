import { useState, useCallback, useEffect } from 'react';
import {
  findMatchingStateOption,
  INDIAN_STATES_GST_OPTIONS,
  SelectOption,
} from '@geeksman/core-ui';
import {
  checkSharedStatutory,
  deduplicateTradeNames,
  fetchOfficialGstCaptcha,
  fetchOfficialGstTaxpayerDetails,
  SharedStatutoryMatch,
} from '../services/gstService';
import { AddressItemData } from '../cards/CreateOrganisationCard.types';
import { OnboardingStage } from '../cards/CreateOrgChatWizard.types';

interface UseOrganisationFormGstParams {
  initialData?: any;
  constitutionOptions: SelectOption[];
  fallbackConstitutionOptions: SelectOption[];
  setName: (v: string) => void;
  setTradeName: (v: string) => void;
  setConstitution: (v: string) => void;
  setAddresses: React.Dispatch<React.SetStateAction<AddressItemData[]>>;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export function useOrganisationFormGst({
  initialData,
  constitutionOptions,
  fallbackConstitutionOptions,
  setName,
  setTradeName,
  setConstitution,
  setAddresses,
  showToast,
}: UseOrganisationFormGstParams) {
  const [gstin, setGstin] = useState(initialData?.tax_number || initialData?.gstin || '');
  const [pan, setPan] = useState(initialData?.registration_number || initialData?.pan || '');
  const [regType, setRegType] = useState(initialData?.reg_type || 'Regular');
  const [placeOfSupply, setPlaceOfSupply] = useState(initialData?.place_of_supply || '');

  const [captchaBase64, setCaptchaBase64] = useState<string>('');
  const [captchaInput, setCaptchaInput] = useState<string>('');
  const [gstCookies, setGstCookies] = useState<string>('');
  const [loadingCaptcha, setLoadingCaptcha] = useState<boolean>(false);
  const [submittingGstDetails, setSubmittingGstDetails] = useState<boolean>(false);
  const [gstErrorMsg, setGstErrorMsg] = useState<string>('');
  const [tradeNameOptions, setTradeNameOptions] = useState<string[]>([]);
  const [sharedStatutoryMatches, setSharedStatutoryMatches] = useState<SharedStatutoryMatch[]>([]);

  useEffect(() => {
    const cleanGst = gstin.trim().toUpperCase();
    const cleanPan = pan.trim().toUpperCase();
    if (cleanGst.length !== 15 && cleanPan.length !== 10) {
      setSharedStatutoryMatches([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      checkSharedStatutory(
        cleanGst.length === 15 ? cleanGst : undefined,
        cleanPan.length === 10 ? cleanPan : undefined,
        initialData?.id
      )
        .then((res) => {
          if (!cancelled) setSharedStatutoryMatches(res.matches || []);
        })
        .catch(() => {
          if (!cancelled) setSharedStatutoryMatches([]);
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [gstin, pan, initialData?.id]);

  const [onboardingStage, setOnboardingStage] = useState<OnboardingStage>(() => {
    if (initialData?.name || initialData?.tax_number || initialData?.gstin || initialData?.registration_number || initialData?.pan) {
      return 'prefilled-card';
    }
    return 'ask-tax-type';
  });

  const loadCaptcha = useCallback(async () => {
    setLoadingCaptcha(true);
    setGstErrorMsg('');
    try {
      const res = await fetchOfficialGstCaptcha();
      setCaptchaBase64(res.captchaBase64 || '');
      if (res.cookies) {
        setGstCookies(res.cookies);
      }
    } catch (err: any) {
      setGstErrorMsg('Could not load Captcha. Click Refresh to retry.');
    } finally {
      setLoadingCaptcha(false);
    }
  }, []);

  const handleGstinChange = useCallback((val: string) => {
    const cleaned = val.trim().replace(/\s+/g, '').toUpperCase();
    setGstin(cleaned);
    if (cleaned.length === 15) {
      if (!pan) {
        setPan(cleaned.substring(2, 12));
      }
      loadCaptcha();
    }
  }, [pan, loadCaptcha]);

  const selectTaxType = useCallback((type: 'gst' | 'pan' | 'manual') => {
    if (type === 'gst') {
      setOnboardingStage('ask-gstin');
    } else if (type === 'pan') {
      setOnboardingStage('ask-pan');
    } else {
      setOnboardingStage('prefilled-card');
    }
  }, []);

  const submitGstin = useCallback(() => {
    const trimmed = gstin.trim().replace(/\s+/g, '').toUpperCase();
    if (trimmed.length !== 15) {
      showToast('GSTIN must be exactly 15 characters', 'warning');
      return;
    }
    if (!pan) {
      setPan(trimmed.substring(2, 12));
    }
    loadCaptcha();
    setOnboardingStage('ask-captcha');
  }, [gstin, pan, loadCaptcha, showToast]);

  const submitPan = useCallback((panVal: string) => {
    const cleaned = panVal.trim().replace(/\s+/g, '').toUpperCase();
    if (cleaned.length !== 10) {
      showToast('PAN must be exactly 10 characters (e.g. AABCU9603R)', 'warning');
      return;
    }
    setPan(cleaned);
    setOnboardingStage('prefilled-card');
  }, [showToast]);

  const restartOnboarding = useCallback(() => {
    setOnboardingStage('ask-tax-type');
  }, []);

  const handleVerifyGstWithCaptcha = useCallback(async () => {
    const trimmed = gstin.trim().replace(/\s+/g, '').toUpperCase();
    if (trimmed.length !== 15) {
      showToast('GSTIN must be exactly 15 characters', 'warning');
      return;
    }
    if (!captchaInput.trim()) {
      showToast('Please enter the captcha characters', 'warning');
      return;
    }

    setSubmittingGstDetails(true);
    setGstErrorMsg('');
    try {
      const details = await fetchOfficialGstTaxpayerDetails(trimmed, captchaInput.trim(), gstCookies);
      const raw = details.raw || {};
      const pradr = raw.pradr?.addr || {};

      const legalName = details.legalName || raw.lgnm || '';
      const tName = details.tradeName || raw.tradeNam || legalName;
      if (tName) {
        setName(tName);
        setTradeName(tName);
      }
      const rawAdditional = details.additionalTradeNames || raw.additionalTradeNames;
      setTradeNameOptions(
        deduplicateTradeNames(
          details.tradeName || raw.tradeNam || '',
          Array.isArray(rawAdditional) ? rawAdditional : []
        )
      );

      const ctb = (details.constitutionOfBusiness || raw.ctb || '').toLowerCase();
      if (ctb) {
        const matched = (constitutionOptions.length > 0 ? constitutionOptions : fallbackConstitutionOptions).find(opt => {
          if (!opt.value) return false;
          const v = opt.value.toLowerCase();
          return v === ctb || v.includes(ctb) || ctb.includes(v);
        });
        if (matched) setConstitution(matched.value);
      }

      setPan(trimmed.substring(2, 12));

      const stcd = pradr.stcd || raw.stcd || '';
      if (stcd) setPlaceOfSupply(stcd);

      const principalAddrText = details.principalAddress || raw.pradr?.adr || '';
      let matchedState = stcd;
      if (trimmed.length >= 2) {
        const stateCodePrefix = trimmed.substring(0, 2);
        const opt = INDIAN_STATES_GST_OPTIONS.find(o => o.value.startsWith(stateCodePrefix));
        if (opt) matchedState = opt.value;
      }

      const line1 = [pradr.bno, pradr.bnm, pradr.st].filter(Boolean).join(', ') || pradr.loc || principalAddrText || '';
      const line2 = [pradr.loc, pradr.dst].filter(Boolean).join(', ');
      const city = pradr.city || pradr.dst || '';
      const district = pradr.dst || '';
      const state = matchedState || stcd;
      let pinCode = pradr.pncd || '';
      if (!pinCode && principalAddrText) {
        const match = principalAddrText.match(/\b\d{6}\b/);
        if (match) pinCode = match[0];
      }

      if (line1 || city || pinCode) {
        setAddresses(prev => {
          const filtered = prev.filter(a => a.type !== 'REGISTERED');
          return [
            {
              id: 'addr-reg-' + Date.now(),
              type: 'REGISTERED',
              line1,
              line2,
              district,
              city,
              state,
              pinCode,
              isPrimary: true,
            },
            ...filtered,
          ];
        });
      }

      setCaptchaInput('');
      setCaptchaBase64('');
      setOnboardingStage('prefilled-card');
      showToast('GST details verified and auto-filled!', 'success');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Incorrect captcha or GSTIN lookup failed';
      setGstErrorMsg(msg);
      showToast(msg, 'error');
      loadCaptcha();
    } finally {
      setSubmittingGstDetails(false);
    }
  }, [gstin, captchaInput, gstCookies, constitutionOptions, fallbackConstitutionOptions, loadCaptcha, showToast, setName, setTradeName, setConstitution, setAddresses]);

  return {
    gstin, setGstin,
    pan, setPan,
    regType, setRegType,
    placeOfSupply, setPlaceOfSupply,
    captchaBase64,
    captchaInput, setCaptchaInput,
    loadingCaptcha,
    submittingGstDetails,
    gstErrorMsg,
    tradeNameOptions,
    sharedStatutoryMatches,
    setSharedStatutoryMatches,
    onboardingStage, setOnboardingStage,
    loadCaptcha,
    handleGstinChange,
    selectTaxType,
    submitGstin,
    submitPan,
    restartOnboarding,
    handleVerifyGstWithCaptcha,
  };
}
