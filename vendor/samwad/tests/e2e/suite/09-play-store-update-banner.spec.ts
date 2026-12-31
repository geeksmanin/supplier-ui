import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { openSamwadActor } from '../fixtures/samwad.fixture';

test.describe('Issue #354: Play Store Install-Source Detection & Update Banner', () => {
  test('09. Shows Play Store update banner instead of sideload banner when installed from Google Play', async ({
    qa,
  }) => {
    const mobileSession = await openSamwadActor(qa, 'admin', 'mobile');
    try {
      await mobileSession.page.addInitScript(() => {
        (window as any).__playUpdateTriggered = false;
        (window as any).Capacitor = {
          isNativePlatform: () => true,
          getPlatform: () => 'android',
          Plugins: {
            App: {
              getInfo: async () => ({ version: '1.0.52', build: '40' }),
            },
            AppInstaller: {
              getInstallSource: async () => ({
                isPlayStore: true,
                installerPackage: 'com.android.vending',
              }),
            },
            AppUpdate: {
              getAppUpdateInfo: async () => ({
                updateAvailability: 2,
                availableVersionCode: 99,
                immediateUpdateAllowed: true,
                flexibleUpdateAllowed: true,
              }),
              performImmediateUpdate: async () => {
                (window as any).__playUpdateTriggered = true;
                return { code: 0 };
              },
            },
          },
        };
      });

      await mobileSession.page.reload({ waitUntil: 'domcontentloaded' });

      const playBanner = mobileSession.page.getByTestId('play-store-update-banner');
      await expect(playBanner).toBeVisible({ timeout: 10_000 });
      await expect(playBanner).toContainText('Update available on Google Play');
      await expect(playBanner).toContainText('A newer version of Samvad is ready on Play Store.');
      await expect(mobileSession.page.locator('#app-update-banner')).toBeHidden();

      await playBanner.locator('button[aria-label="Dismiss Play Store update"]').click();
      await expect(playBanner).toBeHidden({ timeout: 5_000 });

      await mobileSession.traps.assertHealthy(mobileSession.page);
    } finally {
      await mobileSession.close().catch(() => undefined);
    }
  });
});
