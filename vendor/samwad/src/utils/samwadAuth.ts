import { getAuthToken, getCurrentUser } from '@geeksman/core-ui';

export const getValidAuth = (activeTenantCode?: string) => {
  const token = getAuthToken();
  if (!token) return { token: '', userId: '', tenantCode: '' };

  try {
    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) return { token: '', userId: '', tenantCode: '' };
    const decoded = JSON.parse(decodeURIComponent(escape(atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/')))));

    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      return { token: '', userId: '', tenantCode: '' };
    }

    const tokenTenant = decoded.tenant_alias || decoded.tenant_code || decoded.tenant || decoded.workspace_code || decoded.workspace;
    const cleanActiveTenant = activeTenantCode && activeTenantCode !== 'business' ? activeTenantCode.toLowerCase() : '';
    const cleanLastUsed = typeof window !== 'undefined'
      ? (localStorage.getItem('tenant_code') || localStorage.getItem('last_used_workspace') || '')
      : '';
    const cleanLastUsedTenant = cleanLastUsed && cleanLastUsed !== 'business' ? cleanLastUsed.toLowerCase() : '';

    const tenantCode = tokenTenant || cleanActiveTenant || cleanLastUsedTenant || 'platform';

    const rawUserId = decoded.user_id || decoded.id || decoded.sub || (typeof window !== 'undefined' ? localStorage.getItem('user_id') : '') || '';
    const userId = (rawUserId && rawUserId !== 'usr-self') ? rawUserId : (getCurrentUser()?.userId || '');
    if (!userId) return { token: '', userId: '', tenantCode: '' };

    return {
      token,
      userId,
      tenantCode,
    };
  } catch (e) {
    const user = getCurrentUser();
    const cleanLastUsed = typeof window !== 'undefined'
      ? (localStorage.getItem('tenant_code') || localStorage.getItem('last_used_workspace') || '')
      : '';
    return {
      token: getAuthToken() || '',
      userId: user?.userId || (typeof window !== 'undefined' ? localStorage.getItem('user_id') : '') || '',
      tenantCode: user?.tenantCode || activeTenantCode || cleanLastUsed || 'platform',
    };
  }
};
