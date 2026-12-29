import { getAppConfig, storeTenantCode, resolveTenantFromUrl, isBusinessWorkspace } from '../config';
import { resolveTenantCodeFromServer as resolveTenantCodeFromServerBase } from './client';

export const resolveTenantCodeFromServer = async (): Promise<string> => {
  if (typeof window === 'undefined') return 'platform';

  const config = getAppConfig();

  // Generic "business.*" / ?workspace=business entrypoints remain in workspace-selection mode
  if (isBusinessWorkspace(config.tenantCode) || resolveTenantFromUrl() === 'business') {
    if (isBusinessWorkspace(config.tenantCode)) {
      storeTenantCode('business');
      return 'business';
    }
  }

  return resolveTenantCodeFromServerBase();
};
