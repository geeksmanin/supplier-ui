import { useState, useEffect, useCallback } from 'react';

export interface DesktopUpdateState {
  currentVersion: string | null;
  availableVersion: string | null;
  updateAvailable: boolean;
  reportVersionHeader: (version: string | null | undefined) => void;
  reloadApp: () => void;
}

/**
 * Tracks OTA UI version updates served by the local node (via X-Geeksman-UI-Version
 * or SSE events) so cashiers can reload without interrupting an active bill.
 */
export function useDesktopUpdate(initialVersion?: string): DesktopUpdateState {
  const [currentVersion, setCurrentVersion] = useState<string | null>(
    () => initialVersion || (typeof window !== 'undefined' ? (window as any).__GEEKSMAN_UI_VERSION__ || null : null)
  );
  const [availableVersion, setAvailableVersion] = useState<string | null>(null);

  const reportVersionHeader = useCallback(
    (incoming: string | null | undefined) => {
      const clean = (incoming || '').trim();
      if (!clean) return;
      if (!currentVersion) {
        setCurrentVersion(clean);
        return;
      }
      if (clean !== currentVersion) {
        setAvailableVersion(clean);
      }
    },
    [currentVersion]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onVersionEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ version?: string }>).detail;
      if (detail?.version) {
        reportVersionHeader(detail.version);
      }
    };
    window.addEventListener('geeksman:ui-version', onVersionEvent);
    return () => {
      window.removeEventListener('geeksman:ui-version', onVersionEvent);
    };
  }, [reportVersionHeader]);

  const reloadApp = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }, []);

  return {
    currentVersion,
    availableVersion,
    updateAvailable: Boolean(availableVersion && availableVersion !== currentVersion),
    reportVersionHeader,
    reloadApp,
  };
}
