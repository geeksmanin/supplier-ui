import { useState, useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface ContactsLoginPayload {
  email: string;
  password: string;
  tenant_code?: string;
}

export interface SendCustomerOTPPayload {
  phone: string;
  tenant_code?: string;
  channel?: string;
}

export interface SendCustomerOTPResult {
  challenge_id: string;
  channel: string;
  available_channels: string[];
  expires_in_seconds: number;
  resend_after_seconds: number;
}

export interface CustomerIdentifyPayload {
  identifier: string;
  tenant_code?: string;
}

export interface CustomerAuthPolicy {
  is_enabled: boolean;
  allow_password_login: boolean;
  allow_otp_login: boolean;
  otp_channels: string[];
  otp_primary_channel: string;
  allow_signup: boolean;
  require_otp_on_signup: boolean;
}

export interface CustomerIdentifyResult {
  exists: boolean;
  is_active: boolean;
  has_password: boolean;
  has_phone: boolean;
  masked_phone?: string;
  identifier_type: 'email' | 'mobile' | 'username';
  auth_policy: CustomerAuthPolicy;
}

export interface CustomerOTPLoginPayload {
  challenge_id: string;
  phone: string;
  otp: string;
  tenant_code?: string;
}

export interface CustomerOTPLoginResult {
  status: 'LOGIN_SUCCESS' | 'REGISTRATION_REQUIRED';
  existing_user: boolean;
  verified_phone?: string;
  challenge_id?: string;
  session?: ContactsLoginResult;
}

export interface CustomerSignupPayload {
  challenge_id: string;
  phone: string;
  full_name: string;
  email: string;
  organisation_name?: string;
  gstin?: string;
  password: string;
  tenant_code?: string;
}

export interface CustomerResetPasswordPayload {
  challenge_id: string;
  phone: string;
  new_password: string;
  tenant_code?: string;
}

export interface ContactsSignupPayload {
  tenant_code: string;
  name: string;
  email?: string;
  phone?: string;
  password: string;
  challenge_id?: string;
  otp?: string;
}

export interface ContactsLoginResult {
  token: string;
  user: any;
  userId: string;
  userName: string;
  userEmail: string;
  tenantCode: string;
  profileCompleted: boolean;
  rawResponse: any;
}

function parseJwt(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return {};
    }
  }
}

function emitEvent(eventName: string, detail?: any) {
  if (typeof window === 'undefined') return;
  const eventTime = Date.now().toString();
  localStorage.setItem(eventName, eventTime);
  window.dispatchEvent(new CustomEvent(eventName, { detail }));
  window.dispatchEvent(new StorageEvent('storage', { key: eventName }));
}

function buildTenantHeaders(tenantCode?: string): { targetTenant: string; headers: Record<string, string> } {
  const targetTenant = (tenantCode || localStorage.getItem('tenant_code') || '').trim().toLowerCase();
  const headers: Record<string, string> = {};
  if (targetTenant && targetTenant !== 'business') {
    headers['X-Tenant-Code'] = targetTenant;
  }
  const fp = getDeviceFingerprint();
  if (fp) {
    headers['X-Device-Fingerprint'] = fp;
  }
  return { targetTenant, headers };
}

function hashFNV1a(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function getDeviceFingerprint(): string {
  if (typeof window === 'undefined') return '';
  const storageKey = 'geeksman_device_id';
  let deviceId = localStorage.getItem(storageKey) || '';
  if (!deviceId) {
    deviceId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev-${Date.now().toString(36)}-${hashFNV1a(navigator.userAgent || 'ua')}`;
    localStorage.setItem(storageKey, deviceId);
  }
  const tz =
    typeof Intl !== 'undefined'
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || ''
      : '';
  const raw = [
    deviceId,
    navigator.userAgent || '',
    navigator.platform || '',
    navigator.language || '',
    tz,
    typeof screen !== 'undefined' ? `${screen.width}x${screen.height}` : '',
  ].join('|');
  return `${deviceId}:${hashFNV1a(raw)}`;
}

function persistCustomerSession(responseData: any, targetTenant: string, fallbackEmail = ''): ContactsLoginResult {
  const token = responseData?.access_token || responseData?.token;
  if (!token) {
    throw new Error('No authentication token returned from server');
  }

  const decoded = parseJwt(token);
  const roles = decoded.roles || decoded.role || [];
  const roleList = Array.isArray(roles) ? roles : [roles];
  const isCustomer = roleList.some((r: string) => r.toUpperCase() === 'CUSTOMER');

  if (!isCustomer && roleList.length > 0) {
    throw new Error('Access denied: Only accounts with CUSTOMER role can sign in here.');
  }

  const user = responseData.user || {};
  const userId = user.id || responseData.user_id || responseData.customer_id || decoded.user_id || decoded.id || '';
  const userName = user.name || responseData.name || decoded.user_alias || decoded.name || '';
  const userEmail = user.email || responseData.email || decoded.user_email || fallbackEmail;
  const tenantCode = (responseData.tenant_code && responseData.tenant_code !== 'business')
    ? responseData.tenant_code
    : (decoded.tenant_alias && decoded.tenant_alias !== 'business')
    ? decoded.tenant_alias
    : (targetTenant && targetTenant !== 'business')
    ? targetTenant
    : 'platform';

  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  if (userId) localStorage.setItem('user_id', userId);
  if (userName) localStorage.setItem('user_name', userName);
  if (userEmail) localStorage.setItem('user_email', userEmail);
  if (tenantCode && tenantCode !== 'business') {
    localStorage.setItem('tenant_code', tenantCode);
    localStorage.setItem('workspace_code', tenantCode);
    localStorage.setItem('current_tenant_code', tenantCode);
    localStorage.setItem('last_used_workspace', tenantCode);
  }

  emitEvent('app_login_event', { role: 'customer', tenantCode, userId });
  emitEvent('customer_login_event', { tenantCode, userId });

  return {
    token,
    user,
    userId,
    userName,
    userEmail,
    tenantCode,
    profileCompleted: Boolean(user?.profile_completed ?? responseData?.profile_completed ?? true),
    rawResponse: responseData,
  };
}

/**
 * Perform Customer Login against /contacts/customer/login,
 * save credentials to localStorage, update last_used_workspace,
 * and emit app_login_event and customer_login_event.
 */
export async function identifyCustomer(payload: CustomerIdentifyPayload): Promise<CustomerIdentifyResult> {
  const { targetTenant, headers } = buildTenantHeaders(payload.tenant_code);
  const res = await apiClient.post(
    '/contacts/customer/identify',
    {
      tenant_code: targetTenant || undefined,
      portal_code: 'customer',
      identifier: payload.identifier.trim(),
    },
    { headers }
  );
  return res.data?.data || res.data;
}

export async function loginCustomer(payload: ContactsLoginPayload): Promise<ContactsLoginResult> {
  const { targetTenant, headers } = buildTenantHeaders(payload.tenant_code);
  const res = await apiClient.post('/contacts/customer/login', payload, { headers });
  const responseData = res.data?.data || res.data;
  return persistCustomerSession(responseData, targetTenant, payload.email);
}

export async function sendCustomerOTP(payload: SendCustomerOTPPayload): Promise<SendCustomerOTPResult> {
  const { targetTenant, headers } = buildTenantHeaders(payload.tenant_code);
  const res = await apiClient.post(
    '/tenant/auth/otp/send',
    {
      tenant_code: targetTenant || undefined,
      portal_code: 'customer',
      phone: payload.phone,
      channel: payload.channel || undefined,
      device_fingerprint: getDeviceFingerprint() || undefined,
    },
    { headers }
  );
  return res.data?.data || res.data;
}

export async function verifyCustomerOTPOnly(payload: CustomerOTPLoginPayload): Promise<{ challenge_id: string; phone: string }> {
  const { targetTenant, headers } = buildTenantHeaders(payload.tenant_code);
  const res = await apiClient.post(
    '/tenant/auth/otp/verify',
    {
      tenant_code: targetTenant || undefined,
      portal_code: 'customer',
      challenge_id: payload.challenge_id,
      phone: payload.phone,
      otp: payload.otp,
      device_fingerprint: getDeviceFingerprint() || undefined,
    },
    { headers }
  );
  return res.data?.data || res.data;
}

export async function loginCustomerWithOTP(payload: CustomerOTPLoginPayload): Promise<CustomerOTPLoginResult> {
  const { targetTenant, headers } = buildTenantHeaders(payload.tenant_code);
  const res = await apiClient.post(
    '/contacts/customer/otp-login',
    {
      tenant_code: targetTenant || undefined,
      portal_code: 'customer',
      challenge_id: payload.challenge_id,
      phone: payload.phone,
      otp: payload.otp,
      device_fingerprint: getDeviceFingerprint() || undefined,
    },
    { headers }
  );
  const responseData = res.data?.data || res.data;
  if (responseData?.status === 'REGISTRATION_REQUIRED' || responseData?.existing_user === false) {
    return {
      status: 'REGISTRATION_REQUIRED',
      existing_user: false,
      verified_phone: responseData.verified_phone || payload.phone,
      challenge_id: responseData.challenge_id || payload.challenge_id,
    };
  }
  const session = persistCustomerSession(responseData, targetTenant);
  return {
    status: 'LOGIN_SUCCESS',
    existing_user: true,
    session,
  };
}

export async function signupCustomer(payload: CustomerSignupPayload): Promise<ContactsLoginResult> {
  const { targetTenant, headers } = buildTenantHeaders(payload.tenant_code);
  const res = await apiClient.post(
    '/contacts/customer/signup',
    {
      ...payload,
      tenant_code: targetTenant || undefined,
      device_fingerprint: getDeviceFingerprint() || undefined,
    },
    { headers }
  );
  const responseData = res.data?.data || res.data;
  return persistCustomerSession(responseData, targetTenant, payload.email);
}

export async function resetCustomerPassword(payload: CustomerResetPasswordPayload): Promise<string> {
  const { targetTenant, headers } = buildTenantHeaders(payload.tenant_code);
  const res = await apiClient.post(
    '/contacts/customer/reset-password',
    {
      ...payload,
      tenant_code: targetTenant || undefined,
      device_fingerprint: getDeviceFingerprint() || undefined,
    },
    { headers }
  );
  return res.data?.message || 'Password reset successful';
}

/**
 * Log out current customer and emit app_logout_event and customer_logout_event.
 */
export function logoutCustomer(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('user_id');
  localStorage.removeItem('user_name');
  localStorage.removeItem('user_email');
  emitEvent('app_logout_event', { role: 'customer' });
  emitEvent('customer_logout_event');
}

/**
 * Perform Vendor/Supplier Login against /contacts/customer/login,
 * save credentials to localStorage, update last_used_workspace,
 * and emit app_login_event and vendor_login_event.
 */
export async function loginVendor(payload: ContactsLoginPayload): Promise<ContactsLoginResult> {
  const targetTenant = (payload.tenant_code || localStorage.getItem('tenant_code') || '').trim().toLowerCase();
  const headers: Record<string, string> = {};
  if (targetTenant && targetTenant !== 'business') {
    headers['X-Tenant-Code'] = targetTenant;
  }

  const res = await apiClient.post('/contacts/customer/login', payload, { headers });
  const responseData = res.data?.data || res.data;
  const token = responseData?.access_token || responseData?.token;
  if (!token) {
    throw new Error('No authentication token returned from server');
  }

  const decoded = parseJwt(token);
  const user = responseData.user || {};
  const userId = user.id || responseData.user_id || decoded.user_id || decoded.id || '';
  const userName = user.name || responseData.name || decoded.user_alias || decoded.name || '';
  const userEmail = user.email || responseData.email || decoded.user_email || payload.email;
  const tenantCode = (responseData.tenant_code && responseData.tenant_code !== 'business')
    ? responseData.tenant_code
    : (decoded.tenant_alias && decoded.tenant_alias !== 'business')
    ? decoded.tenant_alias
    : (targetTenant && targetTenant !== 'business')
    ? targetTenant
    : 'platform';

  // Persist session to localStorage
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  if (userId) localStorage.setItem('user_id', userId);
  if (userName) localStorage.setItem('user_name', userName);
  if (userEmail) localStorage.setItem('user_email', userEmail);
  if (tenantCode && tenantCode !== 'business') {
    localStorage.setItem('tenant_code', tenantCode);
    localStorage.setItem('workspace_code', tenantCode);
    localStorage.setItem('current_tenant_code', tenantCode);
    localStorage.setItem('last_used_workspace', tenantCode);
  }

  // Emit reactive events across window & storage
  emitEvent('app_login_event', { role: 'vendor', tenantCode, userId });
  emitEvent('vendor_login_event', { tenantCode, userId });
  emitEvent('supplier_login_event', { tenantCode, userId });

  return {
    token,
    user,
    userId,
    userName,
    userEmail,
    tenantCode,
    profileCompleted: Boolean(user?.profile_completed ?? true),
    rawResponse: responseData,
  };
}

export const loginSupplier = loginVendor;

/**
 * Log out current vendor/supplier and emit app_logout_event and vendor_logout_event.
 */
export function logoutVendor(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('user_id');
  localStorage.removeItem('user_name');
  localStorage.removeItem('user_email');
  emitEvent('app_logout_event', { role: 'vendor' });
  emitEvent('vendor_logout_event');
  emitEvent('supplier_logout_event');
}

export const logoutSupplier = logoutVendor;

/**
 * useContactsAuth: React hook providing login and logout methods for Customers and Vendors/Suppliers
 */
export function useContactsAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runWithAuthState = useCallback(async <T>(fn: () => Promise<T>, fallbackMsg: string): Promise<T> => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || fallbackMsg;
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const handleIdentifyCustomer = useCallback(
    (payload: CustomerIdentifyPayload) => runWithAuthState(() => identifyCustomer(payload), 'Failed to check account'),
    [runWithAuthState]
  );

  const handleLoginCustomer = useCallback(
    (payload: ContactsLoginPayload) => runWithAuthState(() => loginCustomer(payload), 'Login failed'),
    [runWithAuthState]
  );

  const handleSendCustomerOTP = useCallback(
    (payload: SendCustomerOTPPayload) => runWithAuthState(() => sendCustomerOTP(payload), 'Failed to send OTP'),
    [runWithAuthState]
  );

  const handleVerifyCustomerOTPOnly = useCallback(
    (payload: CustomerOTPLoginPayload) => runWithAuthState(() => verifyCustomerOTPOnly(payload), 'OTP verification failed'),
    [runWithAuthState]
  );

  const handleLoginCustomerWithOTP = useCallback(
    (payload: CustomerOTPLoginPayload) => runWithAuthState(() => loginCustomerWithOTP(payload), 'OTP login failed'),
    [runWithAuthState]
  );

  const handleSignupCustomer = useCallback(
    (payload: CustomerSignupPayload) => runWithAuthState(() => signupCustomer(payload), 'Registration failed'),
    [runWithAuthState]
  );

  const handleResetCustomerPassword = useCallback(
    (payload: CustomerResetPasswordPayload) => runWithAuthState(() => resetCustomerPassword(payload), 'Password reset failed'),
    [runWithAuthState]
  );

  const handleLoginVendor = useCallback(
    (payload: ContactsLoginPayload) => runWithAuthState(() => loginVendor(payload), 'Login failed'),
    [runWithAuthState]
  );

  return {
    loading,
    error,
    setError,
    identifyCustomer: handleIdentifyCustomer,
    loginCustomer: handleLoginCustomer,
    sendCustomerOTP: handleSendCustomerOTP,
    verifyCustomerOTPOnly: handleVerifyCustomerOTPOnly,
    loginCustomerWithOTP: handleLoginCustomerWithOTP,
    signupCustomer: handleSignupCustomer,
    resetCustomerPassword: handleResetCustomerPassword,
    logoutCustomer,
    loginVendor: handleLoginVendor,
    logoutVendor,
    loginSupplier: handleLoginVendor,
    logoutSupplier: logoutVendor,
  };
}
