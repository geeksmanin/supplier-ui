import React from 'react';
import { Sparkles, CheckCircle2, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@geeksman/core-ui';
import { OfficialGstVerificationBoxProps } from './OfficialGstVerificationBox.types';

export const OfficialGstSideBySideBox: React.FC<OfficialGstVerificationBoxProps> = ({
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
}) => (
  <div
    style={{
      background: gstVerified ? '#F0FDF4' : '#F8FAFC',
      border: `1px solid ${gstVerified ? '#86EFAC' : 'rgba(15, 23, 42, 0.1)'}`,
      borderRadius: 16,
      padding: '12px 16px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      boxSizing: 'border-box',
      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif',
      transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: '1rem' }}>⚡</span>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B' }}>
          Official GSTIN Auto-Fill & KYC
        </span>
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

    <div style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', flexWrap: 'nowrap' }}>
      <input
        type="text"
        placeholder="ENTER 15-DIGIT GSTIN"
        value={gstin}
        maxLength={15}
        disabled={disabled}
        onChange={(e) => onGstinChange(e.target.value.toUpperCase())}
        style={{
          flex: gstin.length === 15 ? '1 1 140px' : '1 1 auto',
          minWidth: '145px',
          maxWidth: gstin.length === 15 ? '185px' : '100%',
          height: 36,
          padding: '0 12px',
          fontSize: 13,
          fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif',
          fontWeight: 600,
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
          borderRadius: 10,
          border: '1px solid rgba(15, 23, 42, 0.14)',
          backgroundColor: disabled ? 'var(--color-bg-secondary)' : 'var(--color-bg-primary)',
          color: 'var(--color-text-primary)',
          outline: 'none',
          boxSizing: 'border-box',
        }}
      />

      {gstin.length === 15 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, flexWrap: 'nowrap' }}>
          <div
            style={{
              width: 96,
              height: 38,
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #CBD5E1',
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'visible',
              cursor: 'pointer',
              flexShrink: 0,
              boxSizing: 'border-box',
              position: 'relative',
            }}
            title="Hover to zoom Captcha"
          >
            {loadingCaptcha ? (
              <div style={{ width: '100%', height: '100%', borderRadius: 4, backgroundColor: '#e2e8f0' }} />
            ) : captchaBase64 ? (
              <img
                src={['data:image', 'png;base64,' + captchaBase64].join('/')}
                alt="Captcha"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  borderRadius: 4,
                  transition: 'transform 0.18s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.18s ease',
                  transformOrigin: 'center center',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(2.4)';
                  e.currentTarget.style.boxShadow = '0 12px 28px -4px rgba(0, 0, 0, 0.35), 0 6px 12px -2px rgba(0, 0, 0, 0.15)';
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
              <span style={{ fontSize: 10.5, color: '#EF4444', fontWeight: 600 }}>Failed</span>
            )}
          </div>

          <button
            type="button"
            onClick={onRefreshCaptcha}
            disabled={loadingCaptcha || disabled}
            style={{
              width: 34,
              height: 38,
              border: '1.5px solid #bfdbfe',
              backgroundColor: 'transparent',
              borderRadius: 6,
              cursor: loadingCaptcha || disabled ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              color: '#2563EB',
              boxSizing: 'border-box',
            }}
            title="Refresh Captcha"
          >
            <RefreshCw size={14} color="#2563EB" className={loadingCaptcha ? 'animate-spin' : ''} />
          </button>

          <input
            type="text"
            placeholder="Captcha"
            value={captchaInput}
            maxLength={6}
            disabled={disabled}
            onChange={(e) => onCaptchaInputChange(e.target.value)}
            style={{
              width: 72,
              height: 38,
              padding: '0 8px',
              fontSize: 13,
              fontWeight: 700,
              borderRadius: 6,
              border: '1.5px solid #CBD5E1',
              textAlign: 'center',
              outline: 'none',
              flexShrink: 0,
              boxSizing: 'border-box',
              fontFamily: 'monospace',
            }}
          />

          <Button
            variant="primary"
            onClick={onVerify}
            disabled={submittingGstDetails || gstin.length !== 15 || !captchaInput || disabled}
            style={{
              height: 38,
              padding: '0 12px',
              fontSize: 12.5,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              flexShrink: 0,
              whiteSpace: 'nowrap',
              boxSizing: 'border-box',
              borderRadius: 6,
            }}
          >
            {submittingGstDetails ? 'Verifying...' : (
              <>
                <Sparkles size={12} /> Auto-Fill
              </>
            )}
          </Button>
        </div>
      )}
    </div>

    {gstErrorMsg && (
      <div style={{ fontSize: 11, color: '#DC2626', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
        <AlertCircle size={12} /> {gstErrorMsg}
      </div>
    )}
  </div>
);
