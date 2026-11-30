import React from 'react';
import { Button, DraftBanner, Input, Select } from '@geeksman/core-ui';
import { ArrowLeft } from 'lucide-react';
import type { TenantSetupViewProps } from './TenantSetup.types';
import '../Tenants/Tenants.css';

export const TenantSetupDesktop: React.FC<TenantSetupViewProps> = ({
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
    <div className="tn-shell">
      <div className="tn-toolbar-left">
        <Button type="button" variant="secondary" onClick={onCancel} className="tn-btn-inline">
          <ArrowLeft size={15} /> Back to Tenants
        </Button>
        <div>
          <h2 className="tn-card-title">Onboard New Tenant</h2>
          <p className="tn-card-sub">
            Create an isolated tenant workspace, database, and administrator account.
          </p>
        </div>
      </div>

      {hasDraft && (
        <DraftBanner draftTime={draftTime} onRestore={onRestoreDraft} onDismiss={onDismissDraft} />
      )}

      {error && <div className="tn-error-box">{error}</div>}

      <form onSubmit={onSubmit} className="tn-shell" style={{ padding: 0 }}>
        <div className="tn-card">
          <h3 className="tn-card-title">Workspace &amp; Organization Identity</h3>
          <div className="tn-grid">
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
              label="Workspace Code"
              type="text"
              placeholder="e.g. main-ws"
              value={formData.workspace}
              onChange={(e) => setField('workspace', e.target.value)}
              required
            />
            <div>
              <label className="tn-label">Assigned Service</label>
              <Select
                value={formData.service}
                onChange={(val) => setField('service', String(val))}
                options={[
                  { value: 'erp', label: 'ERP Service (Enterprise planning)' },
                  { value: 'crm', label: 'CRM Service (Customer Relations)' },
                  { value: 'tms', label: 'TMS Service (Tenant management)' },
                ]}
                placeholder="Select service..."
              />
            </div>
          </div>
        </div>

        <div className="tn-card">
          <h3 className="tn-card-title">Administrator Credentials &amp; Initialization</h3>
          <div className="tn-grid">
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
              label="Admin Password"
              type="password"
              placeholder="Enter admin password"
              value={formData.admin_password}
              onChange={(e) => setField('admin_password', e.target.value)}
              required
            />
          </div>

          <label className="tn-checkbox-label">
            <input
              type="checkbox"
              checked={formData.seed_demo_data}
              onChange={(e) => setField('seed_demo_data', e.target.checked)}
            />
            Seed initial demo data for this workspace
          </label>

          <div className="tn-flex-end">
            <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" isLoading={loading}>
              Initialize Workspace
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
