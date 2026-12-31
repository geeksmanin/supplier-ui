import React, { useState } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { LoginDesktop } from './Login.desktop';
import { LoginMobile } from './Login.mobile';
import { useTicketingLogin } from './useTicketingLogin';

export const Login: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [tenantCode, setTenantCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loading, error, setError, login } = useTicketingLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(tenantCode, email, password);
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
