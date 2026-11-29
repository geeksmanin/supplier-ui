import React from 'react';
import { Button, Input } from '@geeksman/core-ui';

interface LoginProps {
  tenantCode: string;
  setTenantCode: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  loading: boolean;
  error: string;
  setError: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const LoginDesktop: React.FC<LoginProps> = ({
  tenantCode,
  setTenantCode,
  email,
  setEmail,
  password,
  setPassword,
  loading,
  error,
  onSubmit,
}) => {
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  };

  const cardStyle: React.CSSProperties = {
    width: '900px',
    height: '520px',
    display: 'flex',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid var(--border-color)',
    backgroundColor: '#ffffff',
  };

  const leftPanelStyle: React.CSSProperties = {
    flex: 1,
    background: 'linear-gradient(135deg, #0f766e 0%, #115e59 100%)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '3rem',
    color: '#ffffff',
  };

  const rightPanelStyle: React.CSSProperties = {
    width: '420px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '3rem',
    boxSizing: 'border-box',
  };

  return (
    <div style={containerStyle}>
      <form style={cardStyle} onSubmit={onSubmit}>
        <div style={leftPanelStyle}>
          <div>
            <div style={{
              alignSelf: 'flex-start',
              padding: '0.25rem 0.75rem',
              borderRadius: '100px',
              fontSize: '0.75rem',
              fontWeight: 600,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              marginBottom: '1rem',
              display: 'inline-block',
            }}>
              Support Desk
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: '0 0 1rem 0', fontFamily: 'Outfit, sans-serif' }}>
              Ticketing Console
            </h1>
            <p style={{ fontSize: '0.95rem', lineHeight: 1.6, opacity: 0.9, maxWidth: '320px' }}>
              Manage support tickets for your tenant workspace. Sign in with your tenant credentials.
            </p>
          </div>
          <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Geeksman OS</div>
        </div>
        <div style={rightPanelStyle}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: '0 0 0.25rem 0' }}>Sign in</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 1.5rem 0' }}>
            Use your tenant admin account
          </p>
          {error && (
            <div style={{
              padding: '0.75rem',
              marginBottom: '1rem',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: 'var(--radius-md)',
              color: 'var(--danger)',
              fontSize: '0.85rem',
            }}>
              {error}
            </div>
          )}
          <Input label="Tenant Code" value={tenantCode} onChange={(e) => setTenantCode(e.target.value)} placeholder="acme" required />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@company.com" required />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button type="submit" isLoading={loading} style={{ width: '100%', marginTop: '0.5rem' }}>
            Sign in
          </Button>
        </div>
      </form>
    </div>
  );
};
