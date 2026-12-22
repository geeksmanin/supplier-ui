import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { QuickOrganisationFieldsProps } from './QuickOrganisationModal.types';

export const QuickOrganisationFields: React.FC<QuickOrganisationFieldsProps> = ({
  fieldConfig,
  roleLabel,
  name,
  setName,
  gstin,
  setGstin,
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
}) => {
  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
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
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
            GSTIN {fieldConfig.requireGstin && <span style={{ color: '#ef4444' }}>*</span>}
          </label>
          <Input
            data-testid="quick-org-gstin"
            value={gstin}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGstin(e.target.value.toUpperCase())}
            placeholder="e.g. 27ABCDE1234F1Z5"
            maxLength={15}
          />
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
