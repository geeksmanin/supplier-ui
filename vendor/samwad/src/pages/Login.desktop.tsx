import React, { useState } from 'react';
import { WorkspacePill, GalaxyLoader, LoginVersionFooter } from '@geeksman/core-ui';
import { Mail, Lock } from 'lucide-react';
import { SamvadLogo } from '../components/SamvadLogo';
import { styles } from './Login.desktop.styles';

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
  onOpenWorkspaceModal,
  onWorkspaceChange,
  onSubmit,
}) => {
  const [logoError, setLogoError] = useState(false);

  const resolvedLogo =
    !logoError && (
      workspaceLogo ||
      (window as any).currentTenantConfig?.logo_url ||
      undefined
    );

  return (
    <div style={styles.container}>
      <style>{`
        .samwad-login-input {
          width: 100%;
          padding: 0.75rem 0.95rem 0.75rem 2.65rem;
          background-color: #ffffff;
          border: 1.5px solid #cbd5e1;
          border-radius: 10px;
          font-size: 0.9rem;
          color: #0f172a;
          caret-color: #008069;
          outline: none;
          box-sizing: border-box;
          transition: all 0.15s ease;
        }
        .samwad-login-input:focus {
          border-color: #008069;
          box-shadow: 0 0 0 3px rgba(0, 128, 105, 0.15);
        }
        .samwad-submit-btn {
          width: 100%;
          padding: 0.8rem;
          border-radius: 10px;
          font-size: 0.925rem;
          font-weight: 700;
          color: #ffffff;
          background: linear-gradient(135deg, #008069 0%, #075e54 100%);
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: all 0.15s ease;
          box-shadow: 0 4px 12px rgba(0, 128, 105, 0.25);
        }
        .samwad-submit-btn:hover {
          filter: brightness(1.05);
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(0, 128, 105, 0.35);
        }
        .samwad-submit-btn:active {
          transform: translateY(0);
        }
        .samwad-submit-btn:disabled {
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
        {/* Left Half: Pure Ongoing Geeksman Dome Particle Loader on Green WhatsApp Background */}
        <div style={styles.leftPane}>
          <GalaxyLoader fullscreen={false} theme="green" backgroundColor="transparent" />
        </div>

        {/* Right Half: Credentials & Login Information */}
        <div style={styles.rightPane}>
          <div style={styles.formContent}>
            {/* Header: Logo & Branding (No "Staff Operations Sign In" text) */}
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
                  <SamvadLogo size={42} />
                )}
              </div>
              <h1 style={styles.title}>
                संवाद <span style={{ fontSize: '1.35rem', fontWeight: 600, color: '#008069' }}>Samwad</span>
              </h1>
              <p style={styles.subtitle}>Enterprise WhatsApp Operations &amp; Dispatch Console</p>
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
              {/* Workspace Indicator directly above Email field */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.25rem' }}>
                <WorkspacePill
                  workspaceCode={activeWorkspace}
                  workspaceName={workspaceName}
                  onChangeClick={onOpenWorkspaceModal}
                  onWorkspaceChange={onWorkspaceChange}
                  variant="light"
                />
              </div>

              <div>
                <label style={styles.label}>Email Address or Mobile</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} color="#64748b" style={styles.inputIcon} />
                  <input
                    type="text"
                    required
                    autoFocus
                    className="samwad-login-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. staff@company.com"
                    id="samwad-desktop-email"
                  />
                </div>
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
                <div style={{ position: 'relative' }}>
                  <Lock size={16} color="#64748b" style={styles.inputIcon} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="samwad-login-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    id="samwad-desktop-password"
                    style={{ paddingRight: '2.5rem' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email || !password}
                className="samwad-submit-btn"
                id="samwad-desktop-login-btn"
                style={{ marginTop: '0.35rem' }}
              >
                {loading ? 'Authenticating...' : `Sign In to ${(activeWorkspace || 'Workspace').toUpperCase()}`}
              </button>
            </form>

            <div style={styles.footer}>
              {onOpenWorkspaceModal && (
                <button
                  type="button"
                  onClick={onOpenWorkspaceModal}
                  style={styles.changeWorkspaceBtn}
                >
                  Change Workspace
                </button>
              )}
              <div style={{ marginTop: onOpenWorkspaceModal ? '0.5rem' : '0', color: '#94a3b8' }}>
                Secured with end-to-end multi-tenant isolation
              </div>
              <LoginVersionFooter appName="Samvad" theme="light" style={{ marginTop: '12px' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

