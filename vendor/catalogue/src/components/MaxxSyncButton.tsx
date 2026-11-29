import React, { useState } from 'react';
import { useMaxxSync } from '../hooks/useMaxxSync';

export interface MaxxSyncButtonProps {
  onSyncTriggered?: () => void;
  style?: React.CSSProperties;
  className?: string;
  buttonLabel?: string;
}

const modalStyles = {
  overlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    backdropFilter: 'blur(4px)',
    zIndex: 100000,
  },
  dialog: {
    position: 'fixed' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '90%',
    maxWidth: '460px',
    backgroundColor: 'var(--color-bg-primary, #ffffff)',
    borderRadius: '16px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    border: '1px solid var(--color-border, #e2e8f0)',
    padding: '1.75rem',
    zIndex: 100001,
    fontFamily: 'Inter, system-ui, sans-serif',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.25rem',
    textAlign: 'left' as const,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  iconBox: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, var(--color-primary, #6366f1) 0%, #4f46e5 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffffff',
    boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.25)',
    flexShrink: 0,
  },
  title: {
    margin: 0,
    fontSize: '1.1rem',
    fontWeight: 600,
    color: 'var(--color-text-primary, #1e293b)',
  },
  subtitle: {
    margin: 0,
    fontSize: '0.8rem',
    color: 'var(--color-text-secondary, #64748b)',
    marginTop: '2px',
  },
  cooldownBanner: {
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    backgroundColor: '#fffbeb',
    border: '1px solid #fef3c7',
    color: '#92400e',
    fontSize: '0.82rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  optionBox: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.75rem',
    padding: '0.85rem 1rem',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  actionRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    marginTop: '0.5rem',
  },
  cancelBtn: {
    padding: '0.55rem 1.1rem',
    borderRadius: '8px',
    border: '1px solid var(--color-border, #cbd5e1)',
    backgroundColor: 'var(--color-bg-primary, #ffffff)',
    color: 'var(--color-text-primary, #475569)',
    fontSize: '0.85rem',
    fontWeight: 500,
    cursor: 'pointer',
  },
  confirmBtn: {
    padding: '0.55rem 1.25rem',
    borderRadius: '8px',
    border: 'none',
    color: '#ffffff',
    fontSize: '0.85rem',
    fontWeight: 600,
    boxShadow: '0 2px 6px rgba(79, 70, 229, 0.25)',
  },
};

export const MaxxSyncButton: React.FC<MaxxSyncButtonProps> = ({
  onSyncTriggered,
  style,
  className,
  buttonLabel = 'MaxxERP Sync',
}) => {
  const {
    isMaxxEnabled,
    isSyncing,
    syncCooldownSec,
    checkCooldownStatus,
    triggerSync,
  } = useMaxxSync({ onSyncTriggered });

  const [isA3PLEnabled] = useState(true);
  const [syncDefaultLocations, setSyncDefaultLocations] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [forceSyncOption, setForceSyncOption] = useState(false);

  const formatRemainingTime = (seconds: number): string => {
    if (seconds <= 0) return '0 seconds';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0 && secs > 0) {
      return `${mins} minute${mins > 1 ? 's' : ''} ${secs} second${secs > 1 ? 's' : ''}`;
    }
    if (mins > 0) {
      return `${mins} minute${mins > 1 ? 's' : ''}`;
    }
    return `${secs} second${secs > 1 ? 's' : ''}`;
  };

  const handleOpenModal = async () => {
    await checkCooldownStatus();
    setShowModal(true);
  };

  const handleConfirmSync = async (force: boolean) => {
    setShowModal(false);
    await triggerSync(force, syncDefaultLocations);
  };

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={isMaxxEnabled && !isSyncing ? handleOpenModal : undefined}
        disabled={!isMaxxEnabled || isSyncing}
        style={{
          padding: '0.42rem 0.95rem',
          fontSize: '0.85rem',
          fontWeight: 600,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: !isMaxxEnabled ? '#94a3b8' : '#ffffff',
          background: !isMaxxEnabled
            ? '#e2e8f0'
            : isSyncing
            ? 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)'
            : syncCooldownSec > 0
              ? 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)'
              : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
          border: 'none',
          borderRadius: '6px',
          boxShadow: !isMaxxEnabled || isSyncing
            ? 'none'
            : '0 2px 6px rgba(79, 70, 229, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
          whiteSpace: 'nowrap',
          cursor: !isMaxxEnabled || isSyncing ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          opacity: !isMaxxEnabled ? 0.65 : syncCooldownSec > 0 ? 0.9 : 1,
          ...style,
        }}
        onMouseEnter={(e) => {
          if (isMaxxEnabled && !isSyncing) {
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(79, 70, 229, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.3)';
          }
        }}
        onMouseLeave={(e) => {
          if (isMaxxEnabled && !isSyncing) {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 6px rgba(79, 70, 229, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.2)';
          }
        }}
        title={
          !isMaxxEnabled 
            ? 'MaxxERP integration is not enabled' 
            : syncCooldownSec > 0
              ? `Sync cooldown active (${formatRemainingTime(syncCooldownSec)} remaining)`
              : 'Sync products and variants from MaxxERP'
        }
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            animation: isSyncing ? 'spin 1s linear infinite' : 'none',
          }}
        >
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
        </svg>
        <span>{isSyncing ? 'Syncing...' : buttonLabel}</span>
      </button>

      {/* Sync Configuration & Confirmation Modal */}
      {showModal && (
        <>
          <div
            style={modalStyles.overlay}
            onClick={() => setShowModal(false)}
          />
          <div
            style={modalStyles.dialog}
          >
            <div style={modalStyles.header}>
              <div
                style={modalStyles.iconBox}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                </svg>
              </div>
              <div>
                <h3 style={modalStyles.title}>
                  Sync MaxxERP Products
                </h3>
                <p style={modalStyles.subtitle}>
                  Synchronize catalogue items and variants in the background
                </p>
              </div>
            </div>

            {syncCooldownSec > 0 && !forceSyncOption && (
              <div
                style={modalStyles.cooldownBanner}
              >
                <span>⏳</span>
                <span>
                  Regular sync is in cooldown (<strong>{formatRemainingTime(syncCooldownSec)}</strong> remaining). Enable <strong>Force Sync</strong> below to bypass cache.
                </span>
              </div>
            )}

            <div
              onClick={() => setForceSyncOption(!forceSyncOption)}
              style={{
                ...modalStyles.optionBox,
                backgroundColor: forceSyncOption ? '#eef2ff' : '#f8fafc',
                border: `1px solid ${forceSyncOption ? '#c7d2fe' : '#e2e8f0'}`,
              }}
            >
              <input
                type="checkbox"
                checked={forceSyncOption}
                onChange={(e) => setForceSyncOption(e.target.checked)}
                style={{ marginTop: '3px', cursor: 'pointer', width: '16px', height: '16px', accentColor: '#4f46e5' }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: forceSyncOption ? '#3730a3' : '#1e293b' }}>
                  Force Full Sync (Ignore Cache)
                </span>
                <span style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.4 }}>
                  Bypasses the existing comparison cache and processes every product and variant from MaxxERP directly.
                </span>
              </div>
            </div>

            {isA3PLEnabled && (
              <div
                onClick={() => setSyncDefaultLocations(!syncDefaultLocations)}
                style={{
                  ...modalStyles.optionBox,
                  backgroundColor: syncDefaultLocations ? '#f0fdf4' : '#f8fafc',
                  border: `1px solid ${syncDefaultLocations ? '#bbf7d0' : '#e2e8f0'}`,
                }}
              >
                <input
                  type="checkbox"
                  id="sync-default-location"
                  checked={syncDefaultLocations}
                  onChange={(e) => setSyncDefaultLocations(e.target.checked)}
                  style={{ marginTop: '3px', cursor: 'pointer', width: '16px', height: '16px', accentColor: '#16a34a' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 600, color: syncDefaultLocations ? '#166534' : '#1e293b' }}>
                    Auto-Sync Default Storage Location (A3PL)
                  </span>
                  <span style={{ fontSize: '0.78rem', color: '#15803d', lineHeight: 1.4 }}>
                    Provisions rooms under Head Office Sellable Storage from product <strong>GroupName</strong> (e.g. <em>PET CAP ROOM</em>) and sets them as the default Stock-In putaway location.
                  </span>
                </div>
              </div>
            )}

            <div style={modalStyles.actionRow}>
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setForceSyncOption(false);
                }}
                style={modalStyles.cancelBtn}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConfirmSync(forceSyncOption)}
                disabled={syncCooldownSec > 0 && !forceSyncOption}
                style={{
                  ...modalStyles.confirmBtn,
                  backgroundColor: syncCooldownSec > 0 && !forceSyncOption ? '#94a3b8' : forceSyncOption ? '#4338ca' : '#4f46e5',
                  cursor: syncCooldownSec > 0 && !forceSyncOption ? 'not-allowed' : 'pointer',
                }}
              >
                {forceSyncOption ? '⚡ Force Sync Now' : 'Proceed & Sync'}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};
