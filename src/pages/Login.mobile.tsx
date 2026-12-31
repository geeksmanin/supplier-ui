import React from 'react';
import type { PortalLoginViewProps } from '../hooks/usePortalLogin';
import { styles } from './Login.styles';

export const LoginMobile: React.FC<PortalLoginViewProps> = ({
  email,
  setEmail,
  password,
  setPassword,
  loading,
  error,
  versionModalOpen,
  setVersionModalOpen,
  versionData,
  copied,
  handleCopy,
  handleLogin,
}) => (
  <div style={styles.pageContainer}>
    <div style={styles.rightPane}>
      <div style={styles.formCard}>
        <div style={styles.cardHeader}>
          <h1 style={styles.title}>Welcome back! 👋</h1>
          <p style={styles.subtitle}>Enter your login credentials to access the portal.</p>
        </div>

        {error && <div style={styles.errorBanner}>{error}</div>}

        <form onSubmit={handleLogin} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address / Username</label>
            <div style={styles.inputWrapper}>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                required
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <div style={styles.labelRow}>
              <label style={styles.label}>Password</label>
              <a href="#/login" style={styles.actionLink}>Forgot Password?</a>
            </div>
            <div style={styles.inputWrapper}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={styles.input}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div style={styles.footerRow}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>New to our platform? </span>
          <a href="#/login" style={styles.signupLink}>Create an account</a>
        </div>
      </div>
    </div>

    {versionModalOpen && versionData && (
      <div style={styles.modalOverlay}>
        <div style={styles.modalCard}>
          <div style={styles.modalHeader}>
            <h3 style={styles.modalTitle}>🚀 System Version Details</h3>
            <button onClick={() => setVersionModalOpen(false)} style={styles.closeBtn}>×</button>
          </div>
          <div style={styles.modalBody}>
            <div style={styles.metaRow}>
              <span style={styles.metaLabel}>Commit Hash</span>
              <div style={styles.codeWrapper}>
                <code style={styles.codeText}>{versionData.commit_hash}</code>
                <button onClick={handleCopy} style={styles.copyBtn} title="Copy Hash">
                  {copied ? '✅' : '📋'}
                </button>
              </div>
            </div>
          </div>
          <div style={styles.modalFooter}>
            <button onClick={() => setVersionModalOpen(false)} style={styles.modalCloseBtn}>Close</button>
          </div>
        </div>
      </div>
    )}
  </div>
);
