import React from 'react';
import { Sparkles, CheckCircle2, RefreshCw, AlertCircle } from 'lucide-react';
import { OfficialGstVerificationBoxProps } from './OfficialGstVerificationBox.types';
import { OfficialGstHeaderBar } from './OfficialGstHeaderBar';
import { OfficialGstSideBySideBox } from './OfficialGstSideBySideBox';

export const OfficialGstVerificationBoxDesktop: React.FC<OfficialGstVerificationBoxProps> = ({
  gstin,
  onGstinChange,
  captchaBase64,
  captchaInput,
  onCaptchaInputChange,
  loadingCaptcha,
  submittingGstDetails,
  gstVerified = false,
  gstErrorMsg,
  onRefreshCaptcha,
  onVerify,
  disabled = false,
  variant = 'card',
  title = 'Official GSTIN Auto-Fill & KYC Verification',
  subtitle = 'Enter 15-digit GSTIN to auto-fetch legal name, PAN, constitution, and registered address from the Government GST Portal.'
}) => {
  if (variant === 'sideBySide') {
    return <OfficialGstSideBySideBox {...{ gstin, onGstinChange, captchaBase64, captchaInput, onCaptchaInputChange, loadingCaptcha, submittingGstDetails, gstVerified, gstErrorMsg, onRefreshCaptcha, onVerify, disabled, variant }} />;
  }
  if (variant === 'headerBar') {
    return <OfficialGstHeaderBar {...{ gstin, onGstinChange, captchaBase64, captchaInput, onCaptchaInputChange, loadingCaptcha, submittingGstDetails, gstVerified, gstErrorMsg, onRefreshCaptcha, onVerify, disabled, variant }} />;
  }

  const isCard = variant === 'card';

  return (
    <div
      style={{
        background: gstVerified ? '#F0FDF4' : (isCard ? '#F8FAFC' : '#FFFFFF'),
        padding: '16px 20px',
        borderRadius: 16,
        border: `1px solid ${gstVerified ? '#86EFAC' : 'rgba(15, 23, 42, 0.1)'}`,
        marginBottom: 20,
        boxShadow: isCard ? '0 1px 3px rgba(15, 23, 42, 0.04)' : 'none',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif',
        transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              backgroundColor: gstVerified ? '#DCFCE7' : '#EFF6FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={16} color={gstVerified ? '#16A34A' : '#2563EB'} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#1E293B', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{title}</span>
            </div>
            {subtitle && (
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                {subtitle}
              </div>
            )}
          </div>
        </div>

        {gstVerified && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12.5,
              fontWeight: 600,
              color: '#15803D',
              backgroundColor: '#DCFCE7',
              padding: '4px 10px',
              borderRadius: 16,
              border: '1px solid #86EFAC',
            }}
          >
            <CheckCircle2 size={15} /> Official Data Verified
          </span>
        )}
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'nowrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <input
            type="text"
            placeholder="ENTER 15-DIGIT GSTIN"
            value={gstin}
            maxLength={15}
            disabled={disabled}
            onChange={(e) => onGstinChange(e.target.value)}
            style={{
              width: 220,
              height: 40,
              padding: '0 14px',
              fontSize: 13.5,
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif',
              fontWeight: 600,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              borderRadius: 10,
              border: '1px solid rgba(15, 23, 42, 0.14)',
              backgroundColor: disabled ? '#F1F5F9' : '#FFFFFF',
              color: '#0F172A',
              outline: 'none',
            }}
          />
        </div>

        {/* Captcha Image, Input & Auto-Fill Action */}
        {gstin.length === 15 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'nowrap', flexShrink: 0 }}>
            <div
              style={{
                width: 130,
                height: 40,
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)',
              }}
            >
              {loadingCaptcha ? (
                <div style={{ width: '100%', height: '100%', borderRadius: 4, backgroundColor: '#e2e8f0' }} />
              ) : captchaBase64 ? (
                <img
                  src={captchaBase64 ? ['data:image', 'png;base64,' + captchaBase64].join('/') : ''}
                  alt="GST Captcha"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <span style={{ fontSize: 11, color: '#EF4444', fontWeight: 500 }}>Unavailable</span>
              )}
            </div>

            <button
              type="button"
              onClick={onRefreshCaptcha}
              disabled={loadingCaptcha || disabled}
              title="Reload Captcha"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 40,
                border: '1px solid #bfdbfe',
                borderRadius: 8,
                backgroundColor: 'transparent',
                cursor: loadingCaptcha || disabled ? 'not-allowed' : 'pointer',
                color: '#2563EB',
              }}
            >
              <RefreshCw size={15} color="#2563EB" className={loadingCaptcha ? 'animate-spin' : ''} />
            </button>

            <input
              type="text"
              placeholder="Captcha"
              value={captchaInput}
              maxLength={6}
              disabled={disabled || submittingGstDetails}
              onChange={(e) => onCaptchaInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onVerify();
                }
              }}
              style={{
                width: 110,
                height: 40,
                padding: '0 10px',
                fontSize: 13,
                borderRadius: 8,
                border: '1.5px solid #CBD5E1',
                backgroundColor: disabled ? '#F1F5F9' : '#FFFFFF',
                color: '#0F172A',
                outline: 'none',
              }}
            />

            <button
              type="button"
              onClick={onVerify}
              disabled={disabled || submittingGstDetails || !captchaInput.trim()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 40,
                padding: '0 18px',
                borderRadius: 8,
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: 13,
                border: 'none',
                cursor: disabled || submittingGstDetails || !captchaInput.trim() ? 'not-allowed' : 'pointer',
                opacity: disabled || submittingGstDetails || !captchaInput.trim() ? 0.65 : 1,
                boxShadow: '0 1px 2px rgba(37,99,235,0.2)',
              }}
            >
              {submittingGstDetails ? 'Verifying...' : (
                <>
                  <Sparkles size={14} /> Auto-Fill
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {gstErrorMsg && (
        <div
          style={{
            marginTop: 10,
            padding: '8px 12px',
            borderRadius: 6,
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            fontSize: 12,
            color: '#DC2626',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <AlertCircle size={14} style={{ flexShrink: 0 }} />
          <span>{gstErrorMsg}</span>
        </div>
      )}
    </div>
  );
};
