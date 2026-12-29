import React from 'react';
import { Lock, LogIn, Smartphone, KeyRound } from 'lucide-react';

export interface CustomerPasswordStepProps {
  pwdId: string;
  loginBtnId: string;
  password: string;
  setPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  loading: boolean;
  lockWorkspace?: boolean;
  workspaceCode: string;
  accent: string;
  allowOTPLogin: boolean;
  maskedPhone?: string;
  onSubmit: (e: React.FormEvent) => void;
  onForgotPassword: () => void;
  onSwitchToOTP: () => void;
  styles: {
    label: React.CSSProperties;
    icon: React.CSSProperties;
    input: React.CSSProperties;
    primaryBtn: React.CSSProperties;
    switchMethodBtn: React.CSSProperties;
  };
}

export const CustomerPasswordStep: React.FC<CustomerPasswordStepProps> = ({
  pwdId,
  loginBtnId,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  loading,
  lockWorkspace,
  workspaceCode,
  accent,
  allowOTPLogin,
  maskedPhone,
  onSubmit,
  onForgotPassword,
  onSwitchToOTP,
  styles,
}) => (
  <form onSubmit={onSubmit} className="unified-auth-col">
    <div>
      <div className="unified-auth-pwd-header">
        <label style={{ ...styles.label, marginBottom: 0 }}>Password</label>
        <div className="unified-auth-row">
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="unified-auth-link-btn" style={{ color: accent }}>
            {showPassword ? 'Hide' : 'Show'}
          </button>
          {allowOTPLogin && (
            <button type="button" id="customer-forgot-password-link" onClick={onForgotPassword} className="unified-auth-link-btn" style={{ color: '#64748b', textDecoration: 'underline' }}>
              Forgot Password?
            </button>
          )}
        </div>
      </div>
      <div className="unified-auth-rel">
        <Lock size={15} color="#64748b" style={styles.icon} />
        <input
          id={pwdId}
          type={showPassword ? 'text' : 'password'}
          required
          autoFocus
          className="unified-auth-input"
          style={{ ...styles.input, paddingRight: '2.5rem' }}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
        />
      </div>
    </div>

    <button
      type="submit"
      id={loginBtnId}
      disabled={loading || !password}
      style={{ ...styles.primaryBtn, opacity: loading || !password ? 0.65 : 1 }}
    >
      <LogIn size={16} />
      <span>{loading ? 'Authenticating...' : lockWorkspace ? 'Sign In' : `Sign In to ${(workspaceCode || 'platform').toUpperCase()}`}</span>
    </button>

    {allowOTPLogin && (
      <button type="button" id="customer-switch-to-otp-btn" onClick={onSwitchToOTP} style={styles.switchMethodBtn}>
        <Smartphone size={14} />
        <span>Use OTP instead{maskedPhone ? ` (${maskedPhone})` : ''}</span>
      </button>
    )}
  </form>
);

export interface CustomerSwitchToPasswordBtnProps {
  onClick: () => void;
  style: React.CSSProperties;
}

export const CustomerSwitchToPasswordBtn: React.FC<CustomerSwitchToPasswordBtnProps> = ({ onClick, style }) => (
  <button type="button" id="customer-switch-to-password-btn" onClick={onClick} style={style}>
    <KeyRound size={14} />
    <span>Use Password instead</span>
  </button>
);

