import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { getOutboxMessagesFromIDB } from './fixtures/samwad.fixture';

test.describe('Samwad Issue #355: Unsent Banner Clears Immediately After Send', () => {
  test('Online send never leaves stale "unsent message waiting to send" banner', async ({
    page,
    qa,
    studio,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop sidebar + chat banner check runs on desktop');
    const admin = await qa.actor('admin');
    const runId = `${Date.now()}`;

    await qa.loginViaUI(page, 'samwad-ui', admin, studio);

    const laterBtn = page.locator('div[role="dialog"] button:has-text("Later")').first();
    if (await laterBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
      await laterBtn.click();
    }

    // Open Agent Stock • Live Activity Stream from the sidebar
    const stockRow = page.locator('text=Agent Stock • Live Activity Stream >> visible=true').first();
    await stockRow.waitFor({ state: 'visible', timeout: 15_000 });
    await studio.click(stockRow, 250);

    const stockInput = page.locator('.stock-chat-input').first();
    await stockInput.waitFor({ state: 'visible', timeout: 15_000 });

    // Online send: message sends and outbox banner MUST NOT persist
    const onlineMsg = `Online Check ${runId}`;
    await studio.step('Send message online and verify unsent banner does not persist');
    await stockInput.click();
    await stockInput.fill(onlineMsg);
    await page.keyboard.press('Enter');

    const sentBubble = page
      .locator('.stock-chat-bubble, .wa-message-bubble, .stock-voucher-card')
      .filter({ hasText: onlineMsg })
      .first();
    await expect(sentBubble).toContainText(onlineMsg, { timeout: 15_000 });

    await expect
      .poll(async () => (await getOutboxMessagesFromIDB(page)).length, { timeout: 10_000 })
      .toBe(0);

    await expect(page.locator('[data-testid="samwad-outbox-banner"]')).toHaveCount(0);
  });
});
