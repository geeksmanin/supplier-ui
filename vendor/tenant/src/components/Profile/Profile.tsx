import React from 'react';
import { useTenantProfileUpdates } from '../../hooks/useTenantProfileUpdates';

declare global {
  interface Window {
    wails?: any;
  }
}

export const Profile: React.FC = () => {
  const {
    appVersion,
    checking,
    updateResult,
    error,
    updatesEnabled,
    handleCheckUpdates,
  } = useTenantProfileUpdates();

  const userEmail = localStorage.getItem('user_email') || 'admin@geeksman.com';
  const tenantCode = localStorage.getItem('tenant_code') || 'platform';

  return (
    <div style={{
      maxWidth: '1000px',
      margin: '0 auto',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      color: '#1f2937'
    }}>
      {/* Header section with gradient */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
        borderRadius: '16px',
        padding: '2.5rem',
        color: '#ffffff',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '2rem'
      }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          backgroundColor: 'rgba(255,255,255,0.2)',
          border: '3px solid #ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2.5rem',
          fontWeight: 700
        }}>
          {userEmail[0].toUpperCase()}
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>
            {userEmail.split('@')[0]}
          </h1>
          <p style={{ margin: '0.25rem 0 0 0', opacity: 0.8, fontSize: '0.95rem' }}>
            System Administrator
          </p>
        </div>
      </div>

      {/* Grid of panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        
        {/* User Profile Details */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '1.75rem',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            👤 Profile Details
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', fontWeight: 600 }}>Email Address</span>
              <div style={{ fontSize: '0.9rem', fontWeight: 500, marginTop: '0.2rem', wordBreak: 'break-all' }}>{userEmail}</div>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', fontWeight: 600 }}>Workspace Domain</span>
              <div style={{ fontSize: '0.9rem', fontWeight: 500, marginTop: '0.2rem' }}>{tenantCode}</div>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', fontWeight: 600 }}>System Roles</span>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.3rem' }}>
                <span style={{
                  backgroundColor: '#eff6ff',
                  color: '#2563eb',
                  padding: '0.25rem 0.6rem',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 600
                }}>Administrator</span>
              </div>
            </div>
          </div>
        </div>

        {/* About Geeksman OS */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '1.75rem',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            ℹ️ About Geeksman OS
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', fontWeight: 600 }}>Product Name</span>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1e3a8a', marginTop: '0.2rem' }}>Geeksman OS Enterprise</div>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', fontWeight: 600 }}>Description</span>
              <div style={{ fontSize: '0.8rem', color: '#4b5563', marginTop: '0.2rem', lineHeight: '1.45' }}>
                A premium desktop shell and web client interface providing unified, real-time enterprise app navigation.
              </div>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', fontWeight: 600 }}>Platform Target</span>
              <div style={{ fontSize: '0.85rem', fontWeight: 500, marginTop: '0.2rem' }}>
                {window.wails ? '🖥️ Desktop Shell Application' : '🌐 Progressive Web App (PWA)'}
              </div>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', fontWeight: 600 }}>Copyright</span>
              <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.2rem' }}>
                © 2026 Geeksman Enterprise.
              </div>
            </div>
          </div>
        </div>

        {/* System & Update details */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '1.75rem',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              ⚙️ System & Updates
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#6b7280', fontWeight: 600 }}>Current Version</span>
                <div style={{ fontSize: '0.9rem', fontWeight: 500, marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span>{appVersion}</span>
                  <span style={{
                    backgroundColor: '#def7ec',
                    color: '#03543f',
                    padding: '0.1rem 0.4rem',
                    borderRadius: '4px',
                    fontSize: '0.7rem',
                    fontWeight: 600
                  }}>Stable</span>
                </div>
              </div>

              {/* Updates result display */}
              {updatesEnabled ? (
                <>
                  {checking && (
                    <div
                      aria-busy="true"
                      style={{
                        height: '38px',
                        borderRadius: '8px',
                        background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
                      }}
                    />
                  )}
                  {error && (
                    <div style={{ color: '#ef4444', fontSize: '0.85rem', backgroundColor: '#fef2f2', padding: '0.75rem', borderRadius: '8px' }}>
                      {error}
                    </div>
                  )}
                  {updateResult && (
                    <div style={{
                      padding: '1rem',
                      borderRadius: '8px',
                      backgroundColor: updateResult.update_available ? '#eff6ff' : '#f0fdf4',
                      border: updateResult.update_available ? '1px solid #bfdbfe' : '1px solid #bbf7d0'
                    }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: updateResult.update_available ? '#1e40af' : '#166534' }}>
                        {updateResult.update_available ? '🚀 Update Available!' : '✅ Up to Date'}
                      </div>
                      <div style={{ fontSize: '0.8rem', marginTop: '0.25rem', color: '#4b5563' }}>
                        {updateResult.update_available ? (
                          <div>
                            <div>Version <strong>{updateResult.latest_version}</strong> is available.</div>
                            {updateResult.release_notes && (
                              <div style={{
                                marginTop: '0.5rem',
                                padding: '0.5rem',
                                background: '#ffffff',
                                borderRadius: '4px',
                                maxHeight: '80px',
                                overflowY: 'auto',
                                fontFamily: 'monospace',
                                fontSize: '0.75rem'
                              }}>
                                {updateResult.release_notes}
                              </div>
                            )}
                            <div style={{ marginTop: '0.5rem' }}>
                              <a
                                href={updateResult.release_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  color: '#2563eb',
                                  fontWeight: 600,
                                  textDecoration: 'underline'
                                }}
                              >
                                View release on GitHub
                              </a>
                            </div>
                          </div>
                        ) : (
                          'You are running the latest version of Geeksman OS.'
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  backgroundColor: '#f3f4f6',
                  border: '1px solid #e5e7eb',
                  fontSize: '0.85rem',
                  color: '#4b5563',
                  fontStyle: 'italic',
                  textAlign: 'center'
                }}>
                  Automatic updates are disabled in this environment.
                </div>
              )}
            </div>
          </div>

          {updatesEnabled && (
            <button
              onClick={handleCheckUpdates}
              disabled={checking}
              style={{
                marginTop: '1.5rem',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '0.6rem 1.2rem',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: checking ? 'not-allowed' : 'pointer',
                opacity: checking ? 0.7 : 1,
                transition: 'background-color 0.2s',
                width: '100%'
              }}
              onMouseEnter={(e) => { if (!checking) e.currentTarget.style.backgroundColor = '#1d4ed8'; }}
              onMouseLeave={(e) => { if (!checking) e.currentTarget.style.backgroundColor = '#2563eb'; }}
            >
              {checking ? 'Checking...' : '🔄 Check for Updates'}
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
