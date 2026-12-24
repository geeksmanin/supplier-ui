import { qaTest as test, expect } from '../../e2e/qa.fixture';

test.describe('AppInstallBanner Play Store Support', () => {
  test('01. Mobile Android renders Play Store and Web App (PWA) install actions', async ({
    qa,
    browser,
  }) => {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36',
    });

    try {
      const page = await ctx.newPage();
      const baseURL = qa.portalURL('erp-customer-ui').replace(/\/+$/, '');
      await page.goto(`${baseURL}/#/login?workspace=synchx`, { waitUntil: 'domcontentloaded' });

      const installDialog = page.locator('[role="dialog"][aria-label^="Install "]').first();
      await expect(installDialog).toBeVisible({ timeout: 15_000 });
      await expect(installDialog).toContainText('Play Store');
      await expect(installDialog).toContainText('Web App (PWA)');
      await expect(installDialog.getByRole('button', { name: /Play Store/i })).toHaveCount(1);
      await expect(installDialog.getByRole('button', { name: /Web App \(PWA\)/i })).toHaveCount(1);
    } finally {
      await ctx.close();
    }
  });
});
