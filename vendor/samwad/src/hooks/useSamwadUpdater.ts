import { useWebAppUpdater, WebAppUpdaterState } from '@geeksman/core-ui';
import { getAppConfig } from '../config';

export type SamwadUpdaterState = WebAppUpdaterState;

/**
 * Backward-compatible alias for Samwad wrapping the shared @geeksman/core-ui `useWebAppUpdater`.
 */
export function useSamwadUpdater(): SamwadUpdaterState {
  return useWebAppUpdater({
    appPrefix: 'samvad-',
    otaBaseUrl: getAppConfig().otaBaseUrl,
    suppressAutoOnNative: false,
  });
}
