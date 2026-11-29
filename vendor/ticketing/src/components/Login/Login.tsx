import React, { useState } from 'react';
import { useMediaQuery, apiClient } from '@geeksman/core-ui';
import { LoginDesktop } from './Login.desktop';
import { LoginMobile } from './Login.mobile';

export const Login: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [tenantCode, setTenantCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!tenantCode || !email || !password) {
        throw new Error('Please fill in all fields');
      }

      const response = await apiClient.post('/users/login', {
        tenant_code: tenantCode,
        email,
        password,
      });

      const data = response.data.data;
      if (data?.access_token) {
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('user_email', data.email || email);
        localStorage.setItem('tenant_code', data.tenant_code || tenantCode);
        localStorage.setItem('user_id', data.user_id || '');
        localStorage.setItem('user_name', data.name || '');
        window.location.hash = '#/tickets';
      } else {
        throw new Error('Invalid login response');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Authentication failed. Verify credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  const props = {
    tenantCode,
    setTenantCode,
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    setError,
    onSubmit: handleSubmit,
  };

  return isDesktop ? <LoginDesktop {...props} /> : <LoginMobile {...props} />;
};
