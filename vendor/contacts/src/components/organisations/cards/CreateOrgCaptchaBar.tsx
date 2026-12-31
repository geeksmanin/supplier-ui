import React from 'react';
import { RefreshCw, Zap, Check, Loader2 } from 'lucide-react';
import { useCaptchaImageUrl } from '../../../utils/captchaUrl';

export interface CreateOrgCaptchaBarProps {
  gstin: string;
  handleGstinChange?: (val: string) => void;
  onGstinChange?: (val: string) => void;
  captchaBase64?: string;
  captchaInput: string;
  setCaptchaInput?: (val: string) => void;
  onCaptchaInputChange?: (val: string) => void;
  loadingCaptcha: boolean;
  submittingGstDetails: boolean;
  gstErrorMsg?: string;
  loadCaptcha?: () => void;
  onRefreshCaptcha?: () => void;
  handleVerifyGstWithCaptcha?: () => void;
  onVerifyWithCaptcha?: () => void;
}

export const CreateOrgCaptchaBar: React.FC<CreateOrgCaptchaBarProps> = (props) => {
  const {
    gstin,
    handleGstinChange,
    onGstinChange,
    captchaBase64,
    captchaInput,
    setCaptchaInput,
    onCaptchaInputChange,
    loadingCaptcha,
    submittingGstDetails,
    gstErrorMsg,
    loadCaptcha,
    onRefreshCaptcha,
    handleVerifyGstWithCaptcha,
    onVerifyWithCaptcha,
  } = props;

  const onGstin = onGstinChange || handleGstinChange || (() => {});
  const onCaptchaChange = onCaptchaInputChange || setCaptchaInput || (() => {});
  const onReload = onRefreshCaptcha || loadCaptcha || (() => {});
  const onVerify = onVerifyWithCaptcha || handleVerifyGstWithCaptcha || (() => {});
  const captchaImageUrl = useCaptchaImageUrl(captchaBase64);
  return (
    <div style={{ background: 'var(--bg-secondary)', padding: '12px 16px', borderRadius: 10, border: '1.5px solid var(--border-color)', marginBottom: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontWeight: 700, fontSize: 13 }}>
          <Zap size={16} />
          <span>GSTIN Auto-Fill:</span>
        </div>

        <input
          type="text"
          value={gstin}
          onChange={(e) => onGstin(e.target.value)}
          placeholder="ENTER 15-DIGIT GSTIN"
          maxLength={15}
          className="business-field-input"
          style={{ width: 190, textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.04em' }}
        />

        {gstin.length === 15 ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {/* Captcha Image */}
            <div
              style={{
                width: 120,
                height: 38,
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {loadingCaptcha ? (
                <div style={{ width: '100%', height: '100%', background: 'var(--bg-secondary, #e2e8f0)', borderRadius: 4, animation: 'pulse 1.5s infinite' }} />
              ) : captchaImageUrl ? (
                <img
                  src={captchaImageUrl}
                  alt="GST Captcha"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <span style={{ fontSize: 11, color: 'var(--danger)' }}>Failed</span>
              )}
            </div>

            {/* Refresh Captcha */}
            <button
              type="button"
              onClick={onReload}
              disabled={loadingCaptcha}
              title="Refresh Captcha"
              className="business-btn-update"
              style={{ padding: '8px 10px', height: 38 }}
            >
              <RefreshCw size={14} className={loadingCaptcha ? 'animate-spin' : ''} />
            </button>

            {/* Captcha Input */}
            <input
              type="text"
              value={captchaInput}
              onChange={(e) => onCaptchaChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onVerify();
                }
              }}
              placeholder="Enter Captcha"
              maxLength={6}
              className="business-field-input"
              style={{ width: 115, height: 38 }}
            />

            {/* Auto-Fill Button */}
            <button
              type="button"
              onClick={onVerify}
              disabled={submittingGstDetails || !captchaInput.trim()}
              className="business-btn-create"
              style={{ padding: '8px 16px', height: 38, fontSize: 13 }}
            >
              {submittingGstDetails ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Verifying...
                </>
              ) : (
                <>
                  <Check size={14} /> Auto-Fill
                </>
              )}
            </button>
          </div>
        ) : (
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Type 15-digit GSTIN to auto-fetch official government registration details
          </span>
        )}
      </div>

      {gstErrorMsg && (
        <div style={{ marginTop: 8, fontSize: 12, color: 'var(--danger)', fontWeight: 500 }}>
          ⚠️ {gstErrorMsg}
        </div>
      )}
    </div>
  );
};
