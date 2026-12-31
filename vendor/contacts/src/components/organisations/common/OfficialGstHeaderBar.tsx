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
  <div style={orgFormStyles.gstinBar}>
    <div style={orgFormStyles.gstinIconWrap}>
      <span style={orgFormStyles.captchaEmoji}>⚡</span>
      <span style={orgFormStyles.gstinIconText}>GSTIN Auto-fill:</span>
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
        <div style={orgFormStyles.captchaWrap}>
          {loadingCaptcha ? (
            <div style={{ width: '100%', height: '100%', borderRadius: 4, backgroundColor: '#e2e8f0' }} />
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

        <button
          type="button"
          onClick={onRefreshCaptcha}
          disabled={loadingCaptcha || disabled}
          style={{ ...orgFormStyles.refreshBtn, background: 'transparent', border: '1px solid #bfdbfe', color: '#2563EB' }}
          title="Refresh Captcha"
        >
          <RefreshCw size={15} color="#2563EB" className={loadingCaptcha ? 'animate-spin' : ''} />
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
    ) : (
      <span style={orgFormStyles.gstinHint}>Enter 15-digit GSTIN</span>
    )}

    {gstErrorMsg && (
      <span style={orgFormStyles.gstinError}>{gstErrorMsg}</span>
    )}
  </div>
);
