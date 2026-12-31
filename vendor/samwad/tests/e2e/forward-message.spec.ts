import { qaTest as test, expect } from '@geeksman/core-ui/e2e';

test.describe('Samwad Forward Message E2E', () => {
  test('1. Desktop & Mobile: Forward message to another group', async ({
    page,
    qa,
    studio,
  }) => {
    const admin = await qa.actor('admin');
    await qa.loginViaUI(page, 'samwad-ui', admin, studio);

    await studio.step('Open first chat channel');
    const firstRow = page.locator('.channel-row-item').first();
    await expect(firstRow).toBeVisible({ timeout: 15000 });
    await studio.click(firstRow, 400);

    await studio.step('Send a message to forward');
    const msgInput = page.locator('[contenteditable="true"]').first();
    await expect(msgInput).toBeVisible({ timeout: 15000 });
    const uniqueText = `Forward E2E ${Date.now()}`;
    await msgInput.fill(uniqueText);
    await msgInput.press('Enter');

    const bubble = page.locator('.wa-message-bubble', { hasText: uniqueText }).first();
    await expect(bubble).toContainText(uniqueText, { timeout: 10000 });

    await studio.step('Open Forward modal from message');
    await bubble.hover();
    const forwardBtn = page.locator('button[title="Forward"]').first();
    if (await forwardBtn.isVisible().catch(() => false)) {
      await studio.click(forwardBtn, 300);
    } else {
      await bubble.click({ button: 'right' });
      const menuForward = page.locator('button', { hasText: 'Forward' }).first();
      await expect(menuForward).toBeVisible({ timeout: 5000 });
      await studio.click(menuForward, 300);
    }

    const modal = page.getByTestId('forward-message-modal');
    await expect(modal).toBeVisible({ timeout: 5000 });

    await studio.step('Select target group/chat and confirm forward');
    const firstTarget = page.locator('[data-testid^="forward-channel-"]').first();
    await expect(firstTarget).toBeVisible({ timeout: 10000 });
    await studio.click(firstTarget, 300);

    const confirmBtn = page.getByTestId('forward-confirm-btn');
    await expect(confirmBtn).toContainText('Forward (1)');
    await studio.click(confirmBtn, 400);

    await expect(modal).toBeHidden({ timeout: 10000 });
  });
});
