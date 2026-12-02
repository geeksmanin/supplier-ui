import React, { useState } from 'react';
import { Button, ConfirmModal, Input, MobileSearchBar } from '@geeksman/core-ui';
import { RefreshCw, Settings, Power, Database } from 'lucide-react';
import type { TenantRecord } from '../../types/tenant';

export interface TenantsListMobileProps {
  filteredTenants: TenantRecord[];
  loading: boolean;
  actionLoading: boolean;
  error: string;
  searchVal: string;
  setSearchVal: (val: string) => void;
  statusTarget: TenantRecord | null;
  setStatusTarget: (tenant: TenantRecord | null) => void;
  resetTarget: TenantRecord | null;
  setResetTarget: (tenant: TenantRecord | null) => void;
  resetPassword: string;
  setResetPassword: (val: string) => void;
  onRefresh: () => void;
  onOnboard: () => void;
  onOpenSettings: (tenant: TenantRecord) => void;
  onConfirmToggleStatus: () => void;
  onConfirmReset: () => void;
}

interface ResetTenantSheetProps {
  tenant: TenantRecord;
  password: string;
  setPassword: (val: string) => void;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const ResetTenantSheet: React.FC<ResetTenantSheetProps> = ({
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
      backgroundColor: 'rgba(15, 23, 42, 0.4)',
      zIndex: 100001,
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
    }}
    onClick={onCancel}
  >
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px 16px 0 0',
        width: '100%',
        padding: '1.25rem',
        boxSizing: 'border-box',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <h3 style={{ margin: '0 0 0.4rem 0', fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
        Reset Database — {tenant.name}
      </h3>
      <p style={{ margin: '0 0 0.85rem 0', fontSize: '0.82rem', color: '#475569' }}>
        Enter new admin password for <strong>{tenant.code}</strong>:
      </p>
      <Input
        label="New Admin Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
        <Button type="button" variant="secondary" onClick={onCancel} style={{ flex: 1 }}>
          Cancel
        </Button>
        <Button type="button" variant="danger" onClick={onConfirm} isLoading={loading} style={{ flex: 1 }}>
          Reset
        </Button>
      </div>
    </div>
  </div>
);

export const TenantsListMobile: React.FC<TenantsListMobileProps> = ({
  filteredTenants,
  loading,
  actionLoading,
  error,
  searchVal,
  setSearchVal,
  statusTarget,
  setStatusTarget,
  resetTarget,
  setResetTarget,
  resetPassword,
  setResetPassword,
  onRefresh,
  onOnboard,
  onOpenSettings,
  onConfirmToggleStatus,
  onConfirmReset,
}) => {
  const [visibleCount, setVisibleCount] = useState(20);
  const displayedTenants = filteredTenants.slice(0, visibleCount);

  return (
    <div style={{ padding: '0.75rem', paddingBottom: '5rem', width: '100%', boxSizing: 'border-box' }}>
      {/* Action bar directly above datalist */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          marginBottom: '0.65rem',
        }}
      >
        <Button
          type="button"
          onClick={onOnboard}
          style={{ flex: 1, padding: '0.55rem 0.9rem', fontSize: '0.85rem', fontWeight: 700 }}
        >
          + Onboard Tenant
        </Button>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh tenants"
          style={{
            height: '38px',
            width: '38px',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#334155',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div style={{ marginBottom: '0.75rem' }}>
        <MobileSearchBar
          value={searchVal}
          onChange={setSearchVal}
          placeholder="Search tenants..."
          onFilterClick={undefined}
          activeFilterCount={0}
        />
      </div>

      {error && (
        <div
          style={{
            padding: '0.75rem',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            color: '#b91c1c',
            fontSize: '0.8rem',
            marginBottom: '0.75rem',
          }}
        >
          {error}
        </div>
      )}

      {/* Loading screen skeleton */}
      {loading && filteredTenants.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={`tenant-skeleton-${idx}`}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '0.9rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <div style={{ height: '14px', width: '55%', backgroundColor: '#e2e8f0', borderRadius: '6px' }} />
              <div style={{ height: '11px', width: '75%', backgroundColor: '#f1f5f9', borderRadius: '6px' }} />
              <div style={{ height: '11px', width: '40%', backgroundColor: '#f1f5f9', borderRadius: '6px' }} />
            </div>
          ))}
        </div>
      ) : displayedTenants.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '2.5rem 1rem',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            color: '#64748b',
            fontSize: '0.88rem',
          }}
        >
          No tenants found.
        </div>
      ) : (
        <div
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            overflow: 'hidden',
            backgroundColor: '#ffffff',
            opacity: loading ? 0.65 : 1,
            transition: 'opacity 0.15s ease',
          }}
        >
          {displayedTenants.map((tenant, idx) => (
            <div
              key={tenant.id}
              id={`row-${tenant.id}`}
              onClick={() => onOpenSettings(tenant)}
              style={{
                padding: '0.85rem 0.9rem',
                backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                borderBottom: idx === displayedTenants.length - 1 ? 'none' : '1px solid #e2e8f0',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                  <span
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      backgroundColor: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      color: '#2563eb',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {tenant.name}
                  </span>
                </div>
                <span className={`badge ${tenant.active !== false ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.68rem', flexShrink: 0 }}>
                  {tenant.active !== false ? 'Active' : 'Suspended'}
                </span>
              </div>

              <div style={{ fontSize: '0.78rem', color: '#475569', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#2563eb' }}>{tenant.code}</span>
                <span>•</span>
                <span>{(tenant.service || 'erp').toUpperCase()}</span>
                <span>•</span>
                <span>{tenant.email}</span>
              </div>

              <div style={{ display: 'flex', gap: '0.45rem' }} onClick={(e) => e.stopPropagation()}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => onOpenSettings(tenant)}
                  style={{ flex: 1, padding: '0.35rem 0.5rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
                >
                  <Settings size={13} /> Settings
                </Button>
                {!tenant.is_platform && (
                  <>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setStatusTarget(tenant)}
                      style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      <Power size={13} /> {tenant.active ? 'Suspend' : 'Activate'}
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => {
                        setResetPassword('1234');
                        setResetTarget(tenant);
                      }}
                      style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      <Database size={13} /> Reset
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredTenants.length > displayedTenants.length && (
        <div style={{ marginTop: '0.75rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.35rem' }}>
            Showing {displayedTenants.length} of {filteredTenants.length} tenants
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setVisibleCount((prev) => prev + 20)}
            style={{ width: '100%' }}
          >
            Load More ({filteredTenants.length - displayedTenants.length} remaining)
          </Button>
        </div>
      )}

      {statusTarget && (
        <ConfirmModal
          key={`status-m-${statusTarget.id}`}
          isOpen={true}
          title={statusTarget.active ? 'Suspend Tenant' : 'Activate Tenant'}
          message={
            statusTarget.active
              ? `Suspend "${statusTarget.name}" (${statusTarget.code})?`
              : `Activate "${statusTarget.name}" (${statusTarget.code})?`
          }
          confirmText={statusTarget.active ? 'Suspend' : 'Activate'}
          cancelText="Cancel"
          variant={statusTarget.active ? 'danger' : 'primary'}
          onConfirm={onConfirmToggleStatus}
          onCancel={() => setStatusTarget(null)}
        />
      )}

      {resetTarget && (
        <ResetTenantSheet
          key={`reset-m-${resetTarget.id}`}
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
