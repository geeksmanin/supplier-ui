import React from 'react';
import { Sparkles, CheckCircle2, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { OfficialGstVerificationBoxProps } from './OfficialGstVerificationBox.types';

export const OfficialGstVerificationBoxMobile: React.FC<OfficialGstVerificationBoxProps> = ({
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
  title = 'Official GSTIN Auto-Fill & KYC',
  subtitle = 'Enter 15-digit GSTIN to auto-fetch details from Government portal.'
}) => {
  const isCard = variant === 'card' || variant === 'sideBySide';

  return (
    <div
      style={{
        background: gstVerified ? '#F0FDF4' : (isCard ? '#F8FAFC' : '#FFFFFF'),
        padding: '14px 14px',
        borderRadius: 12,
        border: `1.5px solid ${gstVerified ? '#86EFAC' : '#E2E8F0'}`,
        marginBottom: variant === 'sideBySide' ? 0 : 16,
        boxShadow: isCard ? '0 1px 3px rgba(0,0,0,0.04)' : 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          marginBottom: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={16} color={gstVerified ? '#16A34A' : '#2563EB'} />
            <span style={{ fontWeight: 700, fontSize: 13.5, color: '#1E293B' }}>{title}</span>
          </div>
          {gstVerified && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11.5,
                fontWeight: 600,
                color: '#15803D',
                backgroundColor: '#DCFCE7',
                padding: '2px 8px',
                borderRadius: 12,
                border: '1px solid #86EFAC',
              }}
            >
              <CheckCircle2 size={13} /> Verified
            </span>
          )}
        </div>
        {subtitle && (
          <div style={{ fontSize: 11.5, color: '#64748B' }}>
            {subtitle}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input
          type="text"
          placeholder="ENTER 15-DIGIT GSTIN"
          value={gstin}
          maxLength={15}
          disabled={disabled}
          onChange={(e) => onGstinChange(e.target.value)}
          style={{
            width: '100%',
            height: 44,
            padding: '0 12px',
            fontSize: 14,
            fontFamily: 'monospace',
            fontWeight: 700,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            borderRadius: 8,
            border: '1.5px solid #CBD5E1',
            backgroundColor: disabled ? '#F1F5F9' : '#FFFFFF',
            color: '#0F172A',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />

        {gstin.length === 15 && (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'nowrap' }}>
            <div
              style={{
                width: 90,
                height: 38,
                backgroundColor: '#FFFFFF',
                border: '1.5px solid #CBD5E1',
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'visible',
                flexShrink: 0,
                position: 'relative',
              }}
            >
              {loadingCaptcha ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#64748B' }}>
                  <Loader2 size={12} className="animate-spin" /> ...
                </div>
              ) : captchaBase64 ? (
                <img
                  src={captchaBase64 ? ['data:image', 'png;base64,' + captchaBase64].join('/') : ''}
                  alt="Captcha"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    borderRadius: 4,
                    transition: 'transform 0.18s cubic-bezier(0.25, 1, 0.5, 1)',
                    transformOrigin: 'center center',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(2.2)';
                    e.currentTarget.style.boxShadow = '0 10px 25px -3px rgba(0, 0, 0, 0.35)';
                    e.currentTarget.style.zIndex = '999999';
                    e.currentTarget.style.position = 'relative';
                    e.currentTarget.style.backgroundColor = '#FFFFFF';
                    e.currentTarget.style.borderRadius = '6px';
                    e.currentTarget.style.border = '1.5px solid #2563EB';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.zIndex = 'auto';
                    e.currentTarget.style.position = 'static';
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.border = 'none';
                  }}
                />
              ) : (
                <span style={{ fontSize: 10, color: '#EF4444' }}>Failed</span>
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
                width: 32,
                height: 38,
                border: '1px solid #CBD5E1',
                borderRadius: 6,
                backgroundColor: '#FFFFFF',
                color: '#475569',
                flexShrink: 0,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={13} className={loadingCaptcha ? 'animate-spin' : ''} />
            </button>

            <input
              type="text"
              placeholder="Captcha"
              value={captchaInput}
              maxLength={6}
              disabled={disabled || submittingGstDetails}
              onChange={(e) => onCaptchaInputChange(e.target.value)}
              style={{
                width: 62,
                height: 38,
                padding: '0 6px',
                fontSize: 12.5,
                fontWeight: 600,
                textAlign: 'center',
                borderRadius: 6,
                border: '1.5px solid #CBD5E1',
                backgroundColor: disabled ? '#F1F5F9' : '#FFFFFF',
                color: '#0F172A',
                outline: 'none',
                boxSizing: 'border-box',
                flexShrink: 0,
              }}
            />

            <button
              type="button"
              onClick={onVerify}
              disabled={disabled || submittingGstDetails || !captchaInput.trim()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                flex: 1,
                minWidth: '78px',
                height: 38,
                borderRadius: 6,
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: 12,
                border: 'none',
                cursor: disabled || submittingGstDetails || !captchaInput.trim() ? 'not-allowed' : 'pointer',
                opacity: disabled || submittingGstDetails || !captchaInput.trim() ? 0.65 : 1,
                whiteSpace: 'nowrap',
                boxSizing: 'border-box',
              }}
            >
              {submittingGstDetails ? (
                <>
                  <RefreshCw size={13} className="animate-spin" /> Verifying...
                </>
              ) : (
                <>
                  <Sparkles size={13} /> Auto-Fill
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {gstErrorMsg && (
        <div
          style={{
            marginTop: 8,
            padding: '8px 10px',
            borderRadius: 6,
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            fontSize: 11.5,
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
