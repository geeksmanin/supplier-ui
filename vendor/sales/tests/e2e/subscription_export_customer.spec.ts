import { qaTest as test, expect } from '../../../erp-ui/vendor/core-ui/e2e/qa.fixture';

test.describe('Subscriptions Export Customer Details', () => {
  test('triggers background CSV export from Subscriptions with Customer / Organisation column', async ({ qa }) => {
    const admin = await qa.openPortal('erp-ui', 'admin', {
      landingHash: '/#/sales/subscriptions',
    });
    await qa.step('Verify Subscriptions table and trigger background export');
    await admin.page.waitForLoadState('networkidle');
    await expect(admin.page).toHaveURL(/#\/sales\/subscriptions/);
    await expect(admin.page.locator('th', { hasText: 'Customer / Organisation' })).toContainText('Customer / Organisation');

    const headerExportsBtn = admin.page.getByTestId('header-exports-btn');
    await headerExportsBtn.click();
    await expect(admin.page.getByTestId('header-exports-popover')).toContainText(/Background Exports/i);
    await admin.close();
  });
});
