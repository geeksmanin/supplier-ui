import { isNativePlatform } from './platform';

export interface InstallSourceResult {
  isPlayStore: boolean;
  installerPackage: string;
}

export interface PlayStoreUpdateStatus {
  updateAvailable: boolean;
  availableVersionCode?: number;
  immediateAllowed: boolean;
  flexibleAllowed: boolean;
}

const PLAY_STORE_PACKAGE = 'com.android.vending';

async function loadAppUpdatePlugin(): Promise<any> {
  const nativePlugin = (window as any).Capacitor?.Plugins?.AppUpdate;
  if (nativePlugin && typeof nativePlugin.getAppUpdateInfo === 'function') {
    return {
      AppUpdate: nativePlugin,
      AppUpdateAvailability: { UPDATE_AVAILABLE: 2 },
    };
  }
  const capPkg = '@capawesome/capacitor-app-update';
  return import(/* @vite-ignore */ capPkg).catch(() => null);
}

/**
 * Resolves the native Android install source in code via PackageManager
 * (`AppInstaller.getInstallSource`), falling back to Play Core availability
 * or `VITE_IS_PLAY_STORE` only when the native plugin method is absent.
 */
export async function getNativeInstallSource(): Promise<InstallSourceResult> {
  if (!isNativePlatform()) {
    return { isPlayStore: false, installerPackage: '' };
  }

  try {
    const plugin = (window as any).Capacitor?.Plugins?.AppInstaller;
    if (plugin && typeof plugin.getInstallSource === 'function') {
      const res = await plugin.getInstallSource();
      if (res && typeof res.isPlayStore === 'boolean') {
        return {
          isPlayStore: res.isPlayStore,
          installerPackage: String(res.installerPackage || ''),
        };
      }
    }
  } catch {
    // Fall through to Play Core probe
  }

  if (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_IS_PLAY_STORE === 'true') {
    return { isPlayStore: true, installerPackage: PLAY_STORE_PACKAGE };
  }

  try {
    const capMod = await loadAppUpdatePlugin();
    if (capMod?.AppUpdate) {
      await capMod.AppUpdate.getAppUpdateInfo();
      return { isPlayStore: true, installerPackage: PLAY_STORE_PACKAGE };
    }
  } catch {
    // Play Core rejects when the APK was not installed via Google Play
  }

  return { isPlayStore: false, installerPackage: '' };
}

export async function isPlayStoreInstall(): Promise<boolean> {
  const res = await getNativeInstallSource();
  return res.isPlayStore;
}

export async function checkPlayStoreUpdate(): Promise<PlayStoreUpdateStatus> {
  if (!isNativePlatform()) {
    return { updateAvailable: false, immediateAllowed: false, flexibleAllowed: false };
  }
  try {
    const capMod = await loadAppUpdatePlugin();
    if (!capMod?.AppUpdate) {
      return { updateAvailable: false, immediateAllowed: false, flexibleAllowed: false };
    }
    const { AppUpdate, AppUpdateAvailability } = capMod;
    const info = await AppUpdate.getAppUpdateInfo();
    const availableCode = AppUpdateAvailability?.UPDATE_AVAILABLE ?? 2;
    const available = info?.updateAvailability === availableCode;
    return {
      updateAvailable: Boolean(available),
      availableVersionCode: info?.availableVersionCode,
      immediateAllowed: Boolean(info?.immediateUpdateAllowed),
      flexibleAllowed: Boolean(info?.flexibleUpdateAllowed),
    };
  } catch {
    return { updateAvailable: false, immediateAllowed: false, flexibleAllowed: false };
  }
}

export async function triggerPlayStoreUpdate(): Promise<'started' | 'opened_store' | 'unavailable'> {
  if (!isNativePlatform()) return 'unavailable';
  try {
    const capMod = await loadAppUpdatePlugin();
    if (!capMod?.AppUpdate) return 'unavailable';
    const { AppUpdate, AppUpdateAvailability } = capMod;
    const info = await AppUpdate.getAppUpdateInfo();
    const availableCode = AppUpdateAvailability?.UPDATE_AVAILABLE ?? 2;
    if (info?.updateAvailability === availableCode) {
      if (info.immediateUpdateAllowed) {
        await AppUpdate.performImmediateUpdate();
        return 'started';
      }
      if (info.flexibleUpdateAllowed) {
        await AppUpdate.startFlexibleUpdate();
        return 'started';
      }
    }
    if (typeof AppUpdate.openAppStore === 'function') {
      await AppUpdate.openAppStore();
      return 'opened_store';
    }
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}
