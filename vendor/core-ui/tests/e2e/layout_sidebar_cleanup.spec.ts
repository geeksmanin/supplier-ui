import { qaTest as test, expect } from '../../e2e/qa.fixture';

test.describe('Layout Desktop Sidebar & App List Cleanup', () => {
  test('omits duplicate 9-dots launcher, sidebar version badge, and Dashboard tile in app list', async ({ qa }) => {
    const admin = await qa.openPortal('erp-ui', 'admin', {
      landingHash: '/#/dashboard',
    });
    await qa.step('Inspect left sidebar and app launcher grid');
    await admin.page.waitForLoadState('networkidle');

    await expect(admin.page.locator('[title="All Applications"]')).toHaveCount(0);
    await expect(admin.page.locator('[title^="Active UI Version:"]')).toHaveCount(0);
    await expect(admin.page.locator('[title*="Click to update"]')).toHaveCount(0);
    await expect(admin.page.locator('text=Application Update Available')).toHaveCount(0);
    await expect(admin.page.locator('[title="Logout"]')).toBeVisible();
    const headerOverflow = await admin.page.locator('main').evaluate((el) => window.getComputedStyle(el.parentElement!).overflow);
    expect(headerOverflow).toBe('hidden');
    const railItemBox = await admin.page.locator('aside [title="Dashboard"]').boundingBox();
    expect(railItemBox).not.toBeNull();
    expect(railItemBox!.height).toBeLessThanOrEqual(48);
    await expect(admin.page.locator('img[alt="POS"]')).toBeVisible();
    await expect(admin.page.locator('svg ellipse').first()).toBeVisible();

    await admin.close();
  });
});
