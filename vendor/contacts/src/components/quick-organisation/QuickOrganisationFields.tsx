import React from 'react';
import { ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { QuickOrganisationFieldsProps } from './QuickOrganisationModal.types';

export const QuickOrganisationFields: React.FC<QuickOrganisationFieldsProps> = ({
  fieldConfig,
  roleLabel,
  name,
  setName,
  showGstinSection,
  onToggleGstinSection,
  gstin,
  setGstin,
  captchaBase64,
  captchaInput,
  setCaptchaInput,
  loadingCaptcha,
  verifyingGst,
  gstVerified,
  gstError,
  onRefreshCaptcha,
  onVerifyGst,
  organisationTypeId,
  setOrganisationTypeId,
  orgTypeOptions,
  loadingOrgTypes,
  address,
  setAddress,
  phone,
  setPhone,
  email,
  setEmail,
  saving,
  error,
  onOpenFullForm,
  onClose,
  onSubmit,
  onFormKeyDown,
}) => {
  return (
    <form onSubmit={onSubmit} onKeyDown={onFormKeyDown} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {error && (
        <div
          role="alert"
          data-testid="quick-org-error"
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            fontSize: '0.82rem',
            fontWeight: 500,
          }}
        >
          {error}
        </div>
      )}

      <div>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
          Organisation Name <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <Input
          autoFocus
          data-testid="quick-org-name"
          value={name}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
          placeholder={`Enter ${roleLabel.toLowerCase()} / organisation name`}
          required
        />
      </div>

      {fieldConfig.showOrgType && (
        <div data-testid="quick-org-type">
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
            Organisation Type <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <Select
            value={organisationTypeId}
            onChange={(val: string) => setOrganisationTypeId(val)}
            options={orgTypeOptions.map((opt) => ({ value: opt.id, label: opt.name }))}
            placeholder={loadingOrgTypes ? 'Loading organisation types...' : 'Select Organisation Type'}
            disabled={loadingOrgTypes}
          />
        </div>
      )}

      {fieldConfig.showGstin && (
        <div>
          {!showGstinSection ? (
            <button
              type="button"
              data-testid="quick-org-add-gst-btn"
              onClick={onToggleGstinSection}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#f8fafc',
                border: '1px dashed #94a3b8',
                borderRadius: '8px',
                padding: '7px 12px',
                color: '#2563eb',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <ShieldCheck size={14} />
              <span>+ Add GSTIN (with Captcha Verification)</span>
            </button>
          ) : (
            <div
              data-testid="quick-org-gst-section"
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: '#f8fafc',
                border: '1px solid #cbd5e1',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
                  GSTIN {fieldConfig.requireGstin && <span style={{ color: '#ef4444' }}>*</span>}
                  {gstVerified && (
                    <span style={{ marginLeft: '8px', color: '#16a34a', fontWeight: 700, fontSize: '0.75rem' }}>
                      Verified
                    </span>
                  )}
                </label>
                {!fieldConfig.requireGstin && (
                  <button
                    type="button"
                    data-testid="quick-org-remove-gst-btn"
                    onClick={onToggleGstinSection}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Remove GSTIN
                  </button>
                )}
              </div>

              <Input
                data-testid="quick-org-gstin"
                value={gstin}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGstin(e.target.value.toUpperCase())}
                placeholder="Enter 15-digit GSTIN (e.g. 27ABCDE1234F1Z5)"
                maxLength={15}
                containerStyle={{ marginBottom: 0 }}
              />

              {gstin.trim().length === 15 && !gstVerified && (
                <div
                  data-testid="quick-org-gst-captcha-flow"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}
                >
                  <div
                    style={{
                      width: '120px',
                      height: '36px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {loadingCaptcha ? (
                      <div
                        aria-label="Refreshing captcha"
                        className="animate-pulse"
                        style={{ width: '100%', height: '100%', backgroundColor: '#e2e8f0' }}
                      />
                    ) : captchaBase64 ? (
                      <img
                        src={captchaBase64}
                        alt="GST Captcha"
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    ) : (
                      <span style={{ fontSize: '11px', color: '#dc2626' }}>Captcha unavailable</span>
                    )}
                  </div>

                  <button
                    type="button"
                    data-testid="quick-org-refresh-captcha"
                    onClick={onRefreshCaptcha}
                    disabled={loadingCaptcha}
                    title="Refresh Captcha"
                    style={{
                      padding: '8px',
                      height: '36px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <RefreshCw size={14} className={loadingCaptcha ? 'animate-spin' : ''} />
                  </button>

                  <input
                    type="text"
                    data-testid="quick-org-gst-captcha-input"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Enter Captcha"
                    style={{
                      width: '125px',
                      height: '36px',
                      padding: '0 10px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.82rem',
                    }}
                  />

                  <Button
                    type="button"
                    variant="primary"
                    data-testid="quick-org-verify-gst-btn"
                    onClick={onVerifyGst}
                    disabled={verifyingGst || loadingCaptcha || !captchaInput.trim()}
                  >
                    {verifyingGst ? 'Verifying...' : 'Verify GST'}
                  </Button>
                </div>
              )}

              {gstError && (
                <div data-testid="quick-org-gst-error" style={{ fontSize: '0.75rem', color: '#dc2626', fontWeight: 500 }}>
                  {gstError}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {fieldConfig.showAddress && (
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
            Address {fieldConfig.requireAddress && <span style={{ color: '#ef4444' }}>*</span>}
          </label>
          <Input
            data-testid="quick-org-address"
            value={address}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAddress(e.target.value)}
            placeholder="Street, city, state"
          />
        </div>
      )}

      {(fieldConfig.showPhone || fieldConfig.showEmail) && (
        <div style={{ display: 'grid', gridTemplateColumns: fieldConfig.showPhone && fieldConfig.showEmail ? '1fr 1fr' : '1fr', gap: '10px' }}>
          {fieldConfig.showPhone && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                Phone Number {fieldConfig.requirePhone && <span style={{ color: '#ef4444' }}>*</span>}
              </label>
              <Input
                data-testid="quick-org-phone"
                type="tel"
                value={phone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
              />
            </div>
          )}

          {fieldConfig.showEmail && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                Email ID {fieldConfig.requireEmail && <span style={{ color: '#ef4444' }}>*</span>}
              </label>
              <Input
                data-testid="quick-org-email"
                type="email"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                placeholder="billing@company.com"
              />
            </div>
          )}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          paddingTop: '10px',
          borderTop: '1px solid #e2e8f0',
          marginTop: '4px',
        }}
      >
        <button
          type="button"
          data-testid="quick-org-full-form-link"
          onClick={onOpenFullForm}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            background: 'none',
            border: 'none',
            padding: 0,
            color: '#2563eb',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <span>Full Form</span>
          <ExternalLink size={12} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving} data-testid="quick-org-cancel">
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving} data-testid="quick-org-save">
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>
    </form>
  );
};
