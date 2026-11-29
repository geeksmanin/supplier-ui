import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Zap,
  CreditCard,
  FileEdit,
  Building2,
} from 'lucide-react';
import { DraftBanner } from '@geeksman/core-ui';
import { UseQuickGstOnboardingFormReturn } from './useQuickGstOnboardingForm';
import { OfficialGstVerificationBox } from '../common';

interface QuickGstTaxModeStepsProps {
  form: UseQuickGstOnboardingFormReturn;
  onDismiss?: () => void;
  isMobile?: boolean;
}

export const QuickGstTaxModeSteps: React.FC<QuickGstTaxModeStepsProps> = ({
  form,
  onDismiss,
  isMobile = false,
}) => {
  const containerClass = isMobile
    ? 'profile-card-container onboarding-card-mobile'
    : 'profile-card-container onboarding-card-desktop';

  if (form.step === 'select-tax-type') {
    return (
      <div className={containerClass}>
        <div className="onboarding-tax-header">
          <div className="onboarding-tax-header-left">
            <div className="onboarding-tax-header-icon">
              <Building2 size={isMobile ? 20 : 22} />
            </div>
            <div>
              <h2 className="onboarding-tax-title">Welcome to Organisation Setup</h2>
              <p className="onboarding-tax-subtitle">
                To register your company accurately, please choose your registration method:
              </p>
            </div>
          </div>

          {onDismiss && (
            <button
              id="quick-gst-cancel-btn"
              type="button"
              onClick={onDismiss}
              className="onboarding-tax-btn-cancel"
            >
              Cancel
            </button>
          )}
        </div>

        {form.hasDraft && (
          <div style={{ marginBottom: 16 }}>
            <DraftBanner
              draftTime={form.draftTime || ''}
              onRestore={form.handleRestoreDraft}
              onDismiss={form.handleDismissDraft}
            />
          </div>
        )}

        <div id="tax-mode-selector-container" className="onboarding-tax-list">
          <div
            id="tax-mode-gst-card"
            role="button"
            tabIndex={0}
            aria-label="I have a GST Number"
            onClick={() => form.handleSelectTaxType('gst')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                form.handleSelectTaxType('gst');
              }
            }}
            className="onboarding-tax-row-card gst"
          >
            <div className="onboarding-tax-row-left">
              <div className="onboarding-tax-icon-box gst">
                <Zap size={20} />
              </div>
              <div className="onboarding-tax-row-text">
                <div className="onboarding-tax-row-title-row">
                  <h3 className="onboarding-tax-row-title gst">I have a GST Number</h3>
                  <span className="onboarding-tax-badge-gst">Fastest / 1-Click</span>
                </div>
                <p className="onboarding-tax-row-desc gst">
                  Official GST portal verification with live captcha & instant auto-fill of legal name, addresses, and PAN.
                </p>
              </div>
            </div>
            <div className="onboarding-tax-row-right">
              <ArrowRight size={18} className="onboarding-tax-row-arrow" />
            </div>
          </div>

          <div
            id="tax-mode-pan-card"
            role="button"
            tabIndex={0}
            aria-label="I have a PAN Number"
            onClick={() => form.handleSelectTaxType('pan')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                form.handleSelectTaxType('pan');
              }
            }}
            className="onboarding-tax-row-card standard"
          >
            <div className="onboarding-tax-row-left">
              <div className="onboarding-tax-icon-box standard">
                <CreditCard size={20} />
              </div>
              <div className="onboarding-tax-row-text">
                <div className="onboarding-tax-row-title-row">
                  <h3 className="onboarding-tax-row-title standard">I have a PAN Number</h3>
                  <span className="onboarding-tax-badge-standard">No GST Required</span>
                </div>
                <p className="onboarding-tax-row-desc standard">
                  Register business using your 10-character Permanent Account Number without requiring GSTIN.
                </p>
              </div>
            </div>
            <div className="onboarding-tax-row-right">
              <ArrowRight size={18} className="onboarding-tax-row-arrow" />
            </div>
          </div>

          <div
            id="tax-mode-manual-card"
            role="button"
            tabIndex={0}
            aria-label="No GST or PAN (Manual setup)"
            onClick={() => form.handleSelectTaxType('manual')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                form.handleSelectTaxType('manual');
              }
            }}
            className="onboarding-tax-row-card standard"
          >
            <div className="onboarding-tax-row-left">
              <div className="onboarding-tax-icon-box standard">
                <FileEdit size={20} />
              </div>
              <div className="onboarding-tax-row-text">
                <div className="onboarding-tax-row-title-row">
                  <h3 className="onboarding-tax-row-title standard">No GST / PAN (Manual)</h3>
                  <span className="onboarding-tax-badge-standard">Exempt / Basic</span>
                </div>
                <p className="onboarding-tax-row-desc standard">
                  Unregistered small business or individual enterprise setup. Tax numbers are optional.
                </p>
              </div>
            </div>
            <div className="onboarding-tax-row-right">
              <ArrowRight size={18} className="onboarding-tax-row-arrow" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (form.step === 'gst-verify') {
    return (
      <div className={containerClass}>
        <div className="onboarding-tax-header">
          <div className="onboarding-tax-header-left">
            <button
              type="button"
              onClick={form.handleBackToOptions}
              className="onboarding-back-btn"
              title="Back"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h2 className="onboarding-tax-title">Official GSTIN Verification</h2>
              <p className="onboarding-tax-subtitle">
                Enter your 15-digit GSTIN & live captcha to pre-fill business details automatically.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={form.handleBackToOptions}
            className="onboarding-tax-btn-cancel"
          >
            Change Method
          </button>
        </div>

        <div style={{ maxWidth: 640, margin: '0 auto', padding: '12px 0' }}>
          <OfficialGstVerificationBox
            gstin={form.gstin}
            onGstinChange={form.handleGstinChange}
            captchaBase64={form.captchaBase64}
            captchaInput={form.captchaInput}
            onCaptchaInputChange={form.setCaptchaInput}
            loadingCaptcha={form.loadingCaptcha}
            submittingGstDetails={form.verifyingGst}
            gstVerified={form.gstVerified}
            gstErrorMsg={form.gstError}
            onRefreshCaptcha={form.loadCaptcha}
            onVerify={form.handleVerifyGstInline}
            disabled={form.saving}
            variant={isMobile ? 'card' : 'sideBySide'}
          />

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => {
                form.setTaxType('manual');
                form.handleProceedToForm();
              }}
              className="onboarding-skip-btn"
            >
              Skip GST verification and enter details manually →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="onboarding-tax-header">
        <div className="onboarding-tax-header-left">
          <button
            type="button"
            onClick={form.handleBackToOptions}
            className="onboarding-back-btn"
            title="Back"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="onboarding-tax-title">Enter Permanent Account Number (PAN)</h2>
            <p className="onboarding-tax-subtitle">
              Enter your 10-character business or proprietor PAN to proceed to the registration form.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={form.handleBackToOptions}
          className="onboarding-tax-btn-cancel"
        >
          Change Method
        </button>
      </div>

      <div className="onboarding-pan-box">
        <div>
          <label className="onboarding-pan-label">
            Permanent Account Number (PAN) <span className="onboarding-required-star">*</span>
          </label>
          <input
            id="quick-gst-pan-entry-input"
            type="text"
            maxLength={10}
            placeholder="e.g. AABCU9603R"
            value={form.pan}
            onChange={(e) => form.setPan(e.target.value.toUpperCase().trim())}
            className="onboarding-pan-input"
          />
        </div>

        <button
          type="button"
          onClick={form.handleProceedToForm}
          className="onboarding-btn-primary"
        >
          <span>Proceed to Business Form</span> <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
