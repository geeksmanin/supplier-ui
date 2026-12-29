import React, { useState } from 'react';
import { Button, Column, ConfirmModal, DataTable, Input } from '@geeksman/core-ui';
import { Database, Power, Settings, Sprout } from 'lucide-react';
import type { TenantRecord } from '../../types/tenant';

export interface TenantsListDesktopProps {
  filteredTenants: TenantRecord[];
  loading: boolean;
  actionLoading: boolean;
  error: string;
  searchVal: string;
  setSearchVal: (val: string) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  highlightedId: string | null;
  statusTarget: TenantRecord | null;
  setStatusTarget: (tenant: TenantRecord | null) => void;
  resetTarget: TenantRecord | null;
  setResetTarget: (tenant: TenantRecord | null) => void;
  resetPassword: string;
  setResetPassword: (val: string) => void;
  seedTarget: TenantRecord | null;
  setSeedTarget: (tenant: TenantRecord | null) => void;
  onRefresh: () => void;
  onOnboard: () => void;
  onOpenSettings: (tenant: TenantRecord) => void;
  onConfirmToggleStatus: () => void;
  onConfirmReset: () => void;
  onConfirmSeedDemo: () => void;
}

interface ResetTenantModalProps {
  tenant: TenantRecord;
  password: string;
  setPassword: (val: string) => void;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const ResetTenantModal: React.FC<ResetTenantModalProps> = ({
  tenant,
  password,
  setPassword,
  loading,
  onConfirm,
  onCancel,
}) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.35)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100001,
      padding: '1rem',
    }}
    onClick={onCancel}
  >
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '440px',
        padding: '1.5rem',
        border: '1px solid #e2e8f0',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
        Reset Database — {tenant.name}
      </h3>
      <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: '#475569', lineHeight: 1.5 }}>
        This will permanently delete and re-initialize the database for tenant{' '}
        <strong>{tenant.code}</strong>. Enter the new administrator password below:
      </p>
      <Input
        label="New Admin Password"
        type="password"
        placeholder="Enter new admin password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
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

export const TenantsListDesktop: React.FC<TenantsListDesktopProps> = ({
  filteredTenants,
  loading,
  actionLoading,
  error,
  searchVal,
  setSearchVal,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  highlightedId,
  statusTarget,
  setStatusTarget,
  resetTarget,
  setResetTarget,
  resetPassword,
  setResetPassword,
  seedTarget,
  setSeedTarget,
  onRefresh,
  onOnboard,
  onOpenSettings,
  onConfirmToggleStatus,
  onConfirmReset,
  onConfirmSeedDemo,
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const startIdx = (currentPage - 1) * pageSize;

  const columns: Column<TenantRecord>[] = [
    {
      key: 'index',
      label: '#',
      width: '56px',
      render: (_, __, idx) => startIdx + idx + 1,
    },
    {
      key: 'code',
      label: 'Code',
      sortable: true,
      render: (val, tenant) => (
        <span
          className="erp-link"
          style={{ fontFamily: 'monospace', fontWeight: 700, cursor: 'pointer', color: '#2563eb' }}
          onClick={(e) => {
            e.stopPropagation();
            onOpenSettings(tenant);
          }}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'Tenant Name',
      sortable: true,
      render: (val, tenant) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 600, color: '#0f172a' }}>{val}</span>
          {tenant.is_platform && (
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                backgroundColor: '#ede9fe',
                color: '#5b21b6',
                padding: '2px 7px',
                borderRadius: '9999px',
              }}
            >
              PLATFORM
            </span>
          )}
        </div>
      ),
    },
    { key: 'email', label: 'Admin Email', textTransformNone: true },
    { key: 'phone', label: 'Phone' },
    { key: 'workspace', label: 'Workspace' },
    {
      key: 'service',
      label: 'Service Suite',
      render: (val) => (
        <span className="badge badge-info">{(val || 'ERP').toUpperCase()}</span>
      ),
    },
    {
      key: 'active',
      label: 'Status',
      render: (val) => {
        const isActive = val !== false;
        return (
          <span className={`badge ${isActive ? 'badge-success' : 'badge-danger'}`}>
            {isActive ? 'Active' : 'Suspended'}
          </span>
        );
      },
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'center',
      width: '120px',
      render: (_, tenant, idx) => {
        const isFirstRow = idx === 0;
        const isMenuOpen = openMenuId === tenant.id;
        return (
          <div
            style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              title="Tenant Settings"
              onClick={() => onOpenSettings(tenant)}
              style={{
                background: 'none',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                padding: '0.3rem 0.45rem',
                cursor: 'pointer',
                color: '#334155',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <Settings size={14} />
            </button>
            <button
              type="button"
              className="kebab-btn"
              aria-label={`More actions for ${tenant.name}`}
              onClick={() => setOpenMenuId(isMenuOpen ? null : tenant.id)}
            >
              ⋮
            </button>
            {isMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: '0',
                  top: isFirstRow ? '32px' : 'auto',
                  bottom: isFirstRow ? 'auto' : '32px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.12)',
                  zIndex: 50,
                  width: '175px',
                  textAlign: 'left',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '0.55rem 0.9rem',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#1e293b',
                  }}
                  onClick={() => {
                    setOpenMenuId(null);
                    onOpenSettings(tenant);
                  }}
                >
                  <Settings size={14} /> Tenant Settings
                </div>
                {!tenant.is_platform && (
                  <div
                    style={{
                      padding: '0.55rem 0.9rem',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      borderTop: '1px solid #f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: tenant.active ? '#b91c1c' : '#15803d',
                    }}
                    onClick={() => {
                      setOpenMenuId(null);
                      setStatusTarget(tenant);
                    }}
                  >
                    <Power size={14} /> {tenant.active ? 'Suspend Tenant' : 'Activate Tenant'}
                  </div>
                )}
                <div
                  style={{
                    padding: '0.55rem 0.9rem',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    borderTop: '1px solid #f1f5f9',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#0369a1',
                  }}
                  onClick={() => {
                    setOpenMenuId(null);
                    setSeedTarget(tenant);
                  }}
                >
                  <Sprout size={14} /> Seed Demo Data
                </div>
                {!tenant.is_platform && (
                  <div
                    style={{
                      padding: '0.55rem 0.9rem',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      borderTop: '1px solid #f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: '#dc2626',
                    }}
                    onClick={() => {
                      setOpenMenuId(null);
                      setResetPassword('1234');
                      setResetTarget(tenant);
                    }}
                  >
                    <Database size={14} /> Reset Database
                  </div>
                )}
              </div>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div style={{ width: '100%' }} onClick={() => openMenuId && setOpenMenuId(null)}>
      {error && (
        <div
          style={{
            padding: '0.85rem 1rem',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            color: '#b91c1c',
            fontSize: '0.85rem',
            marginBottom: '1rem',
            fontWeight: 500,
          }}
        >
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        data={filteredTenants}
        loading={loading}
        searchVal={searchVal}
        setSearchVal={setSearchVal}
        searchPlaceholder="Search tenants by code, name, email, workspace..."
        searchShortcutLabel="⌘K"
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={filteredTenants.length}
        onExportAll={() => filteredTenants}
        onRefresh={onRefresh}
        onRowClick={(tenant) => onOpenSettings(tenant)}
        selectedRowId={highlightedId}
        actionButton={
          <Button type="button" onClick={onOnboard}>
            + Onboard Tenant
          </Button>
        }
      />

      {statusTarget && (
        <ConfirmModal
          key={`status-${statusTarget.id}`}
          isOpen={true}
          title={statusTarget.active ? 'Suspend Tenant' : 'Activate Tenant'}
          message={
            statusTarget.active
              ? `Suspend "${statusTarget.name}" (${statusTarget.code})? Users in this workspace will lose access until reactivated.`
              : `Activate "${statusTarget.name}" (${statusTarget.code})?`
          }
          confirmText={statusTarget.active ? 'Suspend' : 'Activate'}
          cancelText="Cancel"
          variant={statusTarget.active ? 'danger' : 'primary'}
          onConfirm={onConfirmToggleStatus}
          onCancel={() => setStatusTarget(null)}
        />
      )}

      {seedTarget && (
        <ConfirmModal
          key={`seed-${seedTarget.id}`}
          isOpen={true}
          title="Seed Demo Data"
          message={`Seed demo records into tenant "${seedTarget.name}" (${seedTarget.code})?`}
          confirmText="Seed Demo"
          cancelText="Cancel"
          variant="primary"
          onConfirm={onConfirmSeedDemo}
          onCancel={() => setSeedTarget(null)}
        />
      )}

      {resetTarget && (
        <ResetTenantModal
          key={`reset-${resetTarget.id}`}
          tenant={resetTarget}
          password={resetPassword}
          setPassword={setResetPassword}
          loading={actionLoading}
          onConfirm={onConfirmReset}
          onCancel={() => setResetTarget(null)}
        />
      )}
    </div>
  );
};
