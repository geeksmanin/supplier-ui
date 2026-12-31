import { getAppConfig } from '../config';

interface NativeWebBundleRecoveryPlugin {
  getStatus(): Promise<{ activeSha?: string }>;
  downloadAndStageBundle(opts: { url: string; sha256: string }): Promise<unknown>;
  applyAndReload(): Promise<void>;
}

/**
 * Attempts to pull a newer OTA web bundle from Cloudflare before reloading,
 * so a broken JS bundle in a native shell can self-heal without a new APK.
 */
export async function tryOtaRecoveryAndReload(): Promise<void> {
  try {
    const capBundle = (window as any)?.Capacitor?.Plugins?.WebBundle as
      | NativeWebBundleRecoveryPlugin
      | undefined;

    if (capBundle) {
      const base = getAppConfig().otaBaseUrl.replace(/\/$/, '');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      try {
        const res = await fetch(`${base}/downloads/version.json?t=${Date.now()}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (res.ok) {
          const manifest = await res.json();
          const dist = manifest?.dist;
          if (dist?.url && dist?.sha256) {
            const status = await capBundle.getStatus().catch(() => ({ activeSha: '' }));
            if (status?.activeSha !== dist.sha256) {
              const bundleUrl = dist.url.startsWith('http')
                ? dist.url
                : `${base}${dist.url.startsWith('/') ? '' : '/'}${dist.url}`;
              await capBundle.downloadAndStageBundle({ url: bundleUrl, sha256: dist.sha256 });
              await capBundle.applyAndReload();
              return;
            }
          }
        }
      } finally {
        clearTimeout(timer);
      }
    }
  } catch {
    // Fall through to standard reload on any network or plugin error
  }

  window.location.reload();
}
