import { AppConfig } from './types';

const getBackendPort = () => {
  if (typeof window !== 'undefined') {
    const override = localStorage.getItem('portal_backend_url');
    if (override) {
      try {
        const u = new URL(override);
        if (u.port) return u.port;
      } catch (e) {}
    }
    if ((window as any).__BACKEND_PORT__) return (window as any).__BACKEND_PORT__;
    if (localStorage.getItem('backend_port')) return localStorage.getItem('backend_port');
  }
  return (import.meta.env?.VITE_BACKEND_PORT as string) || '8082';
};

const port = getBackendPort();

export const config: AppConfig = {
  apiBaseUrl: `http://localhost:${port}/api/v1`,
  defaultTenant: 'platform',
  resolveTenantFromUrl: false,
  ticketingApiBaseUrl: `http://localhost:${port}/api/v1/ticketing`,
  commentsApiBaseUrl: `http://localhost:${port}/api/v1/comments`,
  notificationApiBaseUrl: `http://localhost:${port}/api/v1`,
};

