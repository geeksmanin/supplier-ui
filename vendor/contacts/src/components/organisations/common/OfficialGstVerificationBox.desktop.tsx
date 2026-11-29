import React from 'react';
import { Sparkles, CheckCircle2, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@geeksman/core-ui';
import { orgFormStyles } from '../OrganisationForm.styles';
import { OfficialGstVerificationBoxProps } from './OfficialGstVerificationBox.types';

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
    return (
      <div
        style={{
          background: gstVerified ? '#F0FDF4' : '#F8FAFC',
          border: `1.5px solid ${gstVerified ? '#86EFAC' : '#E2E8F0'}`,
          borderRadius: 12,
          padding: '12px 16px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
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
              minWidth: '130px',
              maxWidth: gstin.length === 15 ? '175px' : '100%',
              height: 36,
              padding: '0 8px',
              fontSize: 12.5,
              fontFamily: 'monospace',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              borderRadius: 6,
              border: '1.5px solid #CBD5E1',
              backgroundColor: disabled ? '#F1F5F9' : '#FFFFFF',
              color: '#0F172A',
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
                  <span style={{ fontSize: 10.5, color: '#64748B', fontWeight: 600 }}>Loading...</span>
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
                  border: '1.5px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 6,
                  cursor: loadingCaptcha || disabled ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: '#475569',
                  boxSizing: 'border-box',
                }}
                title="Refresh Captcha"
              >
                <RefreshCw size={14} className={loadingCaptcha ? 'animate-spin' : ''} />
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
                {submittingGstDetails ? (
                  <>
                    <Loader2 size={12} className="animate-spin" /> Verifying
                  </>
                ) : (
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
  }
  if (variant === 'headerBar') {
    return (
      <div style={orgFormStyles.gstinBar}>
        <div style={orgFormStyles.gstinIconWrap}>
          <span style={orgFormStyles.captchaEmoji}>⚡</span>
          <span style={orgFormStyles.gstinIconText}>
            GSTIN Auto-fill:
          </span>
        </div>

        <input
          type="text"
          value={gstin}
          onChange={e => onGstinChange(e.target.value.toUpperCase())}
          placeholder="ENTER 15-DIGIT GSTIN"
          maxLength={15}
          disabled={disabled}
          style={orgFormStyles.gstinInput}
        />

        {gstin.length === 15 ? (
          <div style={orgFormStyles.captchaFlex}>
            {/* Captcha Image */}
            <div style={orgFormStyles.captchaWrap}>
              {loadingCaptcha ? (
                <span style={orgFormStyles.captchaLoadingText}>Loading...</span>
              ) : captchaBase64 ? (
                <img
                  src={captchaBase64 ? ['data:image', 'png;base64,' + captchaBase64].join('/') : ''}
                  alt="GST Captcha"
                  style={orgFormStyles.captchaImg}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'scale(2.2)';
                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.2), 0 4px 6px -2px rgba(0, 0, 0, 0.1)';
                    e.currentTarget.style.zIndex = '999';
                    e.currentTarget.style.position = 'relative';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.zIndex = 'auto';
                    e.currentTarget.style.position = 'static';
                  }}
                />
              ) : (
                <span style={orgFormStyles.captchaFailedText}>Failed</span>
              )}
            </div>

            {/* Refresh Button */}
            <button
              type="button"
              onClick={onRefreshCaptcha}
              disabled={loadingCaptcha || disabled}
              style={orgFormStyles.refreshBtn}
              title="Refresh Captcha"
            >
              🔄
            </button>

            {/* Captcha Input */}
            <input
              type="text"
              value={captchaInput || ''}
              onChange={e => onCaptchaInputChange(e.target.value)}
              placeholder="Captcha"
              disabled={disabled}
              style={orgFormStyles.captchaInput}
            />

            {/* Auto-Fill Button */}
            <Button
              variant="primary"
              onClick={onVerify}
              disabled={submittingGstDetails || gstin.length !== 15 || !captchaInput || disabled}
              style={orgFormStyles.autofillBtn}
            >
              {submittingGstDetails ? 'Verifying...' : 'Auto-Fill'}
            </Button>
          </div>
        ) : (
          <span style={orgFormStyles.gstinHint}>
            Enter 15-digit GSTIN
          </span>
        )}

        {gstErrorMsg && (
          <span style={orgFormStyles.gstinError}>{gstErrorMsg}</span>
        )}
      </div>
    );
  }

  const isCard = variant === 'card';

  return (
    <div
      style={{
        background: gstVerified ? '#F0FDF4' : (isCard ? '#F8FAFC' : '#FFFFFF'),
        padding: '16px 20px',
        borderRadius: 12,
        border: `1.5px solid ${gstVerified ? '#86EFAC' : '#E2E8F0'}`,
        marginBottom: 20,
        boxShadow: isCard ? '0 1px 3px rgba(0,0,0,0.04)' : 'none',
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
              padding: '0 12px',
              fontSize: 13.5,
              fontFamily: 'monospace',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              borderRadius: 8,
              border: '1.5px solid #CBD5E1',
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#64748B' }}>
                  <Loader2 size={13} className="animate-spin" /> Loading...
                </div>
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
                border: '1px solid #CBD5E1',
                borderRadius: 8,
                backgroundColor: '#FFFFFF',
                cursor: loadingCaptcha || disabled ? 'not-allowed' : 'pointer',
                color: '#475569',
              }}
            >
              <RefreshCw size={15} className={loadingCaptcha ? 'animate-spin' : ''} />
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
              {submittingGstDetails ? (
                <>
                  <RefreshCw size={14} className="animate-spin" /> Verifying...
                </>
              ) : (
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
