import React, { useState } from 'react';
import { useLogin } from '../../hooks/useAuth';
import { UniversalLoginProps, UserPersonaRole } from './UniversalLogin.types';
import type { LoginOTPStateProps } from './LoginOTPPanel';

export function useUniversalLogin(props: UniversalLoginProps) {
  const {
    role = 'staff',
    appName,
    title,
    subtitle,
    systemBadge,
    themeColor,
    backgroundColor,
    gradient,
    logoUrl,
    workspaceLogo,
    layout = 'loader',
    loaderTheme,
    loaderVariant,
    features,
    loginEndpoint,
    workspaceCode,
    onLogin,
    onSuccess,
    redirectPath = '/',
    onWorkspaceChange: onWorkspaceChangeProp,
    onOpenWorkspaceModal,
  } = props;

  const {
    activeWorkspace,
    setActiveWorkspace,
    workspaceName,
    setWorkspaceName,
    resolvedTenantMeta,
    resolveTenant,
    login,
    sendOTP,
    loginWithOTP,
    loading: defaultLoading,
    error: defaultError,
    setError,
  } = useLogin();

  React.useEffect(() => {
    if (workspaceCode && workspaceCode !== activeWorkspace) {
      setActiveWorkspace(workspaceCode);
      resolveTenant(workspaceCode);
    }
  }, [workspaceCode]);

  React.useEffect(() => {
    if (activeWorkspace && activeWorkspace.toLowerCase() !== 'business' && !workspaceName) {
      resolveTenant(activeWorkspace);
    }
  }, [activeWorkspace, workspaceName]);

  const [activeRole, setActiveRole] = useState<UserPersonaRole>(role === 'universal' ? 'staff' : role);
  const [customLoading, setCustomLoading] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  const loading = onLogin ? customLoading : defaultLoading;
  const error = onLogin ? customError : defaultError;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const portalCode = activeRole === 'customer' ? 'customer' : 'samwad';
  const rawAuthCfg = (resolvedTenantMeta as any)?.portals?.[portalCode]?.settings?.auth_config || {};
  const allowPasswordLogin = rawAuthCfg.allow_password_login !== false;
  const allowOTPLogin = Boolean(rawAuthCfg.allow_otp_login) && Array.isArray(rawAuthCfg.otp_channels) && rawAuthCfg.otp_channels.length > 0;
  const otpChannels: string[] = Array.isArray(rawAuthCfg.otp_channels) ? rawAuthCfg.otp_channels : [];
  const primaryChannel: 'whatsapp' | 'sms' =
    rawAuthCfg.otp_primary_channel === 'whatsapp' || rawAuthCfg.otp_primary_channel === 'sms'
      ? rawAuthCfg.otp_primary_channel
      : (otpChannels[0] as 'whatsapp' | 'sms') || 'sms';

  const [authMode, setAuthMode] = useState<'password' | 'otp'>('password');
  const [selectedChannel, setSelectedChannel] = useState<'whatsapp' | 'sms'>(primaryChannel);
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  React.useEffect(() => {
    setSelectedChannel(primaryChannel);
    if (!allowPasswordLogin && allowOTPLogin) {
      setAuthMode('otp');
    } else if (!allowOTPLogin) {
      setAuthMode('password');
    }
  }, [allowOTPLogin, allowPasswordLogin, primaryChannel]);

  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const navigateAfterLogin = (authPayload: any) => {
    if (onSuccess) {
      onSuccess(authPayload);
    } else if (redirectPath.startsWith('#')) {
      window.location.hash = redirectPath;
    } else if (redirectPath === '/') {
      window.location.hash = '#/';
    } else {
      window.location.hash = `#${redirectPath}`;
    }
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await sendOTP({
        phone,
        portalCode,
        channel: selectedChannel,
        workspaceCode: activeWorkspace,
      });
      if (res?.challenge_id) {
        setChallengeId(res.challenge_id);
        setResendCooldown(res.resend_after_seconds || 30);
      }
    } catch {
      // error state handled in useLogin
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeId) return;
    try {
      const res = await loginWithOTP({
        phone,
        otp: otpCode,
        challengeId,
        portalCode,
        workspaceCode: activeWorkspace,
        role: activeRole,
      });
      navigateAfterLogin(res.rawResponse);
    } catch {
      // error state handled in useLogin
    }
  };

  const otpProps: LoginOTPStateProps = {
    allowPasswordLogin,
    allowOTPLogin,
    authMode,
    setAuthMode,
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
    themeColor,
    onSendOTP: handleSendOTP,
    onVerifyOTP: handleVerifyOTP,
    onResetChallenge: () => {
      setChallengeId(null);
      setOtpCode('');
    },
  };

  const handleSelectWorkspace = async (code: string, meta?: any) => {
    setActiveWorkspace(code);
    if (meta?.name) {
      setWorkspaceName(meta.name);
    } else {
      await resolveTenant(code);
    }
    setError(null);
    setCustomError(null);
    if (onWorkspaceChangeProp) {
      onWorkspaceChangeProp(code, meta);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspace || activeWorkspace.toLowerCase() === 'business') {
      const err = 'Please select or scan your organization workspace first.';
      if (onLogin) setCustomError(err);
      else setError(err);
      return;
    }

    try {
      let authPayload: any;
      if (onLogin) {
        setCustomLoading(true);
        setCustomError(null);
        authPayload = await onLogin({
          email,
          password,
          workspaceCode: activeWorkspace,
          role: activeRole,
        });
      } else {
        const authResult = await login({
          email,
          password,
          workspaceCode: activeWorkspace,
          role: activeRole,
          loginEndpoint,
        });
        authPayload = authResult.rawResponse;
      }
      navigateAfterLogin(authPayload);
    } catch (err: any) {
      if (onLogin) {
        setCustomError(err.message || 'Authentication failed');
      }
    } finally {
      if (onLogin) setCustomLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    loading,
    error,
    activeRole,
    setActiveRole,
    activeWorkspace,
    workspaceName,
    onWorkspaceChange: handleSelectWorkspace,
    onOpenWorkspaceModal,
    onSubmit: handleLoginSubmit,
    role,
    appName,
    title,
    subtitle,
    systemBadge,
    themeColor,
    backgroundColor,
    gradient,
    logoUrl,
    workspaceLogo,
    layout,
    loaderTheme,
    loaderVariant,
    features,
    otpProps,
  };
}
