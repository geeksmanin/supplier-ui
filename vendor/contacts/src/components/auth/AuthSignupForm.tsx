import React from 'react';
import { Mail, Lock, User, Building2, FileText, CheckCircle2, Smartphone } from 'lucide-react';
import type { CustomerLoginViewProps } from './UnifiedAuthCard.types';
import type { createAuthCardStyles } from './UnifiedAuthCard.styles';

interface AuthSignupFormProps {
  auth: CustomerLoginViewProps;
  styles: ReturnType<typeof createAuthCardStyles>;
  accent: string;
  isMobile: boolean;
}

export const AuthSignupForm: React.FC<AuthSignupFormProps> = ({
  auth,
  styles,
  accent,
  isMobile,
}) => (
  <form onSubmit={auth.onCompleteSignup} className="unified-auth-col">
    {auth.authPolicy.require_otp_on_signup || auth.isAutoRegistrationRedirect ? (
      <div>
        <label style={styles.label}>Verified Mobile Number</label>
        <div style={styles.verifiedBadge}>
          <CheckCircle2 size={16} color="#059669" />
          <span id="customer-verified-phone-readonly">{auth.verifiedPhone || auth.phone}</span>
          <span className="unified-auth-verified-tag">Verified</span>
        </div>
      </div>
    ) : (
      <div>
        <label style={styles.label}>Mobile Number *</label>
        <div className="unified-auth-rel">
          <Smartphone size={15} color="#64748b" style={styles.icon} />
          <input
            id="customer-signup-phone-direct"
            type="tel"
            required
            className="unified-auth-input"
            style={styles.input}
            value={auth.phone}
            onChange={(e) => auth.setPhone(e.target.value)}
            placeholder="e.g. 9876543210"
          />
        </div>
      </div>
    )}

    <div>
      <label style={styles.label}>Full Name *</label>
      <div className="unified-auth-rel">
        <User size={15} color="#64748b" style={styles.icon} />
        <input
          id="customer-signup-fullname"
          type="text"
          required
          className="unified-auth-input"
          style={styles.input}
          value={auth.fullName}
          onChange={(e) => auth.setFullName(e.target.value)}
          placeholder="e.g. Aarav Sharma"
        />
      </div>
    </div>

    <div>
      <label style={styles.label}>Email Address *</label>
      <div className="unified-auth-rel">
        <Mail size={15} color="#64748b" style={styles.icon} />
        <input
          id="customer-signup-email"
          type="email"
          required
          className="unified-auth-input"
          style={styles.input}
          value={auth.signupEmail}
          onChange={(e) => auth.setSignupEmail(e.target.value)}
          placeholder="you@company.com"
        />
      </div>
    </div>

    <div className={isMobile ? 'unified-auth-col' : 'unified-auth-grid-org'}>
      <div>
        <label style={styles.label}>Organisation Name</label>
        <div className="unified-auth-rel">
          <Building2 size={15} color="#64748b" style={styles.icon} />
          <input
            id="customer-signup-org"
            type="text"
            className="unified-auth-input"
            style={styles.input}
            value={auth.organisationName}
            onChange={(e) => auth.setOrganisationName(e.target.value)}
            placeholder="Business / Firm Name"
          />
        </div>
      </div>
      <div>
        <label style={styles.label}>GSTIN (Optional)</label>
        <div className="unified-auth-rel">
          <FileText size={15} color="#64748b" style={styles.icon} />
          <input
            id="customer-signup-gstin"
            type="text"
            maxLength={15}
            className="unified-auth-input"
            style={styles.input}
            value={auth.gstin}
            onChange={(e) => auth.setGstin(e.target.value.toUpperCase())}
            placeholder="27AABCU9603R1ZM"
          />
        </div>
      </div>
    </div>

    <div className={isMobile ? 'unified-auth-col' : 'unified-auth-grid-2'}>
      <div>
        <div className="unified-auth-pwd-header">
          <label style={styles.label}>Password *</label>
          <button
            type="button"
            onClick={() => auth.setShowSignupPassword(!auth.showSignupPassword)}
            className="unified-auth-link-btn"
            style={{ color: accent }}
          >
            {auth.showSignupPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        <div className="unified-auth-rel">
          <Lock size={15} color="#64748b" style={styles.icon} />
          <input
            id="customer-signup-password"
            type={auth.showSignupPassword ? 'text' : 'password'}
            required
            minLength={6}
            className="unified-auth-input"
            style={styles.input}
            value={auth.signupPassword}
            onChange={(e) => auth.setSignupPassword(e.target.value)}
            placeholder="Min 6 chars"
          />
        </div>
      </div>
      <div>
        <label style={styles.label}>Confirm Password *</label>
        <div className="unified-auth-rel">
          <Lock size={15} color="#64748b" style={styles.icon} />
          <input
            id="customer-signup-confirm-password"
            type={auth.showSignupPassword ? 'text' : 'password'}
            required
            minLength={6}
            className="unified-auth-input"
            style={styles.input}
            value={auth.confirmPassword}
            onChange={(e) => auth.setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
          />
        </div>
      </div>
    </div>

    <label className="unified-auth-terms">
      <input
        id="customer-signup-terms"
        type="checkbox"
        checked={auth.acceptedTerms}
        onChange={(e) => auth.setAcceptedTerms(e.target.checked)}
        style={{ accentColor: accent, width: '15px', height: '15px' }}
      />
      <span>I agree to the Terms &amp; Conditions and Privacy Policy</span>
    </label>

    <button type="submit" id="customer-create-account-btn" disabled={auth.loading} style={styles.primaryBtn}>
      <span>{auth.loading ? 'Creating Account...' : 'Create Account'}</span>
    </button>
  </form>
);
