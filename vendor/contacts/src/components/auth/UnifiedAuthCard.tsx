import React, { useState } from 'react';
import { WorkspacePill, LoginVersionFooter } from '@geeksman/core-ui';
import { CustomerPasswordStep, CustomerSwitchToPasswordBtn } from './CustomerPasswordStep';
import { Mail, Lock, ShieldCheck, ArrowLeft, CheckCircle2, ArrowRight } from 'lucide-react';
import type { CustomerLoginViewProps } from './UnifiedAuthCard.types';
import { createAuthCardStyles } from './UnifiedAuthCard.styles';
import { AuthOTPBox } from './AuthOTPBox';
import { AuthSignupForm } from './AuthSignupForm';

interface UnifiedAuthCardProps {
  auth: CustomerLoginViewProps;
  variant: 'desktop' | 'mobile';
  showHeader?: boolean;
}

export const UnifiedAuthCard: React.FC<UnifiedAuthCardProps> = ({
  auth,
  variant,
  showHeader = true,
}) => {
  const [logoError, setLogoError] = useState(false);
  const displayLogo = !logoError ? auth.resolvedLogo : undefined;
  const accent = auth.accentColor || '#047857';
  const isMobile = variant === 'mobile';
  const styles = createAuthCardStyles(accent, auth.isCustomTheme, auth.loading);

  const emailId = isMobile ? 'customer-mobile-email' : 'customer-desktop-email';
  const pwdId = isMobile ? 'customer-mobile-password' : 'customer-desktop-password';
  const loginBtnId = isMobile ? 'customer-mobile-login-btn' : 'customer-desktop-login-btn';

  return (
    <div className="unified-auth-root">
      <style>{`
        .unified-auth-root { width: 100%; }
        .unified-auth-col { display: flex; flex-direction: column; gap: 0.72rem; }
        .unified-auth-row { display: flex; gap: 0.5rem; align-items: center; }
        .unified-auth-rel { position: relative; }
        .unified-auth-rel-flex { position: relative; flex: 1; }
        .unified-auth-grid-org { display: grid; grid-template-columns: 1.2fr 1fr; gap: 0.6rem; }
        .unified-auth-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; }
        .unified-auth-pwd-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.28rem; }
        .unified-auth-link-btn { background: none; border: none; font-size: 0.74rem; font-weight: 600; cursor: pointer; padding: 0; }
        .unified-auth-otp-send-btn { padding: 0.68rem 0.9rem; border-radius: 10px; border: 1.5px solid; font-size: 0.78rem; font-weight: 700; white-space: nowrap; }
        .unified-auth-otp-hint { font-size: 0.74rem; color: #166534; font-weight: 600; }
        .unified-auth-otp-input { background-color: #ffffff !important; letter-spacing: 0.18em; font-weight: 700; }
        .unified-auth-verified-tag { margin-left: auto; font-size: 0.7rem; font-weight: 600; }
        .unified-auth-terms { display: flex; align-items: center; gap: 0.45rem; font-size: 0.76rem; color: #475569; cursor: pointer; }
        .unified-auth-divider { display: flex; align-items: center; gap: 0.6rem; margin: 0.1rem 0; }
        .unified-auth-divider-line { flex: 1; height: 1px; background-color: #e2e8f0; }
        .unified-auth-divider-text { font-size: 0.7rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; }
        .unified-auth-mode-btn { padding: 0.5rem 0.75rem; border-radius: 8px; border: none; font-size: 0.82rem; font-weight: 700; cursor: pointer; }
        .unified-auth-input:focus { background-color: #ffffff !important; border-color: ${accent} !important; box-shadow: 0 0 0 3px ${accent}22 !important; }
      `}</style>

      {showHeader && (
        <div style={{ textAlign: 'center', marginBottom: '0.95rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.45rem' }}>
            {displayLogo ? (
              <img
                src={displayLogo}
                alt="Logo"
                style={{ maxHeight: '42px', maxWidth: '120px', objectFit: 'contain' }}
                onError={() => {
                  if (!logoError) setLogoError(true);
                }}
              />
            ) : (
              <div style={{ width: '42px', height: '42px', borderRadius: '11px', backgroundColor: accent, color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 800 }}>
                {(auth.brandingName || 'S').charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
            Login or Sign Up
          </h1>
          <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.2rem', marginBottom: 0 }}>
            Access your account or create a new one in seconds.
          </p>
        </div>
      )}

      {!auth.lockWorkspace && (
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
          <WorkspacePill workspaceCode={auth.workspaceCode} workspaceName={auth.workspaceName} onWorkspaceChange={auth.onWorkspaceChange} variant="light" />
        </div>
      )}

      {auth.flowStep !== 'identify' && auth.flowStep !== 'forgot' && (
        <div style={styles.identifierPill}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {auth.email}
          </span>
          <button type="button" id="customer-change-identifier-btn" onClick={auth.onChangeIdentifier} className="unified-auth-link-btn" style={{ color: accent, flexShrink: 0 }}>
            Change
          </button>
        </div>
      )}

      {auth.error && (
        <div style={styles.errorBanner}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#dc2626', flexShrink: 0 }} />
          <span style={{ flex: 1, fontSize: '0.78rem', color: '#b91c1c', fontWeight: 500 }}>{auth.error}</span>
        </div>
      )}

      {auth.infoMessage && (
        <div style={styles.infoBanner}>
          <CheckCircle2 size={15} color="#059669" style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, fontSize: '0.78rem', color: '#065f46', fontWeight: 500 }}>{auth.infoMessage}</span>
        </div>
      )}

      {auth.flowStep === 'identify' && (
        <form onSubmit={auth.onIdentifySubmit} className="unified-auth-col">
          <div>
            <label style={styles.label}>Email, Mobile Number, or Customer ID</label>
            <div className="unified-auth-rel">
              <Mail size={15} color="#64748b" style={styles.icon} />
              <input
                id={emailId}
                type="text"
                required
                autoFocus
                className="unified-auth-input"
                style={styles.input}
                value={auth.email}
                onChange={(e) => auth.setEmail(e.target.value)}
                placeholder="e.g. customer@example.com or mobile"
              />
            </div>
          </div>

          <button
            type="submit"
            id="customer-identify-continue-btn"
            disabled={auth.loading || !auth.email.trim()}
            style={{ ...styles.primaryBtn, opacity: auth.loading || !auth.email.trim() ? 0.65 : 1 }}
          >
            <span>{auth.loading ? 'Checking...' : 'Continue'}</span>
            <ArrowRight size={16} />
          </button>
        </form>
      )}

      {auth.flowStep === 'authenticate' && (
        <div className="unified-auth-col">
          {auth.loginMethod === 'password' && auth.authPolicy.allow_password_login ? (
            <CustomerPasswordStep
              pwdId={pwdId}
              loginBtnId={loginBtnId}
              password={auth.password}
              setPassword={auth.setPassword}
              showPassword={auth.showPassword}
              setShowPassword={auth.setShowPassword}
              loading={auth.loading}
              lockWorkspace={auth.lockWorkspace}
              workspaceCode={auth.workspaceCode}
              accent={accent}
              allowOTPLogin={auth.authPolicy.allow_otp_login}
              maskedPhone={auth.identifyResult?.masked_phone}
              onSubmit={auth.onSubmit}
              onForgotPassword={() => auth.setAuthMode('forgot')}
              onSwitchToOTP={() => auth.setLoginMethod('otp')}
              styles={styles}
            />
          ) : (
            <div className="unified-auth-col">
              {auth.identifyResult?.masked_phone && !auth.phone && (
                <div style={{ fontSize: '0.76rem', color: '#475569' }}>
                  Registered mobile on file: <strong>{auth.identifyResult.masked_phone}</strong>
                </div>
              )}
              <AuthOTPBox
                auth={auth}
                styles={styles}
                accent={accent}
                phoneInputId="customer-otp-phone"
                sendBtnId="customer-send-otp-btn"
                otpInputId="customer-otp-code"
                verifyBtnId="customer-verify-otp-login-btn"
                verifyLabel="Verify & Login"
                onVerifySubmit={auth.onVerifyOTPLogin}
              />
              {auth.authPolicy.allow_password_login && auth.identifyResult?.has_password && (
                <CustomerSwitchToPasswordBtn onClick={() => auth.setLoginMethod('password')} style={styles.switchMethodBtn} />
              )}
            </div>
          )}
        </div>
      )}

      {auth.flowStep === 'signup' && auth.signupStep === 'verify_phone' && (
        <div className="unified-auth-col">
          <div style={{ fontSize: '0.78rem', color: '#475569' }}>
            Verify your mobile number via OTP to create your customer account.
          </div>
          <AuthOTPBox
            auth={auth}
            styles={styles}
            accent={accent}
            phoneInputId="customer-signup-phone"
            sendBtnId="customer-signup-send-otp-btn"
            otpInputId="customer-signup-otp-code"
            verifyBtnId="customer-signup-verify-btn"
            verifyLabel="Verify & Continue"
            onVerifySubmit={auth.onVerifySignupOTP}
          />
        </div>
      )}

      {auth.flowStep === 'signup' && auth.signupStep === 'details' && (
        <AuthSignupForm auth={auth} styles={styles} accent={accent} isMobile={isMobile} />
      )}

      {auth.flowStep === 'forgot' && (
        <div className="unified-auth-col">
          <button type="button" id="customer-back-to-login-btn" onClick={() => auth.setAuthMode('login')} className="unified-auth-link-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: accent, alignSelf: 'flex-start' }}>
            <ArrowLeft size={15} />
            <span>Back to Login</span>
          </button>

          {auth.forgotStep === 'verify_phone' ? (
            <AuthOTPBox
              auth={auth}
              styles={styles}
              accent={accent}
              phoneInputId="customer-forgot-phone"
              sendBtnId="customer-forgot-send-otp-btn"
              otpInputId="customer-forgot-otp-code"
              verifyBtnId="customer-forgot-verify-btn"
              verifyLabel="Verify OTP"
              onVerifySubmit={auth.onVerifyForgotOTP}
            />
          ) : (
            <form onSubmit={auth.onResetPassword} className="unified-auth-col">
              <div>
                <label style={styles.label}>New Password *</label>
                <div className="unified-auth-rel">
                  <Lock size={15} color="#64748b" style={styles.icon} />
                  <input id="customer-reset-password" type="password" required minLength={6} className="unified-auth-input" style={styles.input} value={auth.resetNewPassword} onChange={(e) => auth.setResetNewPassword(e.target.value)} placeholder="Enter new password" />
                </div>
              </div>
              <div>
                <label style={styles.label}>Confirm New Password *</label>
                <div className="unified-auth-rel">
                  <Lock size={15} color="#64748b" style={styles.icon} />
                  <input id="customer-reset-confirm-password" type="password" required minLength={6} className="unified-auth-input" style={styles.input} value={auth.resetConfirmPassword} onChange={(e) => auth.setResetConfirmPassword(e.target.value)} placeholder="Confirm new password" />
                </div>
              </div>
              <button type="submit" id="customer-reset-submit-btn" disabled={auth.loading} style={styles.primaryBtn}>
                <span>{auth.loading ? 'Updating Password...' : 'Reset Password'}</span>
              </button>
            </form>
          )}
        </div>
      )}

      {!auth.embedMode && (
        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          {!auth.lockWorkspace && (
            <div style={{ color: '#64748b', fontSize: '0.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
              <ShieldCheck size={13} color="#059669" />
              <span>Secured with end-to-end multi-tenant isolation</span>
            </div>
          )}
          <LoginVersionFooter appName={auth.brandingName || 'Customer Portal'} theme="light" style={{ marginTop: '8px' }} />
        </div>
      )}
    </div>
  );
};
