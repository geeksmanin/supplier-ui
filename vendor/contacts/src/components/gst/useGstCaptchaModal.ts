import { useState, useEffect, useCallback } from 'react';
import { fetchOfficialGstCaptcha, fetchOfficialGstTaxpayerDetails } from '../../services/gstService';
import { GstCaptchaModalProps } from './GstCaptchaModal.types';

export interface GstCaptchaModalViewProps {
  isOpen: boolean;
  gstin: string;
  onClose: () => void;
  captchaImgSrc: string;
  captchaInput: string;
  setCaptchaInput: (val: string) => void;
  loadingCaptcha: boolean;
  submitting: boolean;
  errorMsg: string;
  loadCaptcha: () => void;
  handleSubmit: (e: React.FormEvent) => void;
}

const buildCaptchaSrc = (raw: string): string => {
  if (!raw) return '';
  if (raw.startsWith('data:')) return raw;
  return ['data:image', 'png;base64,' + raw].join('/');
};

export function useGstCaptchaModal({
  isOpen = true,
  gstin,
  onClose,
  onSuccess,
  captchaData,
  onRefresh,
  onVerify,
  refreshing = false,
  verifying = false,
}: GstCaptchaModalProps): GstCaptchaModalViewProps {
  const [captchaBase64, setCaptchaBase64] = useState<string>('');
  const [captchaInput, setCaptchaInput] = useState<string>('');
  const [cookies, setCookies] = useState<string>('');
  const [selfLoadingCaptcha, setSelfLoadingCaptcha] = useState<boolean>(false);
  const [selfSubmitting, setSelfSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const isControlled = captchaData !== undefined;
  const loadingCaptcha = isControlled ? refreshing : selfLoadingCaptcha;
  const submitting = isControlled ? verifying : selfSubmitting;
  const activeCaptcha = isControlled ? (captchaData?.captcha || '') : captchaBase64;

  const loadCaptcha = useCallback(async () => {
    if (isControlled) {
      if (onRefresh) onRefresh();
      return;
    }
    setSelfLoadingCaptcha(true);
    setErrorMsg('');
    try {
      const res = await fetchOfficialGstCaptcha();
      setCaptchaBase64(res.captchaBase64);
      if (res.cookies) {
        setCookies(res.cookies);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not load Captcha from GST Portal. Please try again.');
    } finally {
      setSelfLoadingCaptcha(false);
    }
  }, [isControlled, onRefresh]);

  useEffect(() => {
    if (isOpen) {
      setCaptchaInput('');
      setErrorMsg('');
      if (!isControlled) {
        void loadCaptcha();
      }
    }
  }, [isOpen, isControlled, loadCaptcha]);

  useEffect(() => {
    setCaptchaInput('');
  }, [captchaData]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!captchaInput.trim()) {
        setErrorMsg('Please enter Captcha text.');
        return;
      }

      if (isControlled) {
        if (onVerify) {
          try {
            await onVerify(captchaInput.trim());
          } catch (err: any) {
            setErrorMsg(err.message || 'Invalid Captcha or failed to fetch details.');
          }
        }
        return;
      }

      setSelfSubmitting(true);
      setErrorMsg('');
      try {
        const details = await fetchOfficialGstTaxpayerDetails(gstin, captchaInput, cookies);
        if (onSuccess) onSuccess(details);
        onClose();
      } catch (err: any) {
        setErrorMsg(err.message || 'Invalid Captcha or failed to fetch details.');
        void loadCaptcha();
      } finally {
        setSelfSubmitting(false);
      }
    },
    [captchaInput, isControlled, onVerify, gstin, cookies, onSuccess, onClose, loadCaptcha]
  );

  return {
    isOpen,
    gstin,
    onClose,
    captchaImgSrc: buildCaptchaSrc(activeCaptcha),
    captchaInput,
    setCaptchaInput,
    loadingCaptcha,
    submitting,
    errorMsg,
    loadCaptcha,
    handleSubmit,
  };
}
