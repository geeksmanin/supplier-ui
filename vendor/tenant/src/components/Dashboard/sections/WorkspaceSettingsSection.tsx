import React from 'react';
import { Button, getBaseUrl } from '@geeksman/core-ui';
import type { TenantInfo } from '../Dashboard';
import type { WorkspaceFormValues } from '../Dashboard.types';
import '../Dashboard.css';

interface WorkspaceSettingsSectionProps {
  tenantInfo: TenantInfo;
  workspaceForm: WorkspaceFormValues;
  setWorkspaceField: <K extends keyof WorkspaceFormValues>(key: K, value: WorkspaceFormValues[K]) => void;
  staffLogoUploading: boolean;
  customerLogoUploading: boolean;
  loading: boolean;
  onUploadLogo: (file: File, target: 'staff' | 'customer') => void;
  onUpdateTenant: () => void;
}

const getAbsoluteLogoUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const backendHost = getBaseUrl().replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
  return `${backendHost}${url.startsWith('/') ? '' : '/'}${url}`;
};

export const WorkspaceSettingsSection: React.FC<WorkspaceSettingsSectionProps> = ({
  tenantInfo,
  workspaceForm,
  setWorkspaceField,
  staffLogoUploading,
  customerLogoUploading,
  loading,
  onUploadLogo,
  onUpdateTenant,
}) => (
  <div className="dash-shell">
    <div className="dash-header-row">
      <div>
        <h1 className="dash-h1">Workspace Settings</h1>
        <p className="dash-subtext">Update your display settings and business profile details.</p>
      </div>
    </div>

    <form
      onSubmit={(e) => {
        e.preventDefault();
        onUpdateTenant();
      }}
    >
      <div className="dash-grid-2">
        <div className="dash-field">
          <label className="dash-field-label">Tenant Code (read-only)</label>
          <input type="text" value={tenantInfo.code} className="dash-input dash-input-disabled" disabled />
        </div>
        <div className="dash-field">
          <label className="dash-field-label">Workspace Code (read-only)</label>
          <input type="text" value={tenantInfo.workspace} className="dash-input dash-input-disabled" disabled />
        </div>
      </div>

      <div className="dash-grid-3">
        <div className="dash-field">
          <label className="dash-field-label">Display Name</label>
          <input
            type="text"
            value={workspaceForm.name}
            onChange={(e) => setWorkspaceField('name', e.target.value)}
            className="dash-input"
            required
          />
        </div>
        <div className="dash-field">
          <label className="dash-field-label">Contact Phone</label>
          <input
            type="text"
            value={workspaceForm.phone}
            onChange={(e) => setWorkspaceField('phone', e.target.value)}
            className="dash-input"
            required
          />
        </div>
        <div className="dash-field">
          <label className="dash-field-label">Contact Email</label>
          <input
            type="email"
            value={workspaceForm.email}
            onChange={(e) => setWorkspaceField('email', e.target.value)}
            className="dash-input"
            required
          />
        </div>
      </div>

      <div className="dash-grid-2">
        <div className="dash-subcard">
          <strong>Staff Application</strong>
          <div className="dash-field">
            <label className="dash-field-label">Staff App Name</label>
            <input
              type="text"
              value={workspaceForm.staff_app_name}
              onChange={(e) => setWorkspaceField('staff_app_name', e.target.value)}
              placeholder="Geeksman Staff ERP"
              className="dash-input"
            />
          </div>
          <div className="dash-field">
            <label className="dash-field-label">Staff App Logo</label>
            {workspaceForm.staff_logo_url && (
              <img src={getAbsoluteLogoUrl(workspaceForm.staff_logo_url)} alt="Staff Logo" className="dash-logo-preview" />
            )}
            <input
              type="file"
              accept="image/*"
              disabled={staffLogoUploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadLogo(file, 'staff');
              }}
            />
          </div>
        </div>

        <div className="dash-subcard">
          <strong>Customer Application</strong>
          <div className="dash-field">
            <label className="dash-field-label">Customer App Name</label>
            <input
              type="text"
              value={workspaceForm.customer_app_name}
              onChange={(e) => setWorkspaceField('customer_app_name', e.target.value)}
              placeholder="Geeksman Customer Portal"
              className="dash-input"
            />
          </div>
          <div className="dash-field">
            <label className="dash-field-label">Customer App Logo</label>
            {workspaceForm.customer_logo_url && (
              <img src={getAbsoluteLogoUrl(workspaceForm.customer_logo_url)} alt="Customer Logo" className="dash-logo-preview" />
            )}
            <input
              type="file"
              accept="image/*"
              disabled={customerLogoUploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadLogo(file, 'customer');
              }}
            />
          </div>
        </div>
      </div>

      <div className="dash-field" style={{ marginBottom: '1.5rem' }}>
        <label className="dash-field-label">Favicon URL (shared)</label>
        <input
          type="text"
          value={workspaceForm.favicon_url}
          onChange={(e) => setWorkspaceField('favicon_url', e.target.value)}
          placeholder="/favicon.png"
          className="dash-input"
        />
      </div>

      <Button type="submit" isLoading={loading}>
        Save Parameters
      </Button>
    </form>
  </div>
);
