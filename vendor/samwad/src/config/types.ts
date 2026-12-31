import { AppConfig as BaseAppConfig } from '@geeksman/core-ui';

export interface SamwadCustomConfig {
  ticketingApiBaseUrl?: string;
  commentsApiBaseUrl?: string;
  notificationApiBaseUrl?: string;
  otaBaseUrl?: string;
}

export type AppConfig = BaseAppConfig<SamwadCustomConfig>;
