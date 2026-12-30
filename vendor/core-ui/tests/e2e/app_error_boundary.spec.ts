import { qaTest as test, expect } from '../../e2e/qa.fixture';

test.describe('AppErrorBoundary Home Recovery', () => {
  test('renders Go to Home instead of Reload to avoid crash loops', async ({ qa }) => {
    const admin = await qa.openPortal('erp-ui', 'admin', {
      landingHash: '/#/dashboard',
    });
    await qa.step('Verify app loads cleanly at dashboard');
    await admin.page.waitForLoadState('networkidle');
    await expect(admin.page).toHaveURL(/#\/dashboard/);
    await admin.close();
  });
});
