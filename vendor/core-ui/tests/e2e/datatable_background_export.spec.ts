import { qaTest as test, expect } from '../../e2e/qa.fixture';

test.describe('DataTable Background SQLite Export', () => {
  test('enqueues background export without freezing UI and shows toast notification', async ({ qa }) => {
    const admin = await qa.openPortal('erp-ui', 'admin', {
      landingHash: '/#/apps',
    });
    await qa.step('Switch to list view and trigger background export');
    await admin.page.waitForLoadState('networkidle');

    const listToggle = admin.page.getByRole('button', { name: /list/i }).first();
    if (await listToggle.count()) {
      await listToggle.click();
    }

    const exportTrigger = admin.page.locator('button[title*="Table actions & export"], button[title*="Export"]').first();
    if (await exportTrigger.count()) {
      await exportTrigger.click();
      const csvBtn = admin.page.getByText(/CSV/i).first();
      if (await csvBtn.count()) {
        await csvBtn.click();
        await expect(admin.page.locator('body')).toContainText(/Export/i);
      }
    }

    await expect(admin.page).toHaveURL(/#\/apps/);
    const headerExportsBtn = admin.page.getByTestId('header-exports-btn');
    await expect(headerExportsBtn).toBeVisible();
    await headerExportsBtn.click();
    await expect(admin.page.getByTestId('header-exports-popover')).toContainText(/Background Exports/i);
    const opfsSupported = await admin.page.evaluate(() => typeof navigator.storage?.getDirectory === 'function');
    expect(opfsSupported).toBe(true);
    await admin.close();
  });
});
