import React from 'react';
import { Button, ConfirmModal, Input, Select } from '@geeksman/core-ui';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import type { TenantSettingsViewProps } from './TenantSettings.types';
import './Tenants.css';

export const TenantSettingsMobile: React.FC<TenantSettingsViewProps> = ({
  tenants,
  selectedTenantId,
  tenant,
  formData,
  domains,
  listLoading,
  loading,
  saving,
  domainsLoading,
  error,
  newDomain,
  setNewDomain,
  newDomainAppType,
  setNewDomainAppType,
  deleteDomainTarget,
  setDeleteDomainTarget,
  onSelectTenant,
  onFieldChange,
  onSaveSettings,
  onAddDomain,
  onConfirmDeleteDomain,
  onBackToList,
}) => {
  const tenantOptions = tenants.map((t) => ({
    value: t.id,
    label: `${t.name} (${t.code})`,
  }));

  return (
    <div className="tn-shell-mobile">
      <div className="tn-toolbar-actions">
        <Button type="button" variant="secondary" onClick={onBackToList}>
          <ArrowLeft size={16} />
        </Button>
        <div className="tn-toolbar-select">
          <Select
            value={selectedTenantId}
            onChange={(val) => onSelectTenant(String(val))}
            options={tenantOptions}
            placeholder={listLoading ? 'Loading...' : 'Select tenant...'}
            disabled={listLoading || tenantOptions.length === 0}
          />
        </div>
      </div>

      {error && <div className="tn-error-box">{error}</div>}

      {loading ? (
        <div className="tn-card-mobile">
          <div className="tn-skeleton-bar-lg" />
          <div className="tn-skeleton-bar-md" />
          <div className="tn-skeleton-bar-md" />
        </div>
      ) : !tenant ? (
        <div className="tn-card-mobile">Select a tenant to edit settings.</div>
      ) : (
        <>
          <form onSubmit={onSaveSettings} className="tn-card-mobile">
            <div className="tn-card-header">
              <strong>{tenant.code.toUpperCase()}</strong>
              <span className={`badge ${formData.active ? 'badge-success' : 'badge-danger'}`}>
                {formData.active ? 'Active' : 'Suspended'}
              </span>
            </div>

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
              label="Admin Email"
              type="email"
              value={formData.email}
              onChange={(e) => onFieldChange('email', e.target.value)}
              required
            />
            <Input
              label="App Name"
              type="text"
              value={formData.app_name}
              onChange={(e) => onFieldChange('app_name', e.target.value)}
            />
            <Input
              label="Staff App Name"
              type="text"
              value={formData.staff_app_name}
              onChange={(e) => onFieldChange('staff_app_name', e.target.value)}
            />
            <Input
              label="Customer App Name"
              type="text"
              value={formData.customer_app_name}
              onChange={(e) => onFieldChange('customer_app_name', e.target.value)}
            />
            {!tenant.is_platform && (
              <label className="tn-checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => onFieldChange('active', e.target.checked)}
                />
                Tenant Active
              </label>
            )}
            <Button type="submit" isLoading={saving} className="tn-btn-inline">
              <Save size={14} /> Save Settings
            </Button>
          </form>

          <div className="tn-card-mobile">
            <strong>Custom Domains</strong>
            <form onSubmit={onAddDomain} className="tn-card-mobile" style={{ padding: 0, border: 'none' }}>
              <Input
                label="Domain Hostname"
                type="text"
                placeholder="app.mycompany.com"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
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
              />
              <Button type="submit" isLoading={domainsLoading}>
                + Add Domain
              </Button>
            </form>

            {domains.map((d) => (
              <div key={d.id} className="tn-subcard tn-logo-row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <div><strong>{d.domain}</strong></div>
                  <div className="tn-card-sub">{d.app_type}</div>
                </div>
                <Button type="button" variant="danger" onClick={() => setDeleteDomainTarget(d)}>
                  <Trash2 size={15} />
                </Button>
              </div>
            ))}
          </div>
        </>
      )}

      {deleteDomainTarget && (
        <ConfirmModal
          key={`del-domain-m-${deleteDomainTarget.id}`}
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
    </div>
  );
};
