import React, { useState } from 'react';
import { AppUpdateBannerProps } from './types';
import { RefreshIcon, RocketIcon } from '../../icons';

export const AppUpdateBannerDesktop: React.FC<AppUpdateBannerProps> = ({
  appName = 'App',
  version,
  isOpen = true,
  onClose,
  onUpdateNow,
  changelog,
  isDownloading = false,
  downloadProgress = 0,
}) => {
  const [isUpdating, setIsUpdating] = useState(false);

  if (!isOpen) return null;

  const handleUpdate = () => {
    setIsUpdating(true);
    if (onUpdateNow) {
      onUpdateNow();
      return;
    }

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg?.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        setTimeout(() => {
          window.location.reload();
        }, 500);
      }).catch(() => {
        window.location.reload();
      });
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <div
      role="alertdialog"
      aria-label="Update Available"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        maxWidth: '380px',
        width: 'calc(100vw - 48px)',
        zIndex: 99999,
        backgroundColor: '#ffffff',
        borderRadius: '18px',
        border: '1.5px solid #bfdbfe',
        boxShadow: '0 16px 45px -8px rgba(37, 99, 235, 0.28), 0 0 0 1px rgba(37, 99, 235, 0.08)',
        padding: '1.1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.8rem',
        fontFamily: '"Outfit", "Inter", system-ui, -apple-system, sans-serif',
        animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 6px 16px rgba(37, 99, 235, 0.35)',
              flexShrink: 0,
              position: 'relative',
            }}
          >
            <RocketIcon width="22" height="22" strokeWidth="2.2" />
            <span
              style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                border: '2px solid #ffffff',
              }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0f172a' }}>
                Update Available
              </div>
              {version && (
                <span style={{ fontSize: '0.68rem', fontWeight: 700, backgroundColor: '#dcfce7', color: '#16a34a', padding: '1px 6px', borderRadius: '6px' }}>
                  {version}
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.76rem', color: '#64748b', lineHeight: 1.3, marginTop: '2px' }}>
              A new version of {appName} is ready with the latest improvements.
            </div>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '6px',
            }}
            title="Dismiss"
          >
            ✕
          </button>
        )}
      </div>

      {changelog && (
        <div style={{ fontSize: '0.76rem', color: '#475569', backgroundColor: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '10px', maxHeight: '80px', overflowY: 'auto', border: '1px solid #e2e8f0' }}>
          {changelog}
        </div>
      )}

      {isDownloading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#334155', fontWeight: 600 }}>
            <span>Downloading update...</span>
            <span>{downloadProgress}%</span>
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: `${downloadProgress}%`, height: '100%', background: '#2563eb', transition: 'width 0.2s' }} />
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '0.55rem' }}>
          <button
            type="button"
            onClick={handleUpdate}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              padding: '0.6rem 0.95rem',
              borderRadius: '10px',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: 'none',
              fontWeight: 700,
              fontSize: '0.84rem',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
            }}
          >
            <RefreshIcon width="15" height="15" strokeWidth="2.4" />
            <span>{isUpdating ? 'Updating...' : 'Update Now'}</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '0.6rem 0.9rem',
                borderRadius: '10px',
                backgroundColor: '#f1f5f9',
                color: '#64748b',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              Later
            </button>
          )}
        </div>
      )}
    </div>
  );
};
