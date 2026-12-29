import React, { useState } from 'react';
import { WorkspacePill, GalaxyLoader } from '@geeksman/core-ui';
import { desktopStyles as styles } from './Login.styles';

export interface LoginDesktopProps {
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  showPassword: boolean;
  setShowPassword: (val: boolean) => void;
  loading: boolean;
  error: string | null;
  activeWorkspace: string;
  workspaceName?: string;
  workspaceLogo?: string;
  brandingName?: string;
  themeColor?: string;
  accentColor?: string;
  lockWorkspace?: boolean;
  embedMode?: boolean;
  onOpenWorkspaceModal?: () => void;
  onWorkspaceChange?: (newCode: string, metadata?: any) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const LoginDesktop: React.FC<LoginDesktopProps> = ({
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  loading,
  error,
  activeWorkspace,
  workspaceName,
  workspaceLogo,
  brandingName = 'Geeksman OS',
  themeColor,
  accentColor: rawAccentColor,
  lockWorkspace,
  embedMode,
  onOpenWorkspaceModal,
  onWorkspaceChange,
  onSubmit,
}) => {
  const [logoError, setLogoError] = useState(false);
  const accentColor = rawAccentColor || '#2563eb';
  const resolvedLogo = !logoError && (workspaceLogo || '/logo.png');

  return (
    <div style={styles.container}>
      <style>{`
        .erp-login-input {
          width: 100%;
          padding: 0.75rem 0.95rem;
          background-color: #ffffff;
          border: 1.5px solid #cbd5e1;
          border-radius: 10px;
          font-size: 0.9rem;
          color: #0f172a;
          outline: none;
          box-sizing: border-box;
          transition: all 0.15s ease;
        }
        .erp-login-input:focus {
          border-color: ${accentColor};
          box-shadow: 0 0 0 3px ${accentColor}26;
        }
        .erp-submit-btn {
          width: 100%;
          padding: 0.8rem;
          border-radius: 10px;
          font-size: 0.925rem;
          font-weight: 700;
          color: #ffffff;
          background-color: ${themeColor || '#0f172a'};
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: all 0.15s ease;
          box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.1);
        }
        .erp-submit-btn:hover {
          background-color: #1e293b;
          transform: translateY(-1px);
          box-shadow: 0 6px 10px -1px rgba(15, 23, 42, 0.15);
        }
        .erp-submit-btn:active {
          transform: translateY(0);
        }
        .erp-submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }
        input:-webkit-autofill,
        input:-webkit-autofill:hover, 
        input:-webkit-autofill:focus, 
        input:-webkit-autofill:active {
          -webkit-text-fill-color: #0f172a !important;
          -webkit-box-shadow: 0 0 0 1000px #ffffff inset !important;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>

      {/* Centered Dual-Pane Card Box */}
      <div style={styles.cardBox}>
        {/* Left Half: Credentials & Login Information */}
        <div style={styles.leftPane}>
          <div style={styles.formContent}>
            {/* Header: Logo & Branding */}
            <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
              <div style={styles.brandIconWrapper}>
                {resolvedLogo ? (
                  <img
                    src={resolvedLogo}
                    alt="Logo"
                    style={styles.brandLogoImg}
                    onError={() => {
                      if (!logoError) setLogoError(true);
                    }}
                  />
                ) : (
                  <img
                    src="/logo.png"
                    alt="Geeksman Logo"
                    style={styles.brandLogoImg}
                    onError={(e) => {
                      (e.currentTarget as HTMLElement).style.display = 'none';
                    }}
                  />
                )}
              </div>
              <h1 style={styles.title}>{brandingName}</h1>
              <p style={styles.subtitle}>Sign in to continue</p>
            </div>

            {error && (
              <div style={styles.errorAlert}>
                <span style={styles.errorDot} />
                <span style={{ flex: 1, fontSize: '0.8rem', color: '#b91c1c', fontWeight: 500 }}>
                  {error}
                </span>
              </div>
            )}

            <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Workspace Indicator directly above Email field (hidden when white-labelled/locked) */}
              {!lockWorkspace && (
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.25rem' }}>
                  <WorkspacePill
                    workspaceCode={activeWorkspace}
                    workspaceName={workspaceName}
                    onChangeClick={onOpenWorkspaceModal}
                    onWorkspaceChange={onWorkspaceChange}
                    variant="light"
                  />
                </div>
              )}

              <div>
                <label style={styles.label}>Email Address or Mobile</label>
                <input
                  type="text"
                  required
                  autoFocus
                  className="erp-login-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. admin@company.com"
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <label style={styles.label}>Password</label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={styles.togglePasswordBtn}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="erp-login-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !email || !password}
                className="erp-submit-btn"
                style={{ marginTop: '0.35rem' }}
              >
                {loading ? 'Authenticating...' : 'Sign In'}
              </button>
            </form>

            {!embedMode && !lockWorkspace && (
              <div style={styles.footer}>
                <span>Secured with end-to-end multi-tenant isolation</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Half: Pure Ongoing Geeksman Dome Particle Loader with Light Theme */}
        <div style={styles.rightPane}>
          <GalaxyLoader fullscreen={false} theme="light" />
        </div>
      </div>
    </div>
  );
};
