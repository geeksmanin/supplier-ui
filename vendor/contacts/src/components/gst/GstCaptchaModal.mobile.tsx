import React, { useState, useEffect } from 'react';
import { fetchOfficialGstCaptcha, fetchOfficialGstTaxpayerDetails } from '../../services/gstService';
import { GstCaptchaModalProps } from './GstCaptchaModal.types';

export const GstCaptchaModalMobile: React.FC<GstCaptchaModalProps> = ({
  isOpen = true,
  gstin,
  onClose,
  onSuccess,
  captchaData,
  onRefresh,
  onVerify,
  refreshing = false,
  verifying = false,
}) => {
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

  const loadCaptcha = async () => {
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
      console.error('Failed to load GST Captcha:', err);
      setErrorMsg(err.message || 'Could not load Captcha from GST Portal. Please try again.');
    } finally {
      setSelfLoadingCaptcha(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setCaptchaInput('');
      setErrorMsg('');
      if (!isControlled) {
        loadCaptcha();
      }
    }
  }, [isOpen, isControlled]);

  useEffect(() => {
    setCaptchaInput('');
  }, [captchaData]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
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
      console.error('GST details fetch error:', err);
      setErrorMsg(err.message || 'Invalid Captcha or failed to fetch details.');
      loadCaptcha();
    } finally {
      setSelfSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      {/* Backdrop tap to close */}
      <div
        style={{ flex: 1, width: '100%' }}
        onClick={onClose}
      />

      {/* Apple HIG Bottom Sheet Drawer */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '16px',
          borderTopRightRadius: '16px',
          width: '100%',
          boxShadow: '0 -10px 25px -5px rgba(0, 0, 0, 0.15)',
          padding: '1.25rem 1.25rem 2rem',
          boxSizing: 'border-box',
          maxHeight: '85vh',
          overflowY: 'auto',
        }}
      >
        {/* Drag Handle Indicator */}
        <div
          style={{
            width: '36px',
            height: '4px',
            backgroundColor: '#cbd5e1',
            borderRadius: '2px',
            margin: '0 auto 12px',
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
            🔍 Official GST Taxpayer Lookup
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}
          >
            ✕
          </button>
        </div>

        <p style={{ fontSize: '0.82rem', color: '#475569', margin: '0 0 1rem' }}>
          Searching official details for GSTIN: <strong style={{ color: '#1e293b' }}>{gstin}</strong>
        </p>

        {errorMsg && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              padding: '0.6rem 0.75rem',
              borderRadius: '6px',
              fontSize: '0.8rem',
              marginBottom: '1rem',
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem', textAlign: 'center' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.4rem' }}>
              Captcha Code
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                backgroundColor: '#f8fafc',
                padding: '0.5rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                minHeight: '55px',
              }}
            >
              {loadingCaptcha ? (
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Loading Captcha...</span>
              ) : activeCaptcha ? (
                <img
                  src={activeCaptcha.startsWith('data:') ? activeCaptcha : `data:image/png;base64,${activeCaptcha}`}
                  alt="GST Captcha"
                  style={{ height: '42px', borderRadius: '4px' }}
                />
              ) : (
                <span style={{ fontSize: '0.85rem', color: '#ef4444' }}>Failed to load image</span>
              )}
              <button
                type="button"
                onClick={loadCaptcha}
                disabled={loadingCaptcha}
                style={{
                  border: 'none',
                  background: '#e2e8f0',
                  borderRadius: '6px',
                  padding: '0.4rem 0.6rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  color: '#334155',
                }}
              >
                🔄 Refresh
              </button>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
              Enter Captcha Characters *
            </label>
            <input
              type="text"
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="Enter Captcha text..."
              autoFocus
              style={{
                width: '100%',
                padding: '0.65rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '1rem',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#334155',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !captchaInput.trim()}
              style={{
                flex: 2,
                padding: '0.75rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#1d4ed8',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                opacity: submitting || !captchaInput.trim() ? 0.6 : 1,
              }}
            >
              {submitting ? 'Verifying...' : 'Submit & Fetch Data'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

