import React from 'react';
import { DownloadIcon, RefreshIcon } from '../../icons';

interface LayoutPwaBannersProps {
  isDesktop: boolean;
  showInstall: boolean;
  onDismissInstall: () => void;
  onInstall: () => void;
  showUpdate: boolean;
  onDismissUpdate: () => void;
  onUpdate: () => void;
}

export const LayoutPwaBanners: React.FC<LayoutPwaBannersProps> = ({
  isDesktop,
  showInstall,
  onDismissInstall,
  onInstall,
  showUpdate,
  onDismissUpdate,
  onUpdate,
}) => {
  const bannerContainerStyle = (): React.CSSProperties => ({
    position: 'fixed',
    zIndex: 9999,
    bottom: isDesktop ? '24px' : 'auto',
    top: isDesktop ? 'auto' : '16px',
    right: isDesktop ? '24px' : '16px',
    left: isDesktop ? 'auto' : '16px',
    maxWidth: isDesktop ? '420px' : 'none',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(16px) saturate(180%)',
    WebkitBackdropFilter: 'blur(16px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    borderRadius: '16px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04), inset 0 0 0 1px rgba(255, 255, 255, 0.6)',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    animation: isDesktop ? 'slide-up-right 0.4s cubic-bezier(0.16, 1, 0.3, 1)' : 'slide-down 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
  });

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes slide-up-right {
              from { transform: translateY(30px) scale(0.95); opacity: 0; }
              to { transform: translateY(0) scale(1); opacity: 1; }
            }
            @keyframes slide-down {
              from { transform: translateY(-30px); opacity: 0; }
              to { transform: translateY(0); opacity: 1; }
            }
          `,
        }}
      />

      {showInstall && (
        <div style={bannerContainerStyle()}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'linear-gradient(135deg, #e15b13 0%, #ff8833 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px -1px rgba(225, 91, 19, 0.2)', flexShrink: 0 }}>
              <DownloadIcon size={22} color="#ffffff" strokeWidth={2.5} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#1f2937', marginBottom: '0.2rem' }}>Install Geeksman OS</div>
              <div style={{ fontSize: '0.8rem', color: '#4b5563', lineHeight: '1.4' }}>
                Add Geeksman OS to your home screen for quick, offline-ready access and a full-screen native experience.
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
            <button onClick={onDismissInstall} style={{ background: 'transparent', border: 'none', color: '#4b5563', fontSize: '0.8rem', fontWeight: 500, padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' }}>
              Later
            </button>
            <button onClick={onInstall} style={{ background: 'linear-gradient(135deg, #e15b13 0%, #f97316 100%)', border: 'none', color: '#ffffff', fontSize: '0.8rem', fontWeight: 600, padding: '0.5rem 1.25rem', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(225, 91, 19, 0.2)' }}>
              Install App
            </button>
          </div>
        </div>
      )}

      {showUpdate && (
        <div style={bannerContainerStyle()}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.2)', flexShrink: 0 }}>
              <RefreshIcon size={22} color="#ffffff" strokeWidth={2.5} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#1f2937', marginBottom: '0.2rem' }}>Application Update Available</div>
              <div style={{ fontSize: '0.8rem', color: '#4b5563', lineHeight: '1.4' }}>
                A new version of Geeksman OS is ready. Reload now to apply the latest improvements and features.
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
            <button onClick={onDismissUpdate} style={{ background: 'transparent', border: 'none', color: '#4b5563', fontSize: '0.8rem', fontWeight: 500, padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' }}>
              Dismiss
            </button>
            <button onClick={onUpdate} style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', border: 'none', color: '#ffffff', fontSize: '0.8rem', fontWeight: 600, padding: '0.5rem 1.25rem', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.2)' }}>
              Update Now
            </button>
          </div>
        </div>
      )}
    </>
  );
};
