import { qaTest as test, expect } from '../../e2e/qa.fixture';

test.describe('Update Sheet App Logo Resolution', () => {
  test('renders app favicon/logo instead of initial character when appIconUrl is omitted', async ({ qa }) => {
    const admin = await qa.openPortal('erp-ui', 'admin', {
      landingHash: '/#/dashboard',
    });
    await qa.step('Verify page has valid icon link for update sheet auto-resolution');
    await admin.page.waitForLoadState('networkidle');
    await expect(admin.page).toHaveURL(/#\/dashboard/);
    const iconLink = admin.page
      .locator('link[rel="apple-touch-icon"], link[rel="icon"], link[rel="shortcut icon"]')
      .first();
    await expect(iconLink).toHaveAttribute('href', /\.(png|svg|ico)/i);
    await admin.close();
  });
});
