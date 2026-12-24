import React from 'react';

export interface LoginOTPStateProps {
  allowPasswordLogin: boolean;
  allowOTPLogin: boolean;
  authMode: 'password' | 'otp';
  setAuthMode: (mode: 'password' | 'otp') => void;
  otpChannels: string[];
  selectedChannel: 'whatsapp' | 'sms';
  setSelectedChannel: (ch: 'whatsapp' | 'sms') => void;
  phone: string;
  setPhone: (p: string) => void;
  otpCode: string;
  setOtpCode: (c: string) => void;
  challengeId: string | null;
  resendCooldown: number;
  loading: boolean;
  themeColor?: string;
  onSendOTP: (e: React.FormEvent) => void;
  onVerifyOTP: (e: React.FormEvent) => void;
  onResetChallenge: () => void;
}

export const AuthModeSwitcher: React.FC<{
  allowPasswordLogin: boolean;
  allowOTPLogin: boolean;
  authMode: 'password' | 'otp';
  setAuthMode: (m: 'password' | 'otp') => void;
  themeColor?: string;
}> = ({ allowPasswordLogin, allowOTPLogin, authMode, setAuthMode, themeColor = 'var(--color-primary)' }) => {
  if (!allowOTPLogin || !allowPasswordLogin) return null;
  const tabStyle = (active: boolean): React.CSSProperties => ({
    flex: 1,
    padding: '0.55rem 0.75rem',
    fontSize: '0.82rem',
    fontWeight: active ? 700 : 600,
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    backgroundColor: active ? themeColor : 'transparent',
    color: active ? '#ffffff' : 'var(--color-text-secondary)',
  });
  return (
    <div
      style={{
        display: 'flex',
        gap: '4px',
        padding: '4px',
        borderRadius: '10px',
        border: '1px solid var(--color-border)',
        backgroundColor: 'var(--color-surface-alt, var(--color-surface))',
        marginBottom: '0.75rem',
      }}
    >
      <button id="btn-auth-mode-password" type="button" style={tabStyle(authMode === 'password')} onClick={() => setAuthMode('password')}>
        Password
      </button>
      <button id="btn-auth-mode-otp" type="button" style={tabStyle(authMode === 'otp')} onClick={() => setAuthMode('otp')}>
        Phone OTP
      </button>
    </div>
  );
};

export const LoginOTPPanel: React.FC<LoginOTPStateProps> = ({
  otpChannels,
  selectedChannel,
  setSelectedChannel,
  phone,
  setPhone,
  otpCode,
  setOtpCode,
  challengeId,
  resendCooldown,
  loading,
  themeColor = 'var(--color-primary)',
  onSendOTP,
  onVerifyOTP,
  onResetChallenge,
}) => {
  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.68rem 0.85rem',
    borderRadius: '10px',
    border: '1px solid var(--color-border)',
    fontSize: '0.92rem',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const primaryBtnStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.72rem 1rem',
    borderRadius: '10px',
    border: 'none',
    backgroundColor: themeColor,
    color: '#ffffff',
    fontWeight: 700,
    fontSize: '0.92rem',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.7 : 1,
  };

  return (
    <form onSubmit={challengeId ? onVerifyOTP : onSendOTP} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      {otpChannels.length > 1 && !challengeId && (
        <div>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
            Receive OTP via
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {otpChannels.map((ch) => {
              const active = selectedChannel === ch;
              return (
                <button
                  key={ch}
                  id={`btn-otp-channel-${ch}`}
                  type="button"
                  onClick={() => setSelectedChannel(ch as 'whatsapp' | 'sms')}
                  style={{
                    flex: 1,
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px',
                    border: active ? `2px solid ${themeColor}` : '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-surface)',
                    fontWeight: active ? 700 : 500,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  {ch === 'whatsapp' ? 'WhatsApp' : 'SMS'}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
          Mobile Number
        </label>
        <input
          id="otp-login-phone"
          type="tel"
          required
          disabled={Boolean(challengeId)}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="e.g. 9876543210"
          style={inputStyle}
        />
      </div>

      {challengeId && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Enter 6-Digit OTP</label>
            <button
              type="button"
              onClick={onResetChallenge}
              style={{ background: 'none', border: 'none', fontSize: '0.75rem', cursor: 'pointer', color: themeColor }}
            >
              Change number
            </button>
          </div>
          <input
            id="otp-login-code"
            type="text"
            inputMode="numeric"
            required
            autoFocus
            maxLength={6}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            placeholder="••••••"
            style={{ ...inputStyle, letterSpacing: '0.25em', textAlign: 'center', fontWeight: 700 }}
          />
        </div>
      )}

      <button id="btn-otp-submit" type="submit" disabled={loading} style={primaryBtnStyle}>
        {loading ? 'Please wait...' : challengeId ? 'Verify & Sign In' : `Send OTP via ${selectedChannel === 'whatsapp' ? 'WhatsApp' : 'SMS'}`}
      </button>

      {challengeId && (
        <button
          id="btn-otp-resend"
          type="button"
          disabled={loading || resendCooldown > 0}
          onClick={onSendOTP}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '0.8rem',
            cursor: resendCooldown > 0 ? 'default' : 'pointer',
            color: 'var(--color-text-muted)',
          }}
        >
          {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
        </button>
      )}
    </form>
  );
};
