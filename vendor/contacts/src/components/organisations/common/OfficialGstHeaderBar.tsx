import React from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@geeksman/core-ui';
import { orgFormStyles } from '../OrganisationForm.styles';
import { OfficialGstVerificationBoxProps } from './OfficialGstVerificationBox.types';

export const OfficialGstHeaderBar: React.FC<OfficialGstVerificationBoxProps> = ({
  gstin,
  onGstinChange,
  captchaBase64,
  captchaInput,
  onCaptchaInputChange,
  loadingCaptcha,
  submittingGstDetails,
  gstErrorMsg,
  onRefreshCaptcha,
  onVerify,
  disabled = false,
}) => (
  <div style={orgFormStyles.gstinBar} data-testid="gstin-autofill-bar">
    <div style={orgFormStyles.gstinIconWrap}>
      <span style={orgFormStyles.captchaEmoji}>⚡</span>
      <span style={orgFormStyles.gstinIconText}>GSTIN Auto-fill</span>
    </div>

    <input
      type="text"
      value={gstin}
      onChange={e => onGstinChange(e.target.value.toUpperCase())}
      placeholder="Enter 15-digit GSTIN"
      maxLength={15}
      disabled={disabled}
      style={orgFormStyles.gstinInput}
    />

    {gstin.length === 15 && (
      <div style={orgFormStyles.captchaFlex}>
        <div style={orgFormStyles.captchaWrap}>
          {loadingCaptcha ? (
            <div style={{ width: '100%', height: '100%', borderRadius: 7, backgroundColor: 'var(--color-border)' }} />
          ) : captchaBase64 ? (
            <img
              src={captchaBase64 ? ['data:image', 'png;base64,' + captchaBase64].join('/') : ''}
              alt="GST Captcha"
              loading="lazy"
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

        <button
          type="button"
          onClick={onRefreshCaptcha}
          disabled={loadingCaptcha || disabled}
          style={{ ...orgFormStyles.refreshBtn, background: 'transparent', border: '1px solid rgba(37, 99, 235, 0.28)', color: 'var(--color-primary)' }}
          title="Refresh Captcha"
        >
          <RefreshCw size={14} color="currentColor" className={loadingCaptcha ? 'animate-spin' : ''} />
        </button>

        <input
          type="text"
          value={captchaInput || ''}
          onChange={e => onCaptchaInputChange(e.target.value)}
          placeholder="Captcha"
          disabled={disabled}
          style={orgFormStyles.captchaInput}
        />

        <Button
          variant="primary"
          onClick={onVerify}
          disabled={submittingGstDetails || gstin.length !== 15 || !captchaInput || disabled}
          style={orgFormStyles.autofillBtn}
        >
          {submittingGstDetails ? 'Verifying...' : 'Auto-Fill'}
        </Button>
      </div>
    )}

    {gstErrorMsg && (
      <span style={orgFormStyles.gstinError}>{gstErrorMsg}</span>
    )}
  </div>
);
