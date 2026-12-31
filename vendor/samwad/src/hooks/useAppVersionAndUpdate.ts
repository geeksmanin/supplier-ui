import { useState, useEffect, useCallback } from 'react';
import { useAppInstallPrompt, useToast, useDevModeTrigger, checkPlayStoreUpdate, isPlayStoreInstall, triggerPlayStoreUpdate } from '@geeksman/core-ui';
import { useSamwadUpdater } from './useSamwadUpdater';

declare const __ANDROID_VERSION__: string | undefined;
declare const __ANDROID_VERSION_CODE__: number | undefined;

export function useAppVersionAndUpdate() {
  const { showToast } = useToast();
  const {
    updateAvailable,
    newVersion,
    applyUpdate,
    checkForUpdates: checkUpdatesFromHook,
  } = useSamwadUpdater();

  const {
    isStandalone,
    installPwa: rawInstallPwa,
    downloadApk,
    instructionText,
    clearInstructions,
  } = useAppInstallPrompt({
    apkDownloadUrl: '/downloads/samwad.apk',
    hasNativeApk: true,
  });

  const installPwa = useCallback(async () => {
    await rawInstallPwa();
  }, [rawInstallPwa]);

  const configVersion = typeof __ANDROID_VERSION__ !== 'undefined' ? __ANDROID_VERSION__ : '1.0.0';
  const configVersionCode = typeof __ANDROID_VERSION_CODE__ !== 'undefined' ? __ANDROID_VERSION_CODE__ : 1;

  const { handleTap: handleBuildTap, isDevModalOpen, setIsDevModalOpen } = useDevModeTrigger();
  const [androidVersion, setAndroidVersion] = useState<string>(`v${configVersion}`);
  const [androidVersionCode, setAndroidVersionCode] = useState<number | string>(configVersionCode);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);

  useEffect(() => {
    const cap = (window as any).Capacitor;
    if (cap?.Plugins?.App?.getInfo) {
      cap.Plugins.App.getInfo()
        .then((info: any) => {
          if (info?.version) {
            setAndroidVersion(`v${info.version}`);
            if (info?.build) setAndroidVersionCode(info.build);
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleCheckForUpdates = useCallback(async () => {
    setIsCheckingUpdate(true);
    showToast('Checking for application updates...', 'info');
    try {
      const isNative = Boolean((window as any).Capacitor?.isNativePlatform?.());
      const isPlayStoreBuild = isNative ? await isPlayStoreInstall() : false;
      if (isPlayStoreBuild && isNative) {
        const status = await checkPlayStoreUpdate();
        if (status.updateAvailable) {
          showToast('Update available on Google Play! Starting update...', 'success');
          await triggerPlayStoreUpdate();
        } else {
          showToast('App is up to date.', 'success');
        }
        return;
      }

      const hasUpdate = await checkUpdatesFromHook(false, true);
      if (hasUpdate) {
        showToast('Update available! Reloading app...', 'success');
        applyUpdate();
      } else {
        showToast('App is up to date.', 'success');
      }
    } catch (err) {
      console.warn('[CheckForUpdates] Error:', err);
      showToast('Could not check for updates. Please try again.', 'error');
    } finally {
      setIsCheckingUpdate(false);
    }
  }, [checkUpdatesFromHook, applyUpdate, showToast]);

  const webViewVersion = typeof __APP_VERSION__ !== 'undefined'
    ? __APP_VERSION__.replace('samvad-', '')
    : 'v1.0.17';

  return {
    updateAvailable,
    newVersion,
    applyUpdate,
    isCheckingUpdate,
    handleCheckForUpdates,
    isStandalone,
    installPwa,
    downloadApk,
    instructionText,
    clearInstructions,
    handleBuildTap,
    isDevModalOpen,
    setIsDevModalOpen,
    androidVersion,
    androidVersionCode,
    webViewVersion,
  };
}
