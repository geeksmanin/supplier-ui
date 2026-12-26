import React from 'react';
import type { PortalConfigModalViewProps } from './PortalConfigModal.types';

export const PortalConfigModalMobile: React.FC<PortalConfigModalViewProps> = ({
  tenantCode,
  setTenantCode,
  backendUrl,
  setBackendUrl,
  overrideBackendUrl,
  setOverrideBackendUrl,
  onClose,
  onSave,
}) => (
  <>
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(6px)',
        zIndex: 999999,
      }}
      onClick={onClose}
    />
    <div
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'var(--bg-primary, #ffffff)',
        borderTopLeftRadius: '16px',
        borderTopRightRadius: '16px',
        padding: '1.25rem',
        zIndex: 1000000,
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary, #1f2937)' }}>
        Portal Configuration
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.25rem' }}>
        <input
          type="text"
          value={tenantCode}
          onChange={(e) => setTenantCode(e.target.value)}
          placeholder="Tenant Code (e.g. platform)"
          style={{ width: '100%', padding: '0.625rem 0.875rem', borderRadius: '8px', border: '1px solid #d1d5db', boxSizing: 'border-box' }}
        />
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
          <input type="checkbox" checked={overrideBackendUrl} onChange={(e) => setOverrideBackendUrl(e.target.checked)} />
          Enable Custom URL Override
        </label>
        {overrideBackendUrl && (
          <input
            type="text"
            value={backendUrl}
            onChange={(e) => setBackendUrl(e.target.value)}
            placeholder="Backend Base URL"
            style={{ width: '100%', padding: '0.625rem 0.875rem', borderRadius: '8px', border: '1px solid #d1d5db', boxSizing: 'border-box' }}
          />
        )}
      </div>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button type="button" onClick={onClose} style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', border: 'none', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 600 }}>
          Cancel
        </button>
        <button type="button" onClick={onSave} style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', border: 'none', backgroundColor: '#1a56db', color: '#ffffff', fontWeight: 600 }}>
          Save & Reload
        </button>
      </div>
    </div>
  </>
);
