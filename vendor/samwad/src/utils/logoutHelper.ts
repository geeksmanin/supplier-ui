import {
  clearAuthToken,
  clearCurrentUser,
  clearMediaCache,
  getCurrentUser,
  LocalDBFactory,
} from '@geeksman/core-ui';

export interface PerformSamwadLogoutOptions {
  clearWorkspaceData?: boolean;
  unregisterPush?: () => Promise<void>;
}

/**
 * Signs the user out of Samwad.
 * When `clearWorkspaceData` is true, also deletes UserDB SQLite, clears cached media,
 * and wipes local sync cursors so the next sign-in performs a clean workspace rebuild.
 * When false (default), preserves local SQLite + media cache so re-login is instant.
 */
export async function performSamwadLogout(options: PerformSamwadLogoutOptions = {}): Promise<void> {
  const { clearWorkspaceData = false, unregisterPush } = options;

  if (unregisterPush) {
    try {
      await unregisterPush();
    } catch (err) {
      console.warn('Failed to unregister push notifications during logout:', err);
    }
  }

  if (clearWorkspaceData) {
    try {
      const user = getCurrentUser();
      const tenant = user?.tenantCode || localStorage.getItem('tenant_code') || '';
      const userId = user?.userId || localStorage.getItem('user_id') || '';
      if (tenant && userId) {
        await LocalDBFactory.closeUserDB(tenant, String(userId), true);
      }
    } catch (err) {
      console.warn('[logoutHelper] Failed to delete UserDB:', err);
    }

    try {
      await clearMediaCache();
    } catch (err) {
      console.warn('[logoutHelper] Failed to clear media cache:', err);
    }
  }

  window.dispatchEvent(new Event('app_logout_event'));
  clearCurrentUser();
  clearAuthToken();
}
