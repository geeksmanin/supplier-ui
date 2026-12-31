import React from 'react';
import { RefreshCw } from 'lucide-react';
import { GstCaptchaModalViewProps } from './useGstCaptchaModal';

export const GstCaptchaModalMobile: React.FC<GstCaptchaModalViewProps> = ({
  isOpen,
  gstin,
  onClose,
  captchaImgSrc,
  captchaInput,
  setCaptchaInput,
  loadingCaptcha,
  submitting,
  errorMsg,
  loadCaptcha,
  handleSubmit,
}) => {
  if (!isOpen) return null;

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
      <div
        style={{
          backgroundColor: 'var(--bg-primary, #ffffff)',
          borderTopLeftRadius: '16px',
          borderTopRightRadius: '16px',
          width: '100%',
          padding: '1.25rem',
          paddingBottom: '2rem',
          boxShadow: '0 -10px 25px -5px rgba(0, 0, 0, 0.25)',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '40px',
            height: '4px',
            backgroundColor: 'var(--border-color, #cbd5e1)',
            borderRadius: '2px',
            margin: '0 auto 1rem',
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary, #0f172a)' }}>
            Verify GST Portal Captcha
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer', color: 'var(--text-secondary, #64748b)' }}
          >
            ✕
          </button>
        </div>

        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary, #475569)', margin: '0 0 1rem' }}>
          GSTIN: <strong style={{ color: 'var(--text-primary, #1e293b)' }}>{gstin}</strong>
        </p>

        {errorMsg && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              padding: '0.75rem',
              borderRadius: '8px',
              fontSize: '0.82rem',
              marginBottom: '1rem',
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary, #475569)', marginBottom: '0.5rem' }}>
              GST Captcha Image
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                backgroundColor: 'var(--bg-secondary, #f8fafc)',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--border-color, #e2e8f0)',
              }}
            >
              <div style={{ flex: 1, minHeight: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {loadingCaptcha ? (
                  <div style={{ width: '100%', height: '40px', borderRadius: '6px', backgroundColor: '#e2e8f0' }} />
                ) : captchaImgSrc ? (
                  <img
                    src={captchaImgSrc}
                    alt="GST Captcha"
                    style={{ maxHeight: '50px', borderRadius: '4px' }}
                  />
                ) : (
                  <span style={{ fontSize: '0.82rem', color: '#dc2626' }}>Captcha unavailable</span>
                )}
              </div>
              <button
                type="button"
                onClick={loadCaptcha}
                disabled={loadingCaptcha}
                style={{
                  border: '1px solid #bfdbfe',
                  background: '#eff6ff',
                  borderRadius: '6px',
                  padding: '0.4rem 0.6rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  color: '#2563EB',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <RefreshCw size={13} color="#2563EB" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary, #475569)', marginBottom: '0.25rem' }}>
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
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--border-color, #cbd5e1)',
                fontSize: '1rem',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              style={{
                flex: 1,
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--border-color, #cbd5e1)',
                background: 'var(--bg-primary, #ffffff)',
                color: 'var(--text-secondary, #475569)',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '0.9rem',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || loadingCaptcha}
              style={{
                flex: 2,
                padding: '0.75rem',
                borderRadius: '8px',
                border: 'none',
                background: 'var(--color-primary, #2563eb)',
                color: '#ffffff',
                fontWeight: 700,
                cursor: submitting || loadingCaptcha ? 'not-allowed' : 'pointer',
                fontSize: '0.9rem',
                opacity: submitting || loadingCaptcha ? 0.7 : 1,
              }}
            >
              {submitting ? 'Verifying...' : 'Verify & Auto-Fill'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
