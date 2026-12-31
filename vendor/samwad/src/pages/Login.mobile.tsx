import React from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { WorkspacePill, GalaxyLoader, LoginVersionFooter } from '@geeksman/core-ui';

export interface LoginMobileProps {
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
  onOpenWorkspaceModal?: () => void;
  onWorkspaceChange?: (newCode: string, metadata?: any) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const LoginMobile: React.FC<LoginMobileProps> = ({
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
  onOpenWorkspaceModal,
  onWorkspaceChange,
  onSubmit,
}) => {
  return (
    <div style={styles.pageContainer}>
      <style>{`
        @keyframes slideUpDrawer {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .samwad-mobile-drawer {
          animation: slideUpDrawer 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .samwad-input {
          width: 100%;
          padding: 0.95rem 1rem 0.95rem 2.85rem;
          background-color: #f8fafc;
          border: 1.5px solid #cbd5e1;
          border-radius: 14px;
          font-size: 0.975rem;
          color: #111b21;
          caret-color: #008069;
          outline: none;
          box-sizing: border-box;
          transition: all 0.2s ease;
        }
        .samwad-input:focus {
          border-color: #008069;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(0, 128, 105, 0.15);
        }
        .samwad-btn {
          width: 100%;
          padding: 1rem;
          border-radius: 14px;
          font-size: 1.025rem;
          font-weight: 700;
          color: #ffffff;
          background: linear-gradient(135deg, #008069 0%, #075e54 100%);
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          box-shadow: 0 8px 20px -3px rgba(0, 128, 105, 0.45);
          transition: transform 0.1s ease, box-shadow 0.2s ease;
        }
        .samwad-btn:active {
          transform: scale(0.99);
        }
      `}</style>

      {/* Top Hero / WhatsApp Branding with Galaxy Dome Particle Canvas */}
      <div
        style={{
          ...styles.topHero,
          padding: 0,
          flex: '1 1 auto',
          minHeight: '260px',
        }}
      >
        <div style={styles.loaderBackground}>
          <GalaxyLoader
            fullscreen={false}
            theme="green"
            backgroundColor="transparent"
            minHeight="260px"
          />
        </div>
      </div>

      {/* Bottom Drawer Form */}
      <div
        className="samwad-mobile-drawer"
        style={{
          ...styles.bottomDrawer,
          minHeight: 'auto',
          flex: '0 0 auto',
          padding: '1.75rem 1.5rem calc(2.25rem + env(safe-area-inset-bottom, 0px)) 1.5rem',
        }}
        id="samwad-login-drawer"
      >
        <div style={{ ...styles.drawerHandle, marginBottom: '1.25rem' }} />

        {/* Error Alert */}
        {error && (
          <div style={styles.errorBox}>
            <span style={styles.errorDot} />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={onSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}
        >
          {/* Workspace Pill directly above Email field */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.35rem' }}>
            <WorkspacePill
              workspaceCode={activeWorkspace}
              workspaceName={workspaceName}
              onChangeClick={onOpenWorkspaceModal}
              onWorkspaceChange={onWorkspaceChange}
              variant="light"
            />
          </div>

          <div>
            <label style={styles.fieldLabel}>
              Email Address or Mobile
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="#667781" style={styles.fieldIcon} />
              <input
                type="text"
                required
                placeholder="staff@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="samwad-input"
                id="samwad-email-input"
              />
            </div>
          </div>

          <div>
            <label style={styles.fieldLabel}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="#667781" style={styles.fieldIcon} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="samwad-input"
                id="samwad-password-input"
                style={{ paddingRight: '2.75rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
              >
                {showPassword ? <EyeOff size={18} color="#667781" /> : <Eye size={18} color="#667781" />}
              </button>
            </div>
          </div>

          <div style={{ marginTop: '0.5rem' }}>
            <button
              type="submit"
              disabled={loading}
              className="samwad-btn"
              id="samwad-login-btn"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In to {(activeWorkspace || 'Workspace').toUpperCase()}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </form>

        {onOpenWorkspaceModal && (
          <div style={{ marginTop: '0.85rem', textAlign: 'center' }}>
            <button
              type="button"
              onClick={onOpenWorkspaceModal}
              style={{
                background: 'none',
                border: 'none',
                color: '#008069',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                textDecoration: 'underline',
                padding: 0,
              }}
            >
              Change Workspace
            </button>
          </div>
        )}

        <div style={{ ...styles.footerNote, marginTop: '1.25rem' }}>
          <ShieldCheck size={14} color="#008069" />
          <span>Restricted to Authorized Personnel</span>
        </div>

        <LoginVersionFooter appName="Samvad" theme="light" style={{ marginTop: '12px' }} />
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  pageContainer: {
    height: '100dvh',
    minHeight: '100dvh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    backgroundColor: '#008069',
    backgroundImage: 'linear-gradient(180deg, #008069 0%, #075E54 100%)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    boxSizing: 'border-box',
    position: 'relative',
    overflowY: 'auto',
    overflowX: 'hidden',
    WebkitOverflowScrolling: 'touch',
  },
  topHero: {
    flex: '0 1 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1.25rem 1.25rem 0.5rem 1.25rem',
    textAlign: 'center',
    color: '#ffffff',
    position: 'relative',
    overflow: 'hidden',
    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
  },
  loaderBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    overflow: 'hidden',
    pointerEvents: 'none',
    opacity: 0.85,
  },
  bottomDrawer: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: '32px',
    borderTopRightRadius: '32px',
    boxSizing: 'border-box',
    boxShadow: '0 -15px 40px rgba(0, 0, 0, 0.18)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
  },
  drawerHandle: {
    width: '44px',
    height: '5px',
    backgroundColor: '#cbd5e1',
    borderRadius: '3px',
    margin: '0 auto 0.85rem auto',
    flexShrink: 0,
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '10px',
    padding: '0.65rem 0.85rem',
    color: '#b91c1c',
    fontSize: '0.825rem',
    fontWeight: 600,
    marginBottom: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  errorDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#ef4444',
    flexShrink: 0,
  },
  fieldLabel: {
    display: 'block',
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '0.3rem',
  },
  fieldIcon: {
    position: 'absolute',
    left: '0.9rem',
    top: '50%',
    transform: 'translateY(-50%)',
  },
  eyeBtn: {
    position: 'absolute',
    right: '0.75rem',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    padding: '0.25rem',
    cursor: 'pointer',
  },
  footerNote: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    fontSize: '0.75rem',
    color: '#667781',
  },
};
