import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, resolveTenantByCode, TenantMetadata } from '../api/client';
import { useAppConfig } from './useAppConfig';
import { setAuthToken, setCurrentUser, clearCurrentUser, clearAuthToken } from '../utils/auth';

export type AuthRole = 'staff' | 'customer' | 'vendor' | 'universal';

export interface LoginParams {
  email: string;
  password: string;
  workspaceCode?: string;
  role?: AuthRole;
  loginEndpoint?: string;
  rememberMe?: boolean;
}

export interface LoginResult {
  token: string;
  userId: string;
  userEmail: string;
  userName: string;
  tenantCode: string;
  rawResponse: any;
}

export interface UseLoginReturn {
  activeWorkspace: string;
  setActiveWorkspace: (code: string) => void;
  workspaceName: string;
  setWorkspaceName: (name: string) => void;
  resolvedTenantMeta: TenantMetadata | null;
  isResolvingTenant: boolean;
  resolveTenant: (code: string) => Promise<TenantMetadata | null>;
  login: (params: LoginParams) => Promise<LoginResult>;
  sendOTP: (params: {
    phone: string;
    portalCode?: string;
    channel?: string;
    workspaceCode?: string;
  }) => Promise<any>;
  loginWithOTP: (params: {
    phone: string;
    otp: string;
    challengeId: string;
    portalCode?: string;
    workspaceCode?: string;
    role?: string;
  }) => Promise<LoginResult>;
  loading: boolean;
  error: string | null;
  setError: (err: string | null) => void;
}

/**
 * useLogin: Centralized hook handling multi-tenant credentials authentication,
 * backend tenant resolution, JWT decoding, user profile storage, and event broadcasting.
 */
export function useLogin(): UseLoginReturn {
  const {
    tenantCode: configTenantCode,
    tenantName: configTenantName,
    lastUsedWorkspace,
    lastUsedWorkspaceName,
    storeTenantCode,
    isBusinessTenant,
  } = useAppConfig();

  const [activeWorkspace, setActiveWorkspace] = useState<string>(() => {
    // If config has resolved an explicit non-business workspace, use it
    if (!isBusinessTenant(configTenantCode)) {
      return configTenantCode;
    }
    // If current resolved is business or empty, prefill with last used workspace
    if (!isBusinessTenant(lastUsedWorkspace)) {
      return lastUsedWorkspace;
    }
    return '';
  });

  const [workspaceName, setWorkspaceName] = useState<string>(() => {
    return configTenantName || lastUsedWorkspaceName || '';
  });

  // Sync activeWorkspace whenever config resolves a new tenant or fires workspace update events
  useEffect(() => {
    if (configTenantCode && !isBusinessTenant(configTenantCode)) {
      setActiveWorkspace(configTenantCode);
    }
    if (configTenantName) {
      setWorkspaceName(configTenantName);
    }
  }, [configTenantCode, configTenantName, isBusinessTenant]);

  useEffect(() => {
    const handleWorkspaceChangeEvent = (e: any) => {
      const code = e?.detail;
      if (code && !isBusinessTenant(code)) {
        setActiveWorkspace(code);
        const savedName = localStorage.getItem('tenant_name') || localStorage.getItem('branding_name');
        if (savedName) setWorkspaceName(savedName);
      }
    };
    window.addEventListener('app_workspace_change_event', handleWorkspaceChangeEvent);
    return () => {
      window.removeEventListener('app_workspace_change_event', handleWorkspaceChangeEvent);
    };
  }, [isBusinessTenant]);

  const [resolvedTenantMeta, setResolvedTenantMeta] = useState<TenantMetadata | null>(null);
  const [isResolvingTenant, setIsResolvingTenant] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Resolves tenant metadata from the backend to verify existence and retrieve branding.
   */
  const resolveTenant = useCallback(async (code: string): Promise<TenantMetadata | null> => {
    const cleaned = code.trim().toLowerCase();
    if (isBusinessTenant(cleaned)) {
      setResolvedTenantMeta(null);
      return null;
    }

    setIsResolvingTenant(true);
    try {
      const meta = await resolveTenantByCode(cleaned);
      setResolvedTenantMeta(meta);
      setActiveWorkspace(meta.tenant_code);
      if (meta.name) {
        setWorkspaceName(meta.name);
      }
      storeTenantCode(meta.tenant_code, meta.name);
      return meta;
    } catch (err: any) {
      console.warn('Backend tenant resolution warning:', err);
      // Fallback in dev/local setups if platform resolve endpoint is unavailable
      const fallbackMeta: TenantMetadata = {
        tenant_code: cleaned,
        workspace: cleaned,
        name: cleaned.toUpperCase(),
        is_active: true,
      };
      setResolvedTenantMeta(fallbackMeta);
      setActiveWorkspace(cleaned);
      storeTenantCode(cleaned, cleaned.toUpperCase());
      return fallbackMeta;
    } finally {
      setIsResolvingTenant(false);
    }
  }, [isBusinessTenant, storeTenantCode]);

  const finalizeAuthSession = useCallback((
    token: string,
    responseData: any,
    identifier: string,
    targetWorkspace: string,
    role: string,
  ): LoginResult => {
    let decoded: any = {};
    try {
      const payloadBase64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      decoded = JSON.parse(decodeURIComponent(escape(atob(payloadBase64))));
    } catch {
      // payload decode fallback
    }

    const roles = decoded.roles || decoded.role || [];
    const roleList = Array.isArray(roles) ? roles : [roles];
    const isCustomer = roleList.some((r: string) => String(r).toUpperCase() === 'CUSTOMER');
    if (role === 'staff' && isCustomer) {
      throw new Error('Access denied: Customer accounts cannot sign in to Staff Operations.');
    }

    const userId = responseData.user_id || responseData.customer_id || decoded.user_id || decoded.id || '';
    const userName = responseData.name || decoded.user_alias || decoded.name || '';
    const userEmail = responseData.email || decoded.user_email || identifier;
    const tokenTenant = decoded.tenant_alias || decoded.tenant_code || decoded.tenant || decoded.workspace_code || decoded.workspace;
    const tenantCode = (!isBusinessTenant(responseData.tenant_code))
      ? responseData.tenant_code
      : (!isBusinessTenant(tokenTenant))
      ? tokenTenant
      : (!isBusinessTenant(targetWorkspace))
      ? targetWorkspace
      : '';

    setAuthToken(token);
    if (!isBusinessTenant(tenantCode)) {
      storeTenantCode(tenantCode, workspaceName);
    }

    setCurrentUser({
      userId,
      userName,
      userEmail,
      tenantCode,
    });

    localStorage.setItem('app_login_event', Date.now().toString());
    window.dispatchEvent(new Event('app_login_event'));
    window.dispatchEvent(new StorageEvent('storage', { key: 'app_login_event' }));

    return {
      token,
      userId,
      userEmail,
      userName,
      tenantCode,
      rawResponse: responseData,
    };
  }, [isBusinessTenant, storeTenantCode, workspaceName]);

  const sendOTP = useCallback(async (params: {
    phone: string;
    portalCode?: string;
    channel?: string;
    workspaceCode?: string;
  }) => {
    const targetWorkspace = (params.workspaceCode || activeWorkspace || '').trim().toLowerCase();
    if (isBusinessTenant(targetWorkspace)) {
      const errMsg = 'Please select or scan your organization workspace first.';
      setError(errMsg);
      throw new Error(errMsg);
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.post(
        '/tenant/auth/otp/send',
        {
          tenant_code: targetWorkspace,
          portal_code: params.portalCode || 'customer',
          phone: params.phone,
          channel: params.channel,
        },
        { headers: { 'X-Tenant-Code': targetWorkspace } },
      );
      return res.data?.data || res.data;
    } catch (err: any) {
      const apiErr = err.response?.data?.error;
      const apiMsg = err.response?.data?.message;
      const errMsg =
        (typeof apiErr === 'object' && apiErr?.message) ||
        (typeof apiErr === 'string' ? apiErr : '') ||
        (apiMsg && apiMsg !== 'Error' ? apiMsg : '') ||
        err.message ||
        'Failed to send OTP.';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace, isBusinessTenant]);

  const loginWithOTP = useCallback(async (params: {
    phone: string;
    otp: string;
    challengeId: string;
    portalCode?: string;
    workspaceCode?: string;
    role?: string;
  }): Promise<LoginResult> => {
    const targetWorkspace = (params.workspaceCode || activeWorkspace || '').trim().toLowerCase();
    if (isBusinessTenant(targetWorkspace)) {
      const errMsg = 'Please select or scan your organization workspace first.';
      setError(errMsg);
      throw new Error(errMsg);
    }
    const targetRole = params.role || 'staff';
    const endpoint = targetRole === 'customer' || targetRole === 'vendor'
      ? '/contacts/customer/otp-login'
      : '/tenant/users/otp-login';

    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.post(
        endpoint,
        {
          tenant_code: targetWorkspace,
          portal_code: params.portalCode || (targetRole === 'customer' ? 'customer' : 'samwad'),
          challenge_id: params.challengeId,
          phone: params.phone,
          otp: params.otp,
        },
        { headers: { 'X-Tenant-Code': targetWorkspace } },
      );
      const responseData = res.data?.data || res.data;
      const token = responseData?.access_token || responseData?.token;
      if (!token) {
        throw new Error('Authentication token not received from server.');
      }
      return finalizeAuthSession(token, responseData, params.phone, targetWorkspace, targetRole);
    } catch (err: any) {
      const apiErr = err.response?.data?.error;
      const apiMsg = err.response?.data?.message;
      const errMsg =
        (typeof apiErr === 'object' && apiErr?.message) ||
        (typeof apiErr === 'string' ? apiErr : '') ||
        (apiMsg && apiMsg !== 'Error' ? apiMsg : '') ||
        err.message ||
        'Invalid or expired OTP.';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace, finalizeAuthSession, isBusinessTenant]);

  /**
   * Performs authentication against the backend with tenant scoping.
   */
  const login = useCallback(async ({
    email,
    password,
    workspaceCode,
    role = 'staff',
    loginEndpoint,
  }: LoginParams): Promise<LoginResult> => {
    const targetWorkspace = (workspaceCode || activeWorkspace || '').trim().toLowerCase();
    if (isBusinessTenant(targetWorkspace)) {
      const errMsg = 'Please select or scan your organization workspace first.';
      setError(errMsg);
      throw new Error(errMsg);
    }

    setLoading(true);
    setError(null);

    try {
      const endpoint = loginEndpoint || (role === 'customer' || role === 'vendor'
        ? '/contacts/customer/login'
        : '/tenant/users/login');

      const payload: Record<string, any> = { email, password };
      if (role === 'staff') {
        payload.tenant_code = targetWorkspace;
      }

      const headers: Record<string, string> = {
        'X-Tenant-Code': targetWorkspace,
      };

      const res = await apiClient.post(endpoint, payload, { headers });

      const responseData = res.data?.data || res.data;
      const token = responseData?.access_token || responseData?.token;
      if (!token) {
        throw new Error('Authentication token not received from server.');
      }
      return finalizeAuthSession(token, responseData, email, targetWorkspace, role);
    } catch (err: any) {
      console.error('Login failed:', err);
      const errMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Invalid credentials or authentication failure.';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace, storeTenantCode, workspaceName]);

  return {
    activeWorkspace,
    setActiveWorkspace,
    workspaceName,
    setWorkspaceName,
    resolvedTenantMeta,
    isResolvingTenant,
    resolveTenant,
    login,
    sendOTP,
    loginWithOTP,
    loading,
    error,
    setError,
  };
}

export interface LogoutOptions {
  /** If true, removes cached tenant workspace and resets to generic "business" state */
  clearWorkspace?: boolean;
  /** Custom destination redirect path (defaults to '/login') */
  redirectUrl?: string;
}

export interface UseLogoutReturn {
  logout: (options?: LogoutOptions) => void;
  isLoggingOut: boolean;
}

/**
 * useLogout: Centralized hook handling clean session teardown,
 * clearing tokens, user identity, active branch, and triggering unregister events.
 */
export function useLogout(): UseLogoutReturn {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { clearTenantCode } = useAppConfig();
  let navigate: any = null;
  try {
    navigate = useNavigate();
  } catch (e) {
    // Router context not available
  }

  const logout = useCallback((options?: LogoutOptions) => {
    setIsLoggingOut(true);
    try {
      // 1. Clear session tokens and user identity
      clearAuthToken();
      clearCurrentUser();

      // 2. Clear branch context
      localStorage.removeItem('active_branch');

      // 3. Clear workspace only if explicitly requested
      if (options?.clearWorkspace) {
        clearTenantCode();
      }

      // 4. Broadcast logout event to unregister push notifications and reset state
      localStorage.setItem('app_logout_event', Date.now().toString());
      window.dispatchEvent(new Event('app_logout_event'));
      window.dispatchEvent(new StorageEvent('storage', { key: 'app_logout_event' }));

      // 5. Navigate to login
      const target = options?.redirectUrl || '/login';
      if (navigate) {
        navigate(target);
      } else {
        if (target.startsWith('#')) {
          window.location.hash = target;
        } else if (target.startsWith('/')) {
          window.location.hash = `#${target}`;
        } else {
          window.location.href = target;
        }
      }
    } finally {
      setIsLoggingOut(false);
    }
  }, [navigate]);

  return {
    logout,
    isLoggingOut,
  };
}
