import React from 'react';
import { RocketIcon, DownloadIcon } from '../icons';
import type { AppUpdateModalViewProps } from './AppUpdateModal';

export const AppUpdateModalDesktop: React.FC<AppUpdateModalViewProps> = ({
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
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 999999,
      padding: '1.25rem',
      fontFamily: '"Outfit", "Inter", system-ui, -apple-system, sans-serif',
      animation: 'fadeIn 0.25s ease-out',
    }}
  >
    <div
      style={{
        width: '100%',
        maxWidth: '440px',
        backgroundColor: '#ffffff',
        borderRadius: '24px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.4)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        textAlign: 'center',
        padding: '2rem 1.75rem 1.75rem',
      }}
    >
      <div
        style={{
          width: '68px',
          height: '68px',
          borderRadius: '22px',
          background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          margin: '0 auto 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          boxShadow: '0 10px 25px rgba(239, 68, 68, 0.35)',
        }}
      >
        <RocketIcon size={34} strokeWidth={2.2} />
      </div>

      <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem', letterSpacing: '-0.02em' }}>
        Update Required
      </h2>
      <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0 0 1.25rem', lineHeight: 1.5 }}>
        A critical update for <strong>{appName}</strong> is required to ensure system compatibility and data integrity.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '4px 10px', borderRadius: '8px' }}>
          Current: v{installedVersion}
        </div>
        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>➔</span>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16a34a', background: '#dcfce7', padding: '4px 10px', borderRadius: '8px' }}>
          Latest: v{latestVersion}
        </div>
      </div>

      {changelog && (
        <div
          style={{
            textAlign: 'left',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '0.85rem 1rem',
            marginBottom: '1.25rem',
            maxHeight: '120px',
            overflowY: 'auto',
            fontSize: '0.82rem',
            color: '#334155',
            whiteSpace: 'pre-wrap',
            lineHeight: 1.4,
          }}
        >
          <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            What&apos;s New
          </div>
          {changelog}
        </div>
      )}

      {error && (
        <div
          style={{
            background: '#fef2f2',
            color: '#dc2626',
            border: '1px solid #fecaca',
            borderRadius: '10px',
            padding: '0.65rem 0.85rem',
            fontSize: '0.82rem',
            marginBottom: '1rem',
            textAlign: 'left',
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {isDownloading ? (
        <div style={{ margin: '0.5rem 0 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
            <span>Downloading update...</span>
            <span>{downloadProgress}%</span>
          </div>
          <div style={{ width: '100%', height: '10px', backgroundColor: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${downloadProgress}%`, background: 'linear-gradient(90deg, #2563eb, #3b82f6)', borderRadius: '999px', transition: 'width 0.2s ease' }} />
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem' }}>
            The package installer will launch automatically.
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
            boxShadow: '0 8px 20px rgba(37, 99, 235, 0.35)',
          }}
        >
          <DownloadIcon size={18} strokeWidth={2.4} />
          <span>Download & Install v{latestVersion}</span>
        </button>
      )}
    </div>
  </div>
);
