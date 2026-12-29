import React from 'react';
import { SmartphoneIcon, AndroidIcon, DownloadIcon, GlobeIcon, PlusIcon } from '../icons';
import type { InstallChoiceModalViewProps } from './InstallChoiceModal';

export const InstallChoiceModalDesktop: React.FC<InstallChoiceModalViewProps> = ({
  onClose,
  appName,
  appSubtitle,
  appIcon,
  downloadStarted,
  pwaInstalled,
  handleDownloadApk,
  handleInstallPwa,
}) => (
  <div
    onClick={onClose}
    style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.7)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 999999,
      padding: '1rem',
      fontFamily: '"Outfit", "Inter", system-ui, -apple-system, sans-serif',
      animation: 'fadeIn 0.2s ease-out',
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        width: '100%',
        maxWidth: '480px',
        backgroundColor: '#ffffff',
        borderRadius: '24px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.75rem 1.5rem 1.5rem',
        maxHeight: '92vh',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginBottom: '1.25rem' }}>
        {appIcon ? (
          <img
            src={appIcon}
            alt={appName}
            style={{ width: '52px', height: '52px', borderRadius: '14px', objectFit: 'contain', border: '1px solid #e2e8f0' }}
          />
        ) : (
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
            }}
          >
            <SmartphoneIcon size={28} strokeWidth={2.2} />
          </div>
        )}
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
            Install {appName}
          </h3>
          <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: '#64748b' }}>
            {appSubtitle}
          </p>
        </div>
        <button
          onClick={onClose}
          style={{ background: '#f1f5f9', border: 'none', borderRadius: '999px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b' }}
        >
          ✕
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '1.25rem' }}>
        <div
          onClick={handleDownloadApk}
          style={{
            padding: '1.1rem',
            borderRadius: '18px',
            border: '2px solid #2563eb',
            background: 'linear-gradient(180deg, #eff6ff 0%, #ffffff 100%)',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                <AndroidIcon size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#0f172a' }}>Native Android App</div>
                <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Full features, native performance & background push</div>
              </div>
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, backgroundColor: '#2563eb', color: '#ffffff', padding: '3px 8px', borderRadius: '999px' }}>
              RECOMMENDED
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.2rem' }}>
            <div style={{ fontSize: '0.75rem', color: '#3b82f6', fontWeight: 600 }}>Direct APK • Auto-Updates included</div>
            <button type="button" style={{ backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '0.45rem 0.95rem', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              {downloadStarted ? <span>Starting...</span> : <><DownloadIcon size={15} strokeWidth={2.5} /><span>Download APK</span></>}
            </button>
          </div>
        </div>

        <div
          onClick={handleInstallPwa}
          style={{
            padding: '1.1rem',
            borderRadius: '18px',
            border: '1.5px solid #e2e8f0',
            background: '#f8fafc',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                <GlobeIcon size={20} strokeWidth={2.2} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem', color: '#0f172a' }}>Instant Lite App</div>
                <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Zero download • Adds directly to Home Screen</div>
              </div>
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 600, backgroundColor: '#e2e8f0', color: '#475569', padding: '3px 8px', borderRadius: '999px' }}>
              PWA LITE
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.2rem' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Low storage • Runs via Chrome</div>
            <button type="button" style={{ backgroundColor: '#ffffff', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '0.45rem 0.95rem', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              {pwaInstalled ? <span>Installed!</span> : <><PlusIcon size={15} strokeWidth={2.2} /><span>Add to Home Screen</span></>}
            </button>
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', padding: '0.5rem' }}>
          Continue in browser
        </button>
      </div>
    </div>
  </div>
);
