import React from 'react';
import type { PortalConfigModalViewProps } from './PortalConfigModal.types';

export const PortalConfigModalDesktop: React.FC<PortalConfigModalViewProps> = ({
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
        backdropFilter: 'blur(8px)',
        zIndex: 999999,
      }}
      onClick={onClose}
    />
    <div
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '90%',
        maxWidth: '460px',
        backgroundColor: 'var(--bg-primary, #ffffff)',
        borderRadius: '16px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        border: '1px solid var(--border-color, #e2e8f0)',
        padding: '2rem',
        zIndex: 1000000,
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <div style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary, #1f2937)' }}>
          Portal Configuration
        </h3>
        <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary, #4b5563)', lineHeight: 1.4 }}>
          Set environment variables for the current session. Saving will reload the portal to apply changes.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#374151', textAlign: 'left' }}>
            Tenant Code
          </label>
          <input
            type="text"
            value={tenantCode}
            onChange={(e) => setTenantCode(e.target.value)}
            placeholder="e.g. platform"
            style={{ width: '100%', padding: '0.625rem 0.875rem', borderRadius: '8px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', color: '#111827', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="checkbox"
            id="overrideBackendUrl"
            checked={overrideBackendUrl}
            onChange={(e) => setOverrideBackendUrl(e.target.checked)}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
          />
          <label htmlFor="overrideBackendUrl" style={{ fontSize: '0.875rem', fontWeight: 600, color: '#374151', cursor: 'pointer', userSelect: 'none' }}>
            Enable Custom URL Override
          </label>
        </div>
        {overrideBackendUrl && (
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#374151', textAlign: 'left' }}>
              Backend Base URL
            </label>
            <input
              type="text"
              value={backendUrl}
              onChange={(e) => setBackendUrl(e.target.value)}
              placeholder="e.g. https://api.example.com/api/v1"
              style={{ width: '100%', padding: '0.625rem 0.875rem', borderRadius: '8px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', color: '#111827', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
        <button
          type="button"
          onClick={onClose}
          style={{ padding: '0.625rem 1.25rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.875rem', border: 'none', cursor: 'pointer', backgroundColor: '#ef4444', color: '#ffffff' }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          style={{ padding: '0.625rem 1.25rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.875rem', border: 'none', cursor: 'pointer', backgroundColor: '#1a56db', color: '#ffffff' }}
        >
          Save & Reload
        </button>
      </div>
    </div>
  </>
);
