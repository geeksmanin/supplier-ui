import React, { useState } from 'react';
import { useLogin, useMediaQuery } from '@geeksman/core-ui';
import { getStoredPortalConfigs, resolvePortalLandingPath, usePortalSettings } from '@geeksman/tenant';
import { LoginDesktop } from './Login.desktop';
import { LoginMobile } from './Login.mobile';

export { LoginDesktop } from './Login.desktop';
export { LoginMobile } from './Login.mobile';

export const Login: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 900px)');
  const {
    activeWorkspace,
    setActiveWorkspace,
    workspaceName,
    setWorkspaceName,
    resolvedTenantMeta,
    resolveTenant,
    login,
    loading,
    error,
    setError,
  } = useLogin();
  const { portal, refreshPortalSettings } = usePortalSettings('samwad');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSelectWorkspace = async (code: string, meta?: any) => {
    setActiveWorkspace(code);
    if (meta?.name) {
      setWorkspaceName(meta.name);
    } else {
      await resolveTenant(code);
    }
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspace || activeWorkspace.toLowerCase() === 'business') {
      setError('Please click the workspace badge above to enter or scan your workspace code.');
      return;
    }

    try {
      await login({
        email,
        password,
        workspaceCode: activeWorkspace,
        role: 'staff',
      });
      const refreshed = await refreshPortalSettings(activeWorkspace);
      const latest = refreshed?.samwad || getStoredPortalConfigs(activeWorkspace)?.samwad || portal;
      const landing = resolvePortalLandingPath(latest, 'samwad');
      window.location.hash = `#${landing}`;
    } catch (err: any) {
      // Error handled and set inside useLogin
    }
  };

  const commonProps = {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    loading,
    error,
    activeWorkspace,
    workspaceName,
    workspaceLogo: resolvedTenantMeta?.logo_url || (typeof window !== 'undefined' ? localStorage.getItem('tenant_logo_url') || undefined : undefined),
    onWorkspaceChange: handleSelectWorkspace,
    onSubmit: handleSubmit,
  };

  return isDesktop ? (
    <LoginDesktop {...commonProps} />
  ) : (
    <LoginMobile {...commonProps} />
  );
};
