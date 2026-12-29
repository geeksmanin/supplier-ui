import React from 'react';
import { RocketIcon, DownloadIcon } from '../icons';
import type { AppUpdateModalViewProps } from './AppUpdateModal';

export const AppUpdateModalMobile: React.FC<AppUpdateModalViewProps> = ({
  appName,
  installedVersion,
  latestVersion,
  changelog,
  isDownloading,
  downloadProgress,
  error,
  downloadAndInstall,
}) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      zIndex: 999999,
      fontFamily: '"Outfit", "Inter", system-ui, -apple-system, sans-serif',
    }}
  >
    <div
      style={{
        width: '100%',
        backgroundColor: '#ffffff',
        borderTopLeftRadius: '24px',
        borderTopRightRadius: '24px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 -12px 40px rgba(0, 0, 0, 0.35)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        textAlign: 'center',
        padding: '1.5rem 1.25rem calc(env(safe-area-inset-bottom, 0px) + 1.25rem)',
      }}
    >
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '18px',
          background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          margin: '0 auto 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          boxShadow: '0 8px 20px rgba(239, 68, 68, 0.35)',
        }}
      >
        <RocketIcon size={28} strokeWidth={2.2} />
      </div>

      <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.4rem' }}>
        Update Required
      </h2>
      <p style={{ fontSize: '0.86rem', color: '#64748b', margin: '0 0 1rem', lineHeight: 1.45 }}>
        A critical update for <strong>{appName}</strong> is required to ensure system compatibility.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '4px 10px', borderRadius: '8px' }}>
          Current: v{installedVersion}
        </span>
        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>➔</span>
        <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#16a34a', background: '#dcfce7', padding: '4px 10px', borderRadius: '8px' }}>
          Latest: v{latestVersion}
        </span>
      </div>

      {changelog && (
        <div
          style={{
            textAlign: 'left',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '0.75rem 0.9rem',
            marginBottom: '1rem',
            maxHeight: '110px',
            overflowY: 'auto',
            fontSize: '0.8rem',
            color: '#334155',
            whiteSpace: 'pre-wrap',
          }}
        >
          <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem', fontSize: '0.74rem', textTransform: 'uppercase' }}>
            What&apos;s New
          </div>
          {changelog}
        </div>
      )}

      {error && (
        <div style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '10px', padding: '0.6rem 0.8rem', fontSize: '0.8rem', marginBottom: '0.9rem', textAlign: 'left' }}>
          ⚠️ {error}
        </div>
      )}

      {isDownloading ? (
        <div style={{ margin: '0.4rem 0 0.8rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
            <span>Downloading update...</span>
            <span>{downloadProgress}%</span>
          </div>
          <div style={{ width: '100%', height: '10px', backgroundColor: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${downloadProgress}%`, background: 'linear-gradient(90deg, #2563eb, #3b82f6)', borderRadius: '999px' }} />
          </div>
        </div>
      ) : (
        <button
          onClick={downloadAndInstall}
          style={{
            width: '100%',
            padding: '0.85rem 1.25rem',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
            color: '#ffffff',
            border: 'none',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
          }}
        >
          <DownloadIcon size={18} strokeWidth={2.4} />
          <span>Download & Install v{latestVersion}</span>
        </button>
      )}
    </div>
  </div>
);
