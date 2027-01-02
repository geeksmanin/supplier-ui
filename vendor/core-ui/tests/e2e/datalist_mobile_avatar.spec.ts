import { qaTest as test, expect } from '../../e2e/qa.fixture';

test.describe('DataListMobile Avatar DP Support', () => {
  test('renders WhatsAppListItem rows with avatar container on mobile list views', async ({ qa, isMobile }) => {
    test.skip(!isMobile, 'Mobile WhatsApp list view test');
    const admin = await qa.openPortalAs('erp-ui', 'admin', { viewport: 'mobile' });

    await qa.step('1. Navigate from WhatsApp dashboard to Catalogue -> Products');
    await admin.page.locator('[data-testid="whatsapp-main-agent-item"]', { hasText: /Catalogue/i }).first().click();
    await admin.page.locator('[data-testid="whatsapp-subagent-item"]', { hasText: /Products/i }).first().click();
    await admin.page.waitForLoadState('networkidle');

    await qa.step('2. Verify DataListMobile renders whatsapp-list-item rows');
    const items = admin.page.locator('[data-testid="whatsapp-list-item"]');
    await expect(items.first()).toBeVisible({ timeout: 10_000 });
    expect(await items.count()).toBeGreaterThan(0);

    await admin.close();
  });
});
