import { qaTest as test, expect } from '../../e2e/qa.fixture';

test.describe('Core UI Mobile WhatsApp Agent & Sub-Agent Shell', () => {
  test('renders WhatsApp Main Agents list, inline search, and Sub-Agent Hub on mobile while keeping desktop unchanged', async ({
    qa,
  }) => {
    const admin = await qa.openPortal('erp-ui', 'admin', {
      landingHash: '/#/dashboard',
    });

    await qa.step('1. Verify Desktop LayoutDesktop has zero mobile WhatsApp shell');
    await admin.page.waitForLoadState('networkidle');
    await expect(admin.page.locator('[data-testid="whatsapp-main-agents-list"]')).toHaveCount(0);

    await qa.step('2. Switch to Mobile viewport (390x844) and verify Geeksman OS header, bottom nav & Main Agents list + Pinning');
    await admin.page.setViewportSize({ width: 390, height: 844 });
    await expect(admin.page.locator('header', { hasText: 'Geeksman OS' })).toBeVisible({ timeout: 10_000 });
    await expect(admin.page.locator('[data-testid="whatsapp-bottom-nav"]')).toBeVisible({ timeout: 10_000 });
    await expect(admin.page.locator('[data-testid="whatsapp-main-agents-list"]')).toBeVisible({ timeout: 10_000 });
    expect(await admin.page.locator('[data-testid="whatsapp-main-agent-item"]').count()).toBeGreaterThan(2);
    const contactsRow = admin.page.locator('[data-testid="whatsapp-main-agent-item"]', { hasText: /Contacts/i }).first();
    await contactsRow.locator('button[data-testid^="pin-agent-"]').first().click();
    await expect(admin.page.locator('[data-testid="whatsapp-pinned-agents-section"]')).toBeVisible();

    await qa.step('3. Filter inline via WhatsApp global search bar');
    const searchInput = admin.page.locator('[data-testid="whatsapp-agent-search-input"]');
    await searchInput.fill('Contacts');
    await expect(admin.page.locator('[data-testid="whatsapp-search-result-item"]').first()).toBeVisible();
    await searchInput.fill('');

    await qa.step('4. Open Main Agent -> Sub-Agent Hub -> Back');
    await admin.page.locator('[data-testid="whatsapp-main-agent-item"]', { hasText: /Contacts/i }).first().click();
    await expect(admin.page.locator('[data-testid="whatsapp-subagent-hub"]')).toBeVisible({ timeout: 10_000 });
    expect(await admin.page.locator('[data-testid="whatsapp-subagent-item"]').count()).toBeGreaterThan(0);

    await admin.page.locator('[data-testid="sub-agent-hub-back"]').click();
    await expect(admin.page.locator('[data-testid="whatsapp-main-agents-list"]')).toBeVisible();

    await admin.close();
  });
});

