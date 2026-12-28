import React from 'react';
import { KeyRound, X } from 'lucide-react';
import { Button, Input } from '@geeksman/core-ui';
import { PortalLoginTarget } from '../../utils/portalCredentials';
import './SetupPortalLoginModal.css';

export interface SetupPortalLoginModalBodyProps {
  person: PortalLoginTarget;
  password: string;
  setPassword: (v: string) => void;
  saving: boolean;
  errorMsg: string;
  successMsg: string;
  canSubmit: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isMobile?: boolean;
}

export const SetupPortalLoginModalBody: React.FC<SetupPortalLoginModalBodyProps> = ({
  person,
  password,
  setPassword,
  saving,
  errorMsg,
  successMsg,
  canSubmit,
  onClose,
  onSubmit,
  isMobile = false,
}) => (
  <div
    className={`setup-portal-login-backdrop ${isMobile ? 'setup-portal-login-backdrop--mobile' : ''}`}
    data-testid="setup-portal-login-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="setup-portal-login-title"
    onKeyDown={(e) => {
      if (e.key !== 'Escape') e.stopPropagation();
    }}
  >
    <div className={`setup-portal-login-dialog ${isMobile ? 'setup-portal-login-dialog--mobile' : ''}`}>
      <div className="setup-portal-login-header">
        <div>
          <h3 id="setup-portal-login-title" className="setup-portal-login-title">
            <KeyRound size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            {person.hasCredentials ? 'Update Portal Login' : 'Setup Portal Login'}
          </h3>
          <p className="setup-portal-login-subtitle">{person.name}</p>
        </div>
        <button type="button" className="setup-portal-login-close" onClick={onClose} aria-label="Close portal login modal">
          <X size={18} />
        </button>
      </div>
      <form onSubmit={onSubmit}>
        <div className="setup-portal-login-summary">
          {person.email && (
            <div className="setup-portal-login-row">
              <span className="setup-portal-login-label">Email:</span>
              <span>{person.email}</span>
            </div>
          )}
          {person.phone && (
            <div className="setup-portal-login-row">
              <span className="setup-portal-login-label">Mobile:</span>
              <span>{person.phone}</span>
            </div>
          )}
          {!person.hasIdentifier && (
            <div className="setup-portal-login-row">
              <span>Either an email address or a mobile/phone number is required to setup portal login. Please add a mobile number or email first.</span>
            </div>
          )}
          <p className="setup-portal-login-hint">
            Customer can sign in to the Customer Portal using their email or mobile number with this password.
          </p>
        </div>
        {errorMsg && (
          <div className="setup-portal-login-error" data-testid="portal-login-error" role="alert">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="setup-portal-login-hint" role="status">
            {successMsg}
          </div>
        )}
        <Input
          label="Portal Password"
          type="password"
          value={password}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
          placeholder={person.hasIdentifier ? 'Minimum 6 characters' : 'Email or mobile required'}
          disabled={!person.hasIdentifier || saving}
          data-testid="portal-login-password-input"
          required
        />
        <div className="setup-portal-login-actions">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={!canSubmit} data-testid="portal-login-save-btn">
            {saving ? 'Saving...' : 'Save Credentials'}
          </Button>
        </div>
      </form>
    </div>
  </div>
);
