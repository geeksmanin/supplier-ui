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

export const CreateOrgChatWizardDesktop: React.FC<CreateOrgChatWizardProps> = ({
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
    <div className="org-chat-card">
      {/* Header */}
      <div className="org-chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="org-chat-avatar-box">
            <Building2 size={22} />
            <span className="org-chat-avatar-status" />
          </div>

          <div>
            <div className="org-chat-title-row">
              <span className="org-chat-title">Organisation Setup Assistant</span>
              <span className="org-chat-badge">Verified AI Concierge</span>
            </div>
            <div className="org-chat-subtitle">
              Guided business verification & fast 1-click registration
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

      {/* Chat Messages Body */}
      <div className="org-chat-body">
        {/* Message 1: Assistant Greeting */}
        <div className="org-chat-msg-row">
          <div className="org-chat-msg-avatar">
            <Building2 size={16} />
          </div>

          <div className="org-chat-bubble-assistant">
            <div className="org-chat-bubble-title">
              Welcome to Organisation Setup! 🏢
            </div>
            <div>
              To get your company registered accurately, please let me know: <strong>Do you have a GST Number or PAN Number for your business?</strong>
            </div>

            {/* Stage: ask-tax-type interactive choices */}
            {stage === 'ask-tax-type' && (
              <div className="org-chat-choices-container">
                <button
                  type="button"
                  onClick={() => onSelectTaxType('gst')}
                  className="org-chat-choice-btn org-chat-choice-gst"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div className="org-chat-choice-icon-box-gst">
                      <Zap size={18} />
                    </div>
                    <div>
                      <div className="org-chat-choice-gst-title">
                        I have a GST Number
                      </div>
                      <div className="org-chat-choice-gst-desc">
                        Fast 1-click verification via official GST portal with live captcha
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTaxType('pan')}
                  className="org-chat-choice-btn org-chat-choice-pan"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div className="org-chat-choice-icon-box-pan">
                      <CreditCard size={18} />
                    </div>
                    <div>
                      <div className="org-chat-choice-pan-title">
                        I have a PAN Number
                      </div>
                      <div className="org-chat-choice-pan-desc">
                        Register with your 10-character Permanent Account Number
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTaxType('manual')}
                  className="org-chat-choice-btn org-chat-choice-manual"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileEdit size={16} color="#64748b" />
                    <span>I don't have GST or PAN right now (Manual Registration)</span>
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
            {/* User Reply 1 */}
            <div className="org-chat-bubble-user-row">
              <div className="org-chat-bubble-user">
                🏢 I have a GST Number
              </div>
            </div>

            {/* Assistant asks for GSTIN */}
            <div className="org-chat-msg-row">
              <div className="org-chat-msg-avatar">
                <Building2 size={16} />
              </div>

              <div className="org-chat-bubble-assistant">
                <div style={{ marginBottom: '8px' }}>
                  Please enter your <strong>15-digit GSTIN</strong> (Goods & Services Tax Identification Number):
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
                        Next <ArrowRight size={15} />
                      </button>
                    </div>

                    <div className="org-chat-input-footer">
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        {gstin.length}/15 characters entered
                      </span>
                      <button
                        type="button"
                        onClick={onBackToTaxType}
                        className="org-chat-back-link"
                      >
                        ← Choose a different option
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
              <div className="org-chat-msg-row" style={{ maxWidth: '92%' }}>
                <div className="org-chat-msg-avatar">
                  <ShieldCheck size={16} />
                </div>

                <div className="org-chat-captcha-card">
                  <div style={{ fontWeight: 600, color: '#0f172a', marginBottom: '8px' }}>
                    Security Verification (GST Portal)
                  </div>
                  <div style={{ fontSize: '13px', color: '#475569', marginBottom: '14px' }}>
                    Please enter the captcha characters shown in the image below to fetch your official government business registration:
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    {/* Captcha Image Container */}
                    <div className="org-chat-captcha-img-box">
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

                    {/* Refresh Button */}
                    <button
                      type="button"
                      onClick={onRefreshCaptcha}
                      disabled={loadingCaptcha}
                      title="Reload new captcha image"
                      className="org-chat-captcha-reload-btn"
                    >
                      <RefreshCw size={15} className={loadingCaptcha ? 'animate-spin' : ''} />
                    </button>

                    {/* Captcha Text Input */}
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
                      placeholder="ENTER CAPTCHA"
                      className="org-chat-captcha-input"
                    />

                    {/* Verify Button */}
                    <button
                      type="button"
                      onClick={onVerifyCaptcha}
                      disabled={submittingGstDetails || !captchaInput.trim()}
                      className={`org-chat-captcha-verify-btn ${submittingGstDetails || !captchaInput.trim() ? 'org-chat-btn-disabled' : ''}`}
                    >
                      {submittingGstDetails ? (
                        <>
                          <Loader2 size={15} className="animate-spin" /> Verifying...
                        </>
                      ) : (
                        <>
                          <Sparkles size={15} /> Verify & Pre-fill Card
                        </>
                      )}
                    </button>
                  </div>

                  {gstErrorMsg && (
                    <div className="org-chat-error-banner">
                      <AlertCircle size={14} />
                      <span>{gstErrorMsg}</span>
                    </div>
                  )}

                  <div className="org-chat-input-footer">
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      Captcha is case-sensitive from the official GST system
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
            {/* User Reply 1 */}
            <div className="org-chat-bubble-user-row">
              <div className="org-chat-bubble-user">
                🪪 I have a PAN Number
              </div>
            </div>

            {/* Assistant asks for PAN */}
            <div className="org-chat-msg-row">
              <div className="org-chat-msg-avatar">
                <CreditCard size={16} />
              </div>

              <div className="org-chat-bubble-assistant">
                <div style={{ marginBottom: '8px' }}>
                  Please enter your <strong>10-character PAN Number</strong> (Permanent Account Number, e.g. <code>AABCU9603R</code>):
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
                    Continue <ArrowRight size={15} />
                  </button>
                </div>

                <div className="org-chat-input-footer">
                  <span style={{ fontSize: '11px', color: '#64748b' }}>
                    {internalPan.length}/10 characters
                  </span>
                  <button
                    type="button"
                    onClick={onBackToTaxType}
                    className="org-chat-back-link"
                  >
                    ← Choose a different option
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

export default CreateOrgChatWizardDesktop;
