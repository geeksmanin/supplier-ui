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

export const LoginMobile: React.FC<LoginProps> = ({
  tenantCode,
  setTenantCode,
  email,
  setEmail,
  password,
  setPassword,
  loading,
  error,
  onSubmit,
}) => (
  <div style={{ minHeight: '100vh', padding: '1.5rem', backgroundColor: 'var(--bg-primary)' }}>
    <h1 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.5rem', marginBottom: '0.5rem' }}>Ticketing</h1>
    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>Sign in to your workspace</p>
    {error && (
      <div style={{ padding: '0.75rem', marginBottom: '1rem', backgroundColor: '#fef2f2', color: 'var(--danger)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
        {error}
      </div>
    )}
    <form onSubmit={onSubmit}>
      <Input label="Tenant Code" value={tenantCode} onChange={(e) => setTenantCode(e.target.value)} required />
      <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <Button type="submit" isLoading={loading} style={{ width: '100%' }}>Sign in</Button>
    </form>
  </div>
);
