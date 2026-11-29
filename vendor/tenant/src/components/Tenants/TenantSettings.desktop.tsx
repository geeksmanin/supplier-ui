import React from 'react';
import { Button, ConfirmModal, Input, Select, getBaseUrl } from '@geeksman/core-ui';
import { ArrowLeft, Database, Globe, RefreshCw, Save, Sprout, Trash2 } from 'lucide-react';
import type { TenantRecord } from '../../types/tenant';
import type { TenantSettingsViewProps } from './TenantSettings.types';
import './Tenants.css';

const getPreviewUrl = (url: string): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const base = getBaseUrl().replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
  return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
};

interface ResetTenantSettingsModalProps {
  tenant: TenantRecord;
  password: string;
  setPassword: (val: string) => void;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const ResetTenantSettingsModal: React.FC<ResetTenantSettingsModalProps> = ({
  tenant,
  password,
  setPassword,
  loading,
  onConfirm,
  onCancel,
}) => (
  <div className="tn-modal-backdrop" onClick={onCancel}>
    <div className="tn-modal-card" onClick={(e) => e.stopPropagation()}>
      <h3 className="tn-card-title">Reset Database — {tenant.name}</h3>
      <p className="tn-card-sub">
        All tenant data for <strong>{tenant.code}</strong> will be wiped and re-initialized.
      </p>
      <Input
        label="New Admin Password"
        type="password"
        placeholder="Enter new admin password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div className="tn-flex-end">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="button" variant="danger" onClick={onConfirm} isLoading={loading}>
          Reset Database
        </Button>
      </div>
    </div>
  </div>
);

export const TenantSettingsDesktop: React.FC<TenantSettingsViewProps> = ({
  tenants,
  selectedTenantId,
  tenant,
  formData,
  domains,
  listLoading,
  loading,
  saving,
  domainsLoading,
  uploadingTarget,
  error,
  newDomain,
  setNewDomain,
  newDomainAppType,
  setNewDomainAppType,
  newDomainIsPrimary,
  setNewDomainIsPrimary,
  deleteDomainTarget,
  setDeleteDomainTarget,
  resetModalOpen,
  setResetModalOpen,
  resetPassword,
  setResetPassword,
  seedModalOpen,
  setSeedModalOpen,
  adminActionLoading,
  onSelectTenant,
  onRefresh,
  onFieldChange,
  onSaveSettings,
  onUploadLogo,
  onAddDomain,
  onConfirmDeleteDomain,
  onConfirmResetDatabase,
  onConfirmSeedDemo,
  onBackToList,
}) => {
  const tenantOptions = tenants.map((t) => ({
    value: t.id,
    label: `${t.name} (${t.code})${t.is_platform ? ' — Platform' : ''}`,
  }));

  return (
    <div className="tn-shell">
      <div className="tn-card tn-toolbar-card">
        <div className="tn-toolbar-left">
          <Button type="button" variant="secondary" onClick={onBackToList} className="tn-btn-inline">
            <ArrowLeft size={15} /> Tenants List
          </Button>
          <div className="tn-toolbar-select">
            <Select
              value={selectedTenantId}
              onChange={(val) => onSelectTenant(String(val))}
              options={tenantOptions}
              placeholder="Select tenant to configure..."
              disabled={listLoading || tenantOptions.length === 0}
            />
          </div>
        </div>

        <div className="tn-toolbar-actions">
          <Button type="button" variant="secondary" onClick={onRefresh} disabled={loading} className="tn-btn-inline">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </Button>
          {tenant && (
            <Button type="button" onClick={() => onSaveSettings()} isLoading={saving} className="tn-btn-inline">
              <Save size={14} /> Save Settings
            </Button>
          )}
        </div>
      </div>

      {error && <div className="tn-error-box">{error}</div>}

      {loading ? (
        <div className="tn-shell">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="tn-card">
              <div className="tn-skeleton-bar-lg" />
              <div className="tn-skeleton-bar-md" />
            </div>
          ))}
        </div>
      ) : !tenant ? (
        <div className="tn-card">
          Select a tenant from the selector above to view and manage its settings.
        </div>
      ) : (
        <form onSubmit={onSaveSettings} className="tn-shell" style={{ padding: 0 }}>
          <div className="tn-card">
            <div className="tn-card-header">
              <div>
                <h3 className="tn-card-title">Identity &amp; Workspace Status</h3>
                <p className="tn-card-sub">
                  Core tenant identifiers, contact details, and workspace activation state.
                </p>
              </div>
              <div className="tn-toolbar-actions">
                {tenant.is_platform && <span className="tn-platform-pill">PLATFORM TENANT</span>}
                <span className={`badge ${formData.active ? 'badge-success' : 'badge-danger'}`}>
                  {formData.active ? 'Active' : 'Suspended'}
                </span>
              </div>
            </div>

            <div className="tn-grid">
              <Input label="Tenant Code" type="text" value={tenant.code} disabled />
              <Input label="Workspace Code" type="text" value={tenant.workspace} disabled />
              <Input label="Service Suite" type="text" value={(tenant.service || 'erp').toUpperCase()} disabled />
            </div>

            <div className="tn-grid">
              <Input
                label="Display Name"
                type="text"
                value={formData.name}
                onChange={(e) => onFieldChange('name', e.target.value)}
                required
              />
              <Input
                label="Contact Phone"
                type="text"
                value={formData.phone}
                onChange={(e) => onFieldChange('phone', e.target.value)}
                required
              />
              <Input
                label="Admin / Contact Email"
                type="email"
                value={formData.email}
                onChange={(e) => onFieldChange('email', e.target.value)}
                required
              />
            </div>

            {!tenant.is_platform && (
              <label className="tn-checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => onFieldChange('active', e.target.checked)}
                />
                Tenant Active (uncheck to suspend workspace access)
              </label>
            )}
          </div>

          <div className="tn-card">
            <div className="tn-card-header">
              <div>
                <h3 className="tn-card-title">White-Labeling &amp; Portal Branding</h3>
                <p className="tn-card-sub">
                  Configure app titles, logos, and favicon used across ERP, Staff, and Customer portals.
                </p>
              </div>
            </div>

            <div className="tn-grid">
              <Input
                label="Main App Name"
                type="text"
                placeholder="Geeksman OS"
                value={formData.app_name}
                onChange={(e) => onFieldChange('app_name', e.target.value)}
              />
              <Input
                label="Favicon URL"
                type="text"
                placeholder="/favicon.png"
                value={formData.favicon_url}
                onChange={(e) => onFieldChange('favicon_url', e.target.value)}
              />
              <Input
                label="Main Logo URL"
                type="text"
                placeholder="/logo.png"
                value={formData.logo_url}
                onChange={(e) => onFieldChange('logo_url', e.target.value)}
              />
            </div>

            <div className="tn-branding-grid">
              <div className="tn-subcard">
                <Input
                  label="Staff App Name"
                  type="text"
                  placeholder="Geeksman Staff ERP"
                  value={formData.staff_app_name}
                  onChange={(e) => onFieldChange('staff_app_name', e.target.value)}
                />
                <label className="tn-label">Staff App Logo</label>
                <div className="tn-logo-row">
                  {formData.staff_logo_url && (
                    <img src={getPreviewUrl(formData.staff_logo_url)} alt="Staff Logo" className="tn-logo-preview" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingTarget === 'staff'}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadLogo(f, 'staff');
                    }}
                  />
                </div>
              </div>

              <div className="tn-subcard">
                <Input
                  label="Customer App Name"
                  type="text"
                  placeholder="Geeksman Customer Portal"
                  value={formData.customer_app_name}
                  onChange={(e) => onFieldChange('customer_app_name', e.target.value)}
                />
                <label className="tn-label">Customer App Logo</label>
                <div className="tn-logo-row">
                  {formData.customer_logo_url && (
                    <img src={getPreviewUrl(formData.customer_logo_url)} alt="Customer Logo" className="tn-logo-preview" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingTarget === 'customer'}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadLogo(f, 'customer');
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="tn-flex-end">
              <Button type="submit" isLoading={saving} className="tn-btn-inline">
                <Save size={14} /> Save Parameters
              </Button>
            </div>
          </div>
        </form>
      )}

      {!loading && tenant && (
        <div className="tn-card">
          <div className="tn-card-header">
            <div className="tn-btn-inline">
              <Globe size={18} />
              <div>
                <h3 className="tn-card-title">Custom Domains — {tenant.name}</h3>
                <p className="tn-card-sub">
                  Route custom hostnames to workspace <code>{tenant.code}</code>.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={onAddDomain} className="tn-domain-form">
            <input
              type="text"
              placeholder="e.g. app.mycompany.com"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              className="tn-domain-input"
              required
            />
            <Select
              value={newDomainAppType}
              onChange={(val) => setNewDomainAppType(String(val))}
              options={[
                { value: 'ALL', label: 'All Apps' },
                { value: 'STAFF', label: 'Staff Only' },
                { value: 'CUSTOMER', label: 'Customer Only' },
              ]}
              placeholder="App scope..."
            />
            <Button type="submit" isLoading={domainsLoading}>
              + Add Domain
            </Button>
            <label className="tn-checkbox-label" style={{ gridColumn: '1 / -1' }}>
              <input
                type="checkbox"
                checked={newDomainIsPrimary}
                onChange={(e) => setNewDomainIsPrimary(e.target.checked)}
              />
              Set as primary domain for this tenant
            </label>
          </form>

          {domainsLoading && domains.length === 0 ? (
            <div className="tn-shell" style={{ padding: 0 }}>
              <div className="tn-skeleton-bar-lg" />
              <div className="tn-skeleton-bar-md" />
            </div>
          ) : domains.length === 0 ? (
            <p className="tn-card-sub">No custom domains configured for this tenant.</p>
          ) : (
            <table className="tn-domain-table">
              <thead>
                <tr>
                  <th>Domain</th>
                  <th>App Scope</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {domains.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <strong>{d.domain}</strong>
                      {d.is_primary && <span className="tn-primary-tag">Primary</span>}
                    </td>
                    <td>{d.app_type}</td>
                    <td style={{ textAlign: 'right' }}>
                      <Button type="button" variant="danger" onClick={() => setDeleteDomainTarget(d)}>
                        <Trash2 size={14} /> Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {!loading && tenant && (
        <div className="tn-card tn-danger-card">
          <h3 className="tn-danger-title">Platform Tenant Operations</h3>
          <p className="tn-danger-sub">Seed sample workspace data or reset the tenant database.</p>
          <div className="tn-toolbar-actions">
            <Button type="button" variant="secondary" onClick={() => setSeedModalOpen(true)} className="tn-btn-inline">
              <Sprout size={14} /> Seed Demo Data
            </Button>
            {!tenant.is_platform && (
              <Button
                type="button"
                variant="danger"
                onClick={() => {
                  setResetPassword('1234');
                  setResetModalOpen(true);
                }}
                className="tn-btn-inline"
              >
                <Database size={14} /> Reset Tenant Database
              </Button>
            )}
          </div>
        </div>
      )}

      {deleteDomainTarget && (
        <ConfirmModal
          key={`del-domain-${deleteDomainTarget.id}`}
          isOpen={true}
          title="Delete Custom Domain"
          message={`Remove custom domain "${deleteDomainTarget.domain}"?`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="danger"
          onConfirm={onConfirmDeleteDomain}
          onCancel={() => setDeleteDomainTarget(null)}
        />
      )}

      {seedModalOpen && tenant && (
        <ConfirmModal
          key={`seed-settings-${tenant.id}`}
          isOpen={true}
          title="Seed Demo Data"
          message={`Seed demo records into "${tenant.name}" (${tenant.code})?`}
          confirmText="Seed Demo"
          cancelText="Cancel"
          variant="primary"
          onConfirm={onConfirmSeedDemo}
          onCancel={() => setSeedModalOpen(false)}
        />
      )}

      {resetModalOpen && tenant && (
        <ResetTenantSettingsModal
          key={`reset-settings-${tenant.id}`}
          tenant={tenant}
          password={resetPassword}
          setPassword={setResetPassword}
          loading={adminActionLoading}
          onConfirm={onConfirmResetDatabase}
          onCancel={() => setResetModalOpen(false)}
        />
      )}
    </div>
  );
};
