import { qaTest as test, expect } from '../../../erp-ui/vendor/core-ui/e2e/qa.fixture';

test.describe('Sales Mobile Subscriptions WhatsApp Flow', () => {
  test('renders Subscriptions on mobile using DataListMobile instead of legacy KPI cards', async ({ qa, isMobile }) => {
    test.skip(!isMobile, 'Mobile WhatsApp list view test');
    const admin = await qa.openPortalAs('erp-ui', 'admin', { viewport: 'mobile' });

    await qa.step('1. Navigate from WhatsApp dashboard to Sales -> Subscriptions');
    await admin.page.locator('[data-testid="whatsapp-main-agent-item"]', { hasText: /Sales/i }).first().click();
    await admin.page.locator('[data-testid="whatsapp-subagent-item"]', { hasText: /Subscriptions/i }).first().click();
    await admin.page.waitForLoadState('networkidle');

    await qa.step('2. Verify Subscriptions uses WhatsApp DataListMobile without legacy KPI card grid');
    await expect(admin.page.locator('button', { hasText: '+ Subscription' }).first()).toBeVisible({ timeout: 10_000 });
    await expect(admin.page.locator('input[placeholder*="Search name, license or customer"]').first()).toBeVisible({ timeout: 10_000 });
    await expect(admin.page.locator('button', { hasText: '+ Add Subscription' })).toHaveCount(0);

    await admin.close();
  });
});
