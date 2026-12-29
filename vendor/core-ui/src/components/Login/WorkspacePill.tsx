import React from 'react';
import { TenantMetadata } from '../../api/client';
import { EditIcon, WrongIcon, QrCodeIcon, CheckIcon } from '../../icons';
import {
  LAST_USED_WORKSPACE_KEY,
  LAST_USED_WORKSPACE_NAME_KEY,
  getLastUsedWorkspace,
  setLastUsedWorkspace,
  cleanWorkspaceCode,
  useWorkspacePill,
} from './useWorkspacePill';

export {
  LAST_USED_WORKSPACE_KEY,
  LAST_USED_WORKSPACE_NAME_KEY,
  getLastUsedWorkspace,
  setLastUsedWorkspace,
  cleanWorkspaceCode,
};

export interface WorkspacePillProps {
  workspaceCode: string;
  workspaceName?: string;
  onChangeClick?: () => void;
  onWorkspaceChange?: (newCode: string, metadata?: TenantMetadata) => void;
  style?: React.CSSProperties;
  variant?: 'light' | 'dark' | 'glass';
  inline?: boolean;
  enforceSelectionOnBusiness?: boolean;
}

export const WorkspacePill: React.FC<WorkspacePillProps> = ({
  workspaceCode,
  workspaceName,
  onChangeClick,
  onWorkspaceChange,
  style,
  variant = 'light',
  inline = true,
  enforceSelectionOnBusiness = true,
}) => {
  const {
    isEditing,
    inputValue,
    setInputValue,
    isScannerOpen,
    setIsScannerOpen,
    errorMessage,
    displayName,
    videoRef,
    vStyles,
    stopCamera,
    startCamera,
    applyWorkspace,
    handleStartEdit,
    handleCancelEdit,
    handleKeyDown,
  } = useWorkspacePill({
    workspaceCode,
    workspaceName,
    onChangeClick,
    onWorkspaceChange,
    variant,
    inline,
    enforceSelectionOnBusiness,
  });

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: isEditing ? '0.25rem 0.35rem 0.25rem 0.65rem' : '0.35rem 0.65rem 0.35rem 0.75rem',
          borderRadius: '100px',
          fontSize: '0.8rem',
          fontWeight: 600,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
          transition: 'all 0.2s ease',
          ...vStyles.container,
          ...style,
        }}
      >
        {!isEditing ? (
          <>
            <span onClick={handleStartEdit} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }} title="Click to edit workspace inline">
              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, ...vStyles.label }}>
                Workspace:
              </span>
              <span style={{ fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.02em', fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
                {displayName}
              </span>
            </span>

            <button
              type="button"
              onClick={handleStartEdit}
              title="Edit workspace inline"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                padding: 0,
                cursor: 'pointer',
                outline: 'none',
                transition: 'all 0.15s ease',
                ...vStyles.btn,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <EditIcon size={12} strokeWidth={2.5} />
            </button>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em', ...vStyles.label }}>
              WS:
            </span>

            <input
              type="text"
              autoFocus
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. platform"
              style={{
                border: `1.5px solid ${vStyles.inputBorder}`,
                borderRadius: '50px',
                padding: '0.2rem 0.55rem',
                fontSize: '0.825rem',
                fontWeight: 700,
                color: vStyles.inputColor,
                backgroundColor: vStyles.inputBg,
                outline: 'none',
                width: '110px',
                boxSizing: 'border-box',
              }}
            />

            <button
              type="button"
              onClick={() => {
                if (isScannerOpen) {
                  stopCamera();
                  setIsScannerOpen(false);
                } else {
                  startCamera();
                }
              }}
              title={isScannerOpen ? 'Close scanner' : 'Scan workspace QR code directly'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                padding: 0,
                cursor: 'pointer',
                outline: 'none',
                backgroundColor: isScannerOpen ? '#ef4444' : '#10b981',
                color: '#ffffff',
                border: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              {isScannerOpen ? <WrongIcon size={12} strokeWidth={2.5} /> : <QrCodeIcon size={12} strokeWidth={2} />}
            </button>

            <button
              type="button"
              onClick={() => applyWorkspace(inputValue)}
              title="Apply workspace"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                padding: 0,
                cursor: 'pointer',
                outline: 'none',
                backgroundColor: '#008069',
                color: '#ffffff',
                border: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <CheckIcon size={12} strokeWidth={3} />
            </button>

            <button
              type="button"
              onClick={handleCancelEdit}
              title="Cancel"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                padding: 0,
                cursor: 'pointer',
                outline: 'none',
                backgroundColor: 'transparent',
                color: '#94a3b8',
                border: 'none',
                fontSize: '14px',
                fontWeight: 700,
              }}
            >
              ×
            </button>
          </div>
        )}
      </div>

      {errorMessage && (
        <div style={{ marginTop: '0.35rem', fontSize: '0.72rem', color: '#dc2626', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', padding: '0.2rem 0.5rem' }}>
          {errorMessage}
        </div>
      )}

      {isScannerOpen && (
        <div style={{ marginTop: '0.65rem', width: '240px', height: '190px', borderRadius: '16px', backgroundColor: '#0f172a', overflow: 'hidden', position: 'relative', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.25), 0 0 0 2px #008069', zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <video ref={videoRef} playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', width: '110px', height: '110px', border: '2px solid rgba(0, 128, 105, 0.85)', borderRadius: '12px', boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.45)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', top: '8px', left: '8px', backgroundColor: 'rgba(0, 0, 0, 0.65)', color: '#ffffff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', letterSpacing: '0.04em', backdropFilter: 'blur(4px)' }}>
            ALIGN QR CODE
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setIsScannerOpen(false);
            }}
            title="Close camera"
            style={{ position: 'absolute', top: '6px', right: '6px', backgroundColor: 'rgba(0, 0, 0, 0.65)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '13px', lineHeight: 1 }}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
};

export const WorkspaceSelector = WorkspacePill;
export type WorkspaceSelectorProps = WorkspacePillProps;
