import { createApiClient } from '@geeksman/core-ui';

export const ticketingClient = createApiClient({
  suffix: '/ticketing',
  runtimeConfigKey: 'ticketingApiBaseUrl',
});
