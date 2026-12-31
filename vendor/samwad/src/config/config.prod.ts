import { AppConfig } from './types';

export const config: AppConfig = {
  apiBaseUrl: 'https://erpapi.geeksman.co.in/api/v1',
  defaultTenant: (import.meta.env?.VITE_DEFAULT_TENANT as string) || 'platform',
  resolveTenantFromUrl: true,
  ticketingApiBaseUrl: 'https://erpapi.geeksman.co.in/api/v1/ticketing',
  commentsApiBaseUrl: 'https://erpapi.geeksman.co.in/api/v1/comments',
  notificationApiBaseUrl: 'https://erpapi.geeksman.co.in/api/v1',
  otaBaseUrl: 'https://business.samwad.geeksman.co.in',
};
