import { createApiClient } from '@geeksman/core-ui';

export const commentsClient = createApiClient({
  suffix: '/comments',
  runtimeConfigKey: 'commentsApiBaseUrl',
});
