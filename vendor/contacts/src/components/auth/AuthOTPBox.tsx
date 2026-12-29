import React from 'react';
import { Smartphone, KeyRound } from 'lucide-react';
import type { CustomerLoginViewProps } from './UnifiedAuthCard.types';
import type { createAuthCardStyles } from './UnifiedAuthCard.styles';

interface AuthOTPBoxProps {
  auth: CustomerLoginViewProps;
  styles: ReturnType<typeof createAuthCardStyles>;
  accent: string;
  phoneInputId: string;
  sendBtnId: string;
  otpInputId: string;
  verifyBtnId: string;
  verifyLabel: string;
  onVerifySubmit: (e: React.FormEvent) => Promise<void>;
}

export const AuthOTPBox: React.FC<AuthOTPBoxProps> = ({
  auth,
  styles,
  accent,
  phoneInputId,
  sendBtnId,
  otpInputId,
  verifyBtnId,
  verifyLabel,
  onVerifySubmit,
}) => {
  const sendDisabled =
    auth.loading || auth.resendCountdown > 0 || auth.phone.replace(/\D/g, '').length < 10;

  return (
    <form onSubmit={onVerifySubmit} className="unified-auth-col">
      <div>
        <label style={styles.label}>Mobile Number (OTP)</label>
        <div className="unified-auth-row">
          <div className="unified-auth-rel-flex">
            <Smartphone size={15} color="#64748b" style={styles.icon} />
            <input
              id={phoneInputId}
              type="tel"
              className="unified-auth-input"
              style={styles.input}
              value={auth.phone}
              onChange={(e) => {
                auth.setPhone(e.target.value);
                if (auth.otpSent) auth.onResetOTPState();
              }}
              placeholder="e.g. 9876543210"
            />
          </div>
          <button
            type="button"
            id={sendBtnId}
            disabled={sendDisabled}
            onClick={auth.onSendOTP}
            className="unified-auth-otp-send-btn"
            style={{
              borderColor: accent,
              backgroundColor: auth.otpSent ? '#f8fafc' : `${accent}12`,
              color: accent,
              opacity: sendDisabled ? 0.55 : 1,
              cursor: sendDisabled ? 'not-allowed' : 'pointer',
            }}
          >
            {auth.otpSent
              ? auth.resendCountdown > 0
                ? `Resend (${auth.resendCountdown}s)`
                : 'Resend OTP'
              : 'Send OTP'}
          </button>
        </div>
      </div>

      {auth.otpSent && (
        <div style={styles.otpBox}>
          <div className="unified-auth-otp-hint">
            Enter 6-digit OTP sent via {(auth.otpChannel || 'SMS').toUpperCase()}
          </div>
          <div className="unified-auth-row">
            <div className="unified-auth-rel-flex">
              <KeyRound size={15} color="#15803d" style={styles.icon} />
              <input
                id={otpInputId}
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="unified-auth-input unified-auth-otp-input"
                style={styles.input}
                value={auth.otp}
                onChange={(e) => auth.setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
              />
            </div>
            <button
              type="submit"
              id={verifyBtnId}
              disabled={auth.loading || auth.otp.length < 4}
              style={{
                ...styles.primaryBtn,
                width: 'auto',
                padding: '0.68rem 1rem',
                fontSize: '0.8rem',
                opacity: auth.loading || auth.otp.length < 4 ? 0.55 : 1,
              }}
            >
              {verifyLabel}
            </button>
          </div>
        </div>
      )}
    </form>
  );
};
