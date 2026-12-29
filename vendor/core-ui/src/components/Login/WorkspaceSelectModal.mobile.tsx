import React from 'react';
import { Button } from '../Button';
import { Input } from '../Input';
import { BarcodeQRScannerModal } from '../BarcodeQRScannerModal';
import { QrCodeIcon } from '../../icons';
import type { WorkspaceSelectModalViewProps } from './WorkspaceSelectModal';

export const WorkspaceSelectModalMobile: React.FC<WorkspaceSelectModalViewProps> = ({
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
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLocked) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '22px',
          borderTopRightRadius: '22px',
          width: '100%',
          padding: '1.25rem 1.15rem calc(env(safe-area-inset-bottom, 0px) + 1.25rem)',
          boxShadow: '0 -12px 32px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>Select Workspace</h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748b' }}>
              Enter workspace slug or scan organization QR code.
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
            gap: '0.6rem',
            padding: '0.8rem 1rem',
            borderRadius: '12px',
            border: '1.5px dashed #3b82f6',
            backgroundColor: '#eff6ff',
            color: '#1d4ed8',
            fontSize: '0.88rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <QrCodeIcon size={20} strokeWidth={2.3} />
          <span>Scan Organization QR Code</span>
        </button>

        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
            Workspace Code
          </label>
          <Input
            value={workspaceInput}
            onChange={(e) => {
              const val = e.target.value;
              setWorkspaceInput(val);
              setValidationError(null);
              if (val.trim()) checkWorkspace(val.trim());
              else setPreviewMetadata(null);
            }}
            placeholder="e.g. a3pl, swastik, synchx..."
            style={{ width: '100%', padding: '0.7rem 0.9rem', fontSize: '0.92rem', fontWeight: 600, fontFamily: 'monospace' }}
          />
          {validationError && (
            <p style={{ margin: '0.3rem 0 0', fontSize: '0.78rem', color: '#dc2626', fontWeight: 500 }}>{validationError}</p>
          )}
        </div>

        {previewMetadata && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0.9rem', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#3b82f6', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, overflow: 'hidden', flexShrink: 0 }}>
              {previewMetadata.logo_url ? (
                <img src={previewMetadata.logo_url} alt={previewMetadata.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                (previewMetadata.name || previewMetadata.tenant_code || 'W')[0].toUpperCase()
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {previewMetadata.name || previewMetadata.tenant_code.toUpperCase()}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'monospace' }}>code: {previewMetadata.tenant_code}</div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Button variant="primary" type="button" disabled={validating || !workspaceInput.trim()} onClick={() => handleApply()} style={{ width: '100%' }}>
            {validating ? 'Verifying...' : 'Set Workspace'}
          </Button>
          {!isLocked && (
            <Button variant="secondary" type="button" onClick={onClose} style={{ width: '100%' }}>Cancel</Button>
          )}
        </div>
      </div>
    </div>

    <BarcodeQRScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} onScanSuccess={handleScanSuccess} title="Scan Workspace QR Code" />
  </>
);
