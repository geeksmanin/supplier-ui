import { getBaseUrl, getWorkspaceFromUrl } from '../api/client';
import { registerLoginCallback, registerLogoutCallback } from '../local-db/AuthLifecycle';
import { getAuthToken, getCurrentUser } from '../utils/auth';
import { getCapacitor, isNativePlatform } from './platform';

interface GeeksmanPushSyncPluginInterface {
  setSyncConfig(options: {
    authToken: string;
    tenantCode: string;
    userId: string;
    apiBaseUrl: string;
  }): Promise<{ saved: boolean }>;
  clearSyncConfig(): Promise<{ cleared: boolean }>;
}

function getPushSyncPlugin(): GeeksmanPushSyncPluginInterface | null {
  if (typeof window === 'undefined' || !isNativePlatform()) return null;
  const cap = getCapacitor();
  if (cap?.Plugins?.GeeksmanPushSync) {
    return cap.Plugins.GeeksmanPushSync as GeeksmanPushSyncPluginInterface;
  }
  if (typeof cap?.registerPlugin === 'function') {
    try {
      return cap.registerPlugin('GeeksmanPushSync') as GeeksmanPushSyncPluginInterface;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Mirrors authenticated session metadata into native SharedPreferences (Android)
 * so background FCM data-only push handlers can fetch messages and sync SQLite
 * even when the WebView is backgrounded or killed.
 */
export async function syncNativePushConfig(): Promise<void> {
  const plugin = getPushSyncPlugin();
  if (!plugin || typeof plugin.setSyncConfig !== 'function') return;

  const authToken = getAuthToken() || '';
  const user = getCurrentUser();
  const tenantCode = (user?.tenantCode || getWorkspaceFromUrl() || '').trim();
  const userId = (user?.userId || '').trim();
  const apiBaseUrl = (getBaseUrl() || '').trim();

  if (!authToken || !tenantCode || !userId || !apiBaseUrl) return;

  try {
    await plugin.setSyncConfig({
      authToken,
      tenantCode,
      userId,
      apiBaseUrl,
    });
  } catch (err) {
    console.warn('Failed to sync native push config:', err);
  }
}

/**
 * Clears auth credentials from native SharedPreferences on logout.
 */
export async function clearNativePushConfig(): Promise<void> {
  const plugin = getPushSyncPlugin();
  if (!plugin || typeof plugin.clearSyncConfig !== 'function') return;
  try {
    await plugin.clearSyncConfig();
  } catch (err) {
    console.warn('Failed to clear native push config:', err);
  }
}

let bridgeInitialized = false;

export function initNativePushSyncBridge(): void {
  if (bridgeInitialized || typeof window === 'undefined') return;
  bridgeInitialized = true;

  registerLoginCallback(() => syncNativePushConfig());
  registerLogoutCallback(() => clearNativePushConfig());

  window.addEventListener('app_login_event', () => {
    void syncNativePushConfig();
  });
  window.addEventListener('app_logout_event', () => {
    void clearNativePushConfig();
  });

  if (getAuthToken()) {
    void syncNativePushConfig();
  }
}

initNativePushSyncBridge();
