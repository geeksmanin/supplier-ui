import React, { useEffect, useState } from 'react';
import { Bot, Database, RefreshCw, Wifi, WifiOff, X } from 'lucide-react';
import { StorageExplorerPanel } from '../StorageExplorer/StorageExplorerPanel';
import { useWebAppUpdater } from '../../hooks/useWebAppUpdater';

export interface SamwadFloatingBarProps {
  appPrefix?: string;
  otaBaseUrl?: string;
  onOpenSamwad?: () => void;
  bottomOffsetPx?: number;
}

/**
 * Shared floating Samwad Assistant & Offline Diagnostics bar for Geeksman OS and Geeksman POS.
 * Stays collapsed as a non-intrusive pill so keyboard flows (Enter/F12 in POS) are never interrupted.
 */
export const SamwadFloatingBar: React.FC<SamwadFloatingBarProps> = ({
  appPrefix = 'erp-',
  otaBaseUrl = '',
  onOpenSamwad,
  bottomOffsetPx = 16,
}) => {
  const [open, setOpen] = useState(false);
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const { checkForUpdates, isChecking, currentVersion } = useWebAppUpdater({ appPrefix, otaBaseUrl });

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open Samwad Assistant and Offline Storage Explorer"
        style={{
          position: 'fixed',
          bottom: bottomOffsetPx,
          left: 16,
          zIndex: 9990,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          padding: '0.45rem 0.85rem',
          borderRadius: 999,
          border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
          backgroundColor: 'var(--bg-dark, #0f172a)',
          color: 'var(--text-inverse, #ffffff)',
          fontSize: '0.78rem',
          fontWeight: 600,
          boxShadow: '0 6px 20px rgba(0,0,0,0.22)',
          cursor: 'pointer',
        }}
      >
        <Bot size={15} />
        <span>Samwad Assistant</span>
        {online ? <Wifi size={13} /> : <WifiOff size={13} />}
      </button>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: bottomOffsetPx,
        left: 16,
        zIndex: 9995,
        width: 'min(760px, calc(100vw - 32px))',
        maxHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 14,
        border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
        backgroundColor: 'var(--bg-surface, #ffffff)',
        color: 'var(--text-primary, #0f172a)',
        boxShadow: '0 16px 40px rgba(0,0,0,0.25)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.65rem 0.9rem',
          backgroundColor: 'var(--bg-dark, #0f172a)',
          color: 'var(--text-inverse, #ffffff)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '0.84rem' }}>
          <Database size={15} />
          <span>Samwad Assistant &amp; Offline Storage</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close Samwad Assistant"
          style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: 2 }}
        >
          <X size={16} />
        </button>
      </div>

      <div style={{ padding: '0.75rem 0.9rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem' }}>
          <span>
            Status: <strong>{online ? 'Online' : 'Offline Mode'}</strong> • {currentVersion}
          </span>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {onOpenSamwad && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenSamwad();
                }}
                style={{
                  padding: '0.25rem 0.55rem',
                  borderRadius: 6,
                  border: '1px solid var(--border-color, rgba(148,163,184,0.35))',
                  background: 'transparent',
                  color: 'inherit',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Open Samwad
              </button>
            )}
            <button
              type="button"
              onClick={() => checkForUpdates(false, true)}
              disabled={isChecking}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                padding: '0.25rem 0.55rem',
                borderRadius: 6,
                border: 'none',
                background: 'var(--color-primary, #2563eb)',
                color: 'var(--text-inverse, #ffffff)',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={11} />
              {isChecking ? 'Checking...' : 'Check Update'}
            </button>
          </div>
        </div>

        <StorageExplorerPanel />
      </div>
    </div>
  );
};
