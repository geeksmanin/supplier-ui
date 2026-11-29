import React, { useState } from 'react';
import {
  Building2,
  CreditCard,
  FileEdit,
  ArrowRight,
  RefreshCw,
  Loader2,
  AlertCircle,
  X,
  Sparkles,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CreateOrgChatWizardProps } from './CreateOrgChatWizard.types';
import './CreateOrgChatWizard.css';

export const CreateOrgChatWizardMobile: React.FC<CreateOrgChatWizardProps> = ({
  stage,
  gstin,
  pan,
  captchaBase64,
  captchaInput,
  loadingCaptcha,
  submittingGstDetails,
  gstErrorMsg,
  onSelectTaxType,
  onGstinChange,
  onSubmitGstin,
  onPanChange,
  onSubmitPan,
  onCaptchaInputChange,
  onRefreshCaptcha,
  onVerifyCaptcha,
  onBackToTaxType,
  onBackToGstin,
  onCancel,
}) => {
  const [internalPan, setInternalPan] = useState(pan || '');

  return (
    <div className="org-chat-card-mobile">
      {/* Mobile Header Bar */}
      <div className="org-chat-header-mobile">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="org-chat-avatar-box-mobile">
            <Building2 size={18} />
          </div>

          <div>
            <div className="org-chat-title-row">
              <span className="org-chat-title-mobile">Setup Assistant</span>
              <span className="org-chat-badge">AI Concierge</span>
            </div>
            <div className="org-chat-subtitle">
              GST auto-fill or manual registration
            </div>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="org-chat-close-btn"
            title="Cancel Setup"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Mobile Chat Body */}
      <div className="org-chat-body-mobile">
        {/* Message 1: Assistant Greeting */}
        <div className="org-chat-msg-row-mobile">
          <div className="org-chat-msg-avatar">
            <Building2 size={15} />
          </div>

          <div className="org-chat-bubble-assistant">
            <div className="org-chat-bubble-title">
              Welcome to Organisation Setup! 🏢
            </div>
            <div>
              Do you have a <strong>GST Number</strong> or <strong>PAN Number</strong> for your business?
            </div>

            {/* Stage: ask-tax-type */}
            {stage === 'ask-tax-type' && (
              <div className="org-chat-choices-container">
                <button
                  type="button"
                  onClick={() => onSelectTaxType('gst')}
                  className="org-chat-choice-btn org-chat-choice-gst"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div className="org-chat-choice-icon-box-gst">
                      <Zap size={16} />
                    </div>
                    <div>
                      <div className="org-chat-choice-gst-title">
                        I have a GST Number
                      </div>
                      <div className="org-chat-choice-gst-desc">
                        1-Click GST portal verification with live captcha
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTaxType('pan')}
                  className="org-chat-choice-btn org-chat-choice-pan"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div className="org-chat-choice-icon-box-pan">
                      <CreditCard size={16} />
                    </div>
                    <div>
                      <div className="org-chat-choice-pan-title">
                        I have a PAN Number
                      </div>
                      <div className="org-chat-choice-pan-desc">
                        Register with 10-character PAN
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTaxType('manual')}
                  className="org-chat-choice-btn org-chat-choice-manual"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileEdit size={15} color="#64748b" />
                    <span>No GST / PAN (Manual Form)</span>
                  </div>
                  <ArrowRight size={14} color="#64748b" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* GST Flow */}
        {(stage === 'ask-gstin' || stage === 'ask-captcha') && (
          <>
            <div className="org-chat-bubble-user-row">
              <div className="org-chat-bubble-user">
                🏢 I have a GST Number
              </div>
            </div>

            <div className="org-chat-msg-row-mobile">
              <div className="org-chat-msg-avatar">
                <Building2 size={15} />
              </div>

              <div className="org-chat-bubble-assistant">
                <div style={{ marginBottom: '6px' }}>
                  Enter your <strong>15-digit GSTIN</strong>:
                </div>

                {stage === 'ask-gstin' ? (
                  <div>
                    <div className="org-chat-input-row">
                      <input
                        type="text"
                        autoFocus
                        value={gstin}
                        maxLength={15}
                        onChange={(e) => onGstinChange(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (gstin.trim().length === 15) onSubmitGstin();
                          }
                        }}
                        placeholder="e.g. 27AABCU9603R1ZM"
                        className="org-chat-text-input org-chat-input-gst"
                      />
                      <button
                        type="button"
                        onClick={onSubmitGstin}
                        disabled={gstin.trim().length !== 15}
                        className={`org-chat-btn-submit ${gstin.trim().length === 15 ? 'org-chat-btn-submit-gst' : 'org-chat-btn-disabled'}`}
                      >
                        Next <ArrowRight size={14} />
                      </button>
                    </div>

                    <div className="org-chat-input-footer">
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        {gstin.length}/15 chars
                      </span>
                      <button
                        type="button"
                        onClick={onBackToTaxType}
                        className="org-chat-back-link"
                      >
                        ← Other options
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="org-chat-verified-pill">
                    <span>GSTIN: {gstin}</span>
                    <button
                      type="button"
                      onClick={onBackToGstin}
                      className="org-chat-back-link"
                    >
                      Edit
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Stage: ask-captcha */}
            {stage === 'ask-captcha' && (
              <div className="org-chat-msg-row-mobile">
                <div className="org-chat-msg-avatar">
                  <ShieldCheck size={15} />
                </div>

                <div className="org-chat-captcha-card">
                  <div className="org-chat-bubble-title">
                    Enter GST Portal Captcha
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569', marginBottom: '12px' }}>
                    Type the characters shown in the security captcha to verify taxpayer details:
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="org-chat-captcha-img-box" style={{ flex: 1, width: 'auto' }}>
                        {loadingCaptcha ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#64748b' }}>
                            <Loader2 size={13} className="animate-spin" /> Loading...
                          </div>
                        ) : captchaBase64 ? (
                          <img
                            src={`data:image/png;base64,${captchaBase64}`}
                            alt="GST Captcha"
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        ) : (
                          <span style={{ fontSize: '11px', color: '#ef4444', fontWeight: 600 }}>Failed</span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={onRefreshCaptcha}
                        disabled={loadingCaptcha}
                        className="org-chat-captcha-reload-btn"
                        title="Reload"
                      >
                        <RefreshCw size={15} className={loadingCaptcha ? 'animate-spin' : ''} />
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        autoFocus
                        value={captchaInput}
                        maxLength={6}
                        onChange={(e) => onCaptchaInputChange(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (captchaInput.trim()) onVerifyCaptcha();
                          }
                        }}
                        placeholder="CAPTCHA"
                        className="org-chat-captcha-input"
                        style={{ flex: 1, width: 'auto' }}
                      />

                      <button
                        type="button"
                        onClick={onVerifyCaptcha}
                        disabled={submittingGstDetails || !captchaInput.trim()}
                        className={`org-chat-captcha-verify-btn ${submittingGstDetails || !captchaInput.trim() ? 'org-chat-btn-disabled' : ''}`}
                        style={{ padding: '0 12px', fontSize: '12px' }}
                      >
                        {submittingGstDetails ? (
                          <>
                            <Loader2 size={14} className="animate-spin" /> Verifying
                          </>
                        ) : (
                          <>
                            <Sparkles size={14} /> Verify
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {gstErrorMsg && (
                    <div className="org-chat-error-banner">
                      <AlertCircle size={14} />
                      <span>{gstErrorMsg}</span>
                    </div>
                  )}

                  <div className="org-chat-input-footer">
                    <span style={{ fontSize: '10.5px', color: '#64748b' }}>
                      Case-sensitive code
                    </span>
                    <button
                      type="button"
                      onClick={onBackToGstin}
                      className="org-chat-back-link"
                    >
                      Change GSTIN
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* PAN Flow */}
        {stage === 'ask-pan' && (
          <>
            <div className="org-chat-bubble-user-row">
              <div className="org-chat-bubble-user">
                🪪 I have a PAN Number
              </div>
            </div>

            <div className="org-chat-msg-row-mobile">
              <div className="org-chat-msg-avatar">
                <CreditCard size={15} />
              </div>

              <div className="org-chat-bubble-assistant">
                <div style={{ marginBottom: '6px' }}>
                  Enter your <strong>10-character PAN</strong>:
                </div>

                <div className="org-chat-input-row">
                  <input
                    type="text"
                    autoFocus
                    value={internalPan}
                    maxLength={10}
                    onChange={(e) => {
                      const v = e.target.value.toUpperCase();
                      setInternalPan(v);
                      onPanChange(v);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (internalPan.trim().length === 10) onSubmitPan(internalPan);
                      }
                    }}
                    placeholder="e.g. AABCU9603R"
                    className="org-chat-text-input org-chat-input-pan"
                  />
                  <button
                    type="button"
                    onClick={() => onSubmitPan(internalPan)}
                    disabled={internalPan.trim().length !== 10}
                    className={`org-chat-btn-submit ${internalPan.trim().length === 10 ? 'org-chat-btn-submit-pan' : 'org-chat-btn-disabled'}`}
                  >
                    Continue <ArrowRight size={14} />
                  </button>
                </div>

                <div className="org-chat-input-footer">
                  <span style={{ fontSize: '11px', color: '#64748b' }}>
                    {internalPan.length}/10 chars
                  </span>
                  <button
                    type="button"
                    onClick={onBackToTaxType}
                    className="org-chat-back-link"
                  >
                    ← Other options
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CreateOrgChatWizardMobile;
