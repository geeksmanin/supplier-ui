import React from 'react';
import { Button } from '../Button';
import { Input } from '../Input';
import { BarcodeQRScannerModal } from '../BarcodeQRScannerModal';
import { QrCodeIcon } from '../../icons';
import type { WorkspaceSelectModalViewProps } from './WorkspaceSelectModal';

export const WorkspaceSelectModalDesktop: React.FC<WorkspaceSelectModalViewProps> = ({
  onClose,
  isLocked,
  workspaceInput,
  setWorkspaceInput,
  isScannerOpen,
  setIsScannerOpen,
  validating,
  previewMetadata,
  setPreviewMetadata,
  validationError,
  setValidationError,
  checkWorkspace,
  handleApply,
  handleScanSuccess,
}) => (
  <>
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(6px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLocked) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          maxWidth: '460px',
          width: '100%',
          padding: '1.75rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.2rem 0.6rem', borderRadius: '100px', backgroundColor: '#f1f5f9', color: '#475569', fontSize: '0.725rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              MULTI-TENANT WORKSPACE
            </div>
            <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>Select Workspace</h2>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#64748b' }}>
              Enter your company workspace slug or scan your organization QR code.
            </p>
          </div>
          {!isLocked && (
            <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8', padding: '0.25rem', lineHeight: 1 }}>
              ×
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsScannerOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.65rem',
            padding: '0.85rem 1rem',
            borderRadius: '12px',
            border: '1.5px dashed #3b82f6',
            backgroundColor: '#eff6ff',
            color: '#1d4ed8',
            fontSize: '0.9rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <QrCodeIcon size={20} strokeWidth={2.3} />
          <span>Scan Organization QR Code</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8' }}>OR ENTER MANUALLY</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
            Workspace Code / Business Slug
          </label>
          <Input
            autoFocus
            value={workspaceInput}
            onChange={(e) => {
              const val = e.target.value;
              setWorkspaceInput(val);
              setValidationError(null);
              if (val.trim()) checkWorkspace(val.trim());
              else setPreviewMetadata(null);
            }}
            placeholder="e.g. a3pl, swastik, synchx..."
            style={{ width: '100%', padding: '0.75rem 1rem', fontSize: '0.95rem', fontWeight: 600, fontFamily: 'monospace', letterSpacing: '0.025em' }}
          />
          {validationError && (
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.8rem', color: '#dc2626', fontWeight: 500 }}>{validationError}</p>
          )}
        </div>

        {previewMetadata && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.85rem 1rem', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#3b82f6', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem', overflow: 'hidden', flexShrink: 0 }}>
              {previewMetadata.logo_url ? (
                <img src={previewMetadata.logo_url} alt={previewMetadata.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                (previewMetadata.name || previewMetadata.tenant_code || 'W')[0].toUpperCase()
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {previewMetadata.name || previewMetadata.tenant_code.toUpperCase()}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>code: {previewMetadata.tenant_code}</div>
            </div>
            <span style={{ padding: '0.2rem 0.5rem', borderRadius: '100px', backgroundColor: '#dcfce7', color: '#166534', fontSize: '0.7rem', fontWeight: 700 }}>Active</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          {!isLocked && (
            <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          )}
          <Button variant="primary" type="button" disabled={validating || !workspaceInput.trim()} onClick={() => handleApply()} style={{ minWidth: '120px' }}>
            {validating ? 'Verifying...' : 'Set Workspace'}
          </Button>
        </div>
      </div>
    </div>

    <BarcodeQRScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} onScanSuccess={handleScanSuccess} title="Scan Workspace QR Code" />
  </>
);
