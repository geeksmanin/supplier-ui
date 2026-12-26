import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useSupplierLogin } from '../hooks/useSupplierLogin';
import { styles } from './Login.styles';

export const Login: React.FC = () => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const {
    versionModalOpen,
    setVersionModalOpen,
    versionData,
    copied,
    showVersionInfo,
    handleCopy,
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    handleLogin,
  } = useSupplierLogin();

  return (
    <div style={styles.pageContainer}>
      {/* Left Pane: Calm Deep Blue/Indigo Visuals */}
      {!isMobile && (
        <div style={styles.leftPane}>
          <div onClick={showVersionInfo} title="Click to view version info" style={{ ...styles.logoBadge, cursor: 'pointer' }}>
            <img src="/geeksman-side-logo.png" alt="Geeksman Logo" style={{ height: '36px', objectFit: 'contain' }} />
          </div>

          {/* Dynamic Abstract Art using SVG */}
          <div style={styles.visualWrapper}>
            <svg width="100%" height="100%" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg" style={styles.svgArt}>
              {/* Defs for gradients & filters */}
              <defs>
                <radialGradient id="indigoGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="blueTealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="50%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
                <filter id="blurFilter" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="40" />
                </filter>
              </defs>

              {/* Glowing background blob */}
              <circle cx="200" cy="200" r="160" fill="url(#indigoGlow)" filter="url(#blurFilter)" />
              
              {/* Geometric orbital paths */}
              <circle cx="200" cy="200" r="120" stroke="rgba(99, 102, 241, 0.15)" strokeWidth="1.5" strokeDasharray="5 5" />
              <circle cx="200" cy="200" r="90" stroke="rgba(6, 182, 212, 0.2)" strokeWidth="2" />
              <circle cx="200" cy="200" r="60" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />

              {/* Dynamic floating nodes */}
              <circle cx="110" cy="140" r="16" fill="url(#blueTealGrad)" style={{ filter: 'drop-shadow(0 8px 16px rgba(59,130,246,0.3))' }} />
              <circle cx="290" cy="260" r="28" fill="url(#blueTealGrad)" style={{ filter: 'drop-shadow(0 12px 24px rgba(6,182,212,0.4))' }} />
              <circle cx="260" cy="120" r="10" fill="#3b82f6" opacity="0.8" />
              <circle cx="140" cy="280" r="8" fill="#06b6d4" opacity="0.6" />

              {/* Connecting network lines */}
              <line x1="110" y1="140" x2="260" y2="120" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1.5" />
              <line x1="290" y1="260" x2="260" y2="120" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1.5" />
              <line x1="290" y1="260" x2="140" y2="280" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1.5" />
              <line x1="110" y1="140" x2="140" y2="280" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1.5" />
            </svg>
          </div>

          <div style={styles.leftFooter}>
            <h2 style={styles.visualTitle}>Supplier Portal</h2>
            <p style={styles.visualSubtitle}>Manage products, respond to RFQs, track purchase orders, and grow your business with Geeksman ERP.</p>
          </div>
        </div>
      )}

      {/* Right Pane: Glassmorphic Login Form */}
      <div style={styles.rightPane}>
        {/* Language selector on top right */}
        <div style={styles.topActionRow}>
          <div style={styles.langSelector}>
            <span>🇺🇸</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>English</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginLeft: '4px' }}>▼</span>
          </div>
        </div>

        <div style={styles.formCard}>
          <div style={styles.cardHeader}>
            <h1 style={styles.title}>Welcome back! 👋</h1>
            <p style={styles.subtitle}>Enter your login credentials to access the portal.</p>
          </div>

          {error && <div style={styles.errorBanner}>{error}</div>}

          <form onSubmit={handleLogin} style={styles.form}>
            {/* Email Field */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address / Username</label>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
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

            {/* Password Field */}
            <div style={styles.inputGroup}>
              <div style={styles.labelRow}>
                <label style={styles.label}>Password</label>
                <a href="#/login" style={styles.actionLink}>Forgot Password?</a>
              </div>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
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
                  <button 
                    onClick={handleCopy} 
                    style={styles.copyBtn}
                    title="Copy Hash"
                  >
                    {copied ? '✅' : '📋'}
                  </button>
                </div>
              </div>
              <div style={styles.metaRow}>
                <span style={styles.metaLabel}>Commit Message</span>
                <p style={styles.commitMsg}>{versionData.commit_message || 'N/A'}</p>
              </div>
              <div style={styles.metaRow}>
                <span style={styles.metaLabel}>Deployed At</span>
                <span style={styles.deployTime}>{new Date(versionData.deployed_at).toLocaleString()}</span>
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
};

