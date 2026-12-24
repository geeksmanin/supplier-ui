import { useState, useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface ContactsLoginPayload {
  email: string;
  password: string;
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

/**
 * Perform Customer Login against /contacts/customer/login,
 * save credentials to localStorage, update last_used_workspace,
 * and emit app_login_event and customer_login_event.
 */
export async function loginCustomer(payload: ContactsLoginPayload): Promise<ContactsLoginResult> {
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
  const roles = decoded.roles || decoded.role || [];
  const roleList = Array.isArray(roles) ? roles : [roles];
  const isCustomer = roleList.some((r: string) => r.toUpperCase() === 'CUSTOMER');

  if (!isCustomer && roleList.length > 0) {
    throw new Error('Access denied: Only accounts with CUSTOMER role can sign in here.');
  }

  const user = responseData.user || {};
  const userId = user.id || responseData.user_id || responseData.customer_id || decoded.user_id || decoded.id || '';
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
 * Perform Customer Self-Signup against /contacts/customer/signup,
 * persist session to localStorage, and emit login events.
 */
export async function signupCustomer(payload: ContactsSignupPayload): Promise<ContactsLoginResult> {
  const targetTenant = (payload.tenant_code || localStorage.getItem('tenant_code') || '').trim().toLowerCase();
  if (!targetTenant || targetTenant === 'business') {
    throw new Error('Please select or enter your organization workspace first.');
  }
  const headers: Record<string, string> = {
    'X-Tenant-Code': targetTenant,
  };

  const res = await apiClient.post('/contacts/customer/signup', { ...payload, tenant_code: targetTenant }, { headers });
  const responseData = res.data?.data || res.data;
  const token = responseData?.access_token || responseData?.token;
  if (!token) {
    throw new Error('No authentication token returned from server');
  }

  const decoded = parseJwt(token);
  const user = responseData.user || {};
  const userId = user.id || responseData.user_id || decoded.user_id || decoded.id || '';
  const userName = user.name || responseData.name || decoded.user_alias || payload.name;
  const userEmail = user.email || responseData.email || decoded.user_email || payload.email || '';
  const tenantCode = targetTenant;

  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  if (userId) localStorage.setItem('user_id', userId);
  if (userName) localStorage.setItem('user_name', userName);
  if (userEmail) localStorage.setItem('user_email', userEmail);
  localStorage.setItem('tenant_code', tenantCode);
  localStorage.setItem('workspace_code', tenantCode);
  localStorage.setItem('current_tenant_code', tenantCode);
  localStorage.setItem('last_used_workspace', tenantCode);

  emitEvent('app_login_event', { role: 'customer', tenantCode, userId });
  emitEvent('customer_login_event', { tenantCode, userId });

  return {
    token,
    user,
    userId,
    userName,
    userEmail,
    tenantCode,
    profileCompleted: Boolean(user?.profile_completed ?? false),
    rawResponse: responseData,
  };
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

  const handleLoginCustomer = useCallback(async (payload: ContactsLoginPayload) => {
    setLoading(true);
    setError(null);
    try {
      return await loginCustomer(payload);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || 'Login failed';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const handleLoginVendor = useCallback(async (payload: ContactsLoginPayload) => {
    setLoading(true);
    setError(null);
    try {
      return await loginVendor(payload);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || 'Login failed';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSignupCustomer = useCallback(async (payload: ContactsSignupPayload) => {
    setLoading(true);
    setError(null);
    try {
      return await signupCustomer(payload);
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.response?.data?.message || err.response?.data?.error || err.message || 'Signup failed';
      setError(typeof msg === 'string' ? msg : 'Signup failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    setError,
    loginCustomer: handleLoginCustomer,
    signupCustomer: handleSignupCustomer,
    logoutCustomer,
    loginVendor: handleLoginVendor,
    logoutVendor,
    loginSupplier: handleLoginVendor,
    logoutSupplier: logoutVendor,
  };
}
