import React from 'react';
import { Button, DraftBanner, Input, Select } from '@geeksman/core-ui';
import { ArrowLeft } from 'lucide-react';
import type { TenantSetupViewProps } from './TenantSetup.types';
import '../Tenants/Tenants.css';

export const TenantSetupMobile: React.FC<TenantSetupViewProps> = ({
  formData,
  setField,
  loading,
  error,
  hasDraft,
  draftTime,
  onRestoreDraft,
  onDismissDraft,
  onCancel,
  onSubmit,
}) => {
  return (
    <div className="tn-shell-mobile">
      <div className="tn-toolbar-left">
        <Button type="button" variant="secondary" onClick={onCancel}>
          <ArrowLeft size={16} />
        </Button>
        <div>
          <h2 className="tn-card-title">Onboard Tenant</h2>
          <p className="tn-card-sub">Create isolated tenant workspace</p>
        </div>
      </div>

      {hasDraft && (
        <DraftBanner draftTime={draftTime} onRestore={onRestoreDraft} onDismiss={onDismissDraft} />
      )}

      {error && <div className="tn-error-box">{error}</div>}

      <form onSubmit={onSubmit} className="tn-card-mobile">
        <Input
          label="Tenant Code"
          type="text"
          placeholder="e.g. apple-corp"
          value={formData.code}
          onChange={(e) => setField('code', e.target.value)}
          required
        />
        <Input
          label="Tenant Name"
          type="text"
          placeholder="e.g. Apple Corporation"
          value={formData.name}
          onChange={(e) => setField('name', e.target.value)}
          required
        />
        <Input
          label="Contact Phone"
          type="tel"
          placeholder="e.g. +919876543210"
          value={formData.phone}
          onChange={(e) => setField('phone', e.target.value)}
          required
        />
        <Input
          label="Admin Email"
          type="email"
          placeholder="e.g. admin@apple.com"
          value={formData.email}
          onChange={(e) => setField('email', e.target.value)}
          required
        />
        <Input
          label="Workspace Code"
          type="text"
          placeholder="e.g. main-ws"
          value={formData.workspace}
          onChange={(e) => setField('workspace', e.target.value)}
          required
        />
        <Input
          label="Admin Password"
          type="password"
          placeholder="Enter admin password"
          value={formData.admin_password}
          onChange={(e) => setField('admin_password', e.target.value)}
          required
        />

        <div>
          <label className="tn-label">Assigned Service</label>
          <Select
            value={formData.service}
            onChange={(val) => setField('service', String(val))}
            options={[
              { value: 'erp', label: 'ERP Service' },
              { value: 'crm', label: 'CRM Service' },
              { value: 'tms', label: 'TMS Service' },
            ]}
            placeholder="Select service..."
          />
        </div>

        <label className="tn-checkbox-label">
          <input
            type="checkbox"
            checked={formData.seed_demo_data}
            onChange={(e) => setField('seed_demo_data', e.target.checked)}
          />
          Seed initial demo data
        </label>

        <div className="tn-toolbar-actions">
          <Button type="button" variant="secondary" onClick={onCancel} style={{ flex: 1 }}>
            Cancel
          </Button>
          <Button type="submit" isLoading={loading} style={{ flex: 1 }}>
            Onboard Tenant
          </Button>
        </div>
      </form>
    </div>
  );
};
