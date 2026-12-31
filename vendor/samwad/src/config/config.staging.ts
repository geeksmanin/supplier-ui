import { AppConfig } from './types';

export const config: AppConfig = {
  apiBaseUrl: 'https://erpapi-staging.geeksman.co.in/api/v1',
  defaultTenant: (import.meta.env?.VITE_DEFAULT_TENANT as string) || 'platform',
  resolveTenantFromUrl: true,
  ticketingApiBaseUrl: 'https://erpapi-staging.geeksman.co.in/api/v1/ticketing',
  commentsApiBaseUrl: 'https://erpapi-staging.geeksman.co.in/api/v1/comments',
  notificationApiBaseUrl: 'https://erpapi-staging.geeksman.co.in/api/v1',
  otaBaseUrl: 'https://samwad-ui-staging.pages.dev',
};
