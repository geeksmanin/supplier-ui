import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { createGroupViaDesktopUI, openSamwadActor } from './fixtures/samwad.fixture';

test.describe('Samwad Issue #360 & #364: 3-Dots Detailed View, Older Scroll, & Single Shift+Enter / Mobile Enter Newline', () => {
  test('1. Detailed/Compact toggle is inside 3-dots menu (no floating button) in Agent Stock', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop header 3-dots overflow test');
    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');

    try {
      await sessionAdmin.studio.step('Open Agent Stock and verify no floating Detailed/Compact button');
      const stockRow = sessionAdmin.page
        .locator('.channel-row-item[data-channel-id="agent-stock"]')
        .first();
      await stockRow.waitFor({ state: 'visible', timeout: 15_000 });
      await sessionAdmin.studio.click(stockRow, 200);

      await expect(sessionAdmin.page.locator('.stock-compact-toggle-btn')).toHaveCount(0);

      await sessionAdmin.studio.step('Open 3-dots menu and toggle Compact / Detailed Cards View');
      const moreBtn = sessionAdmin.page.locator('button[aria-label="More Options"]').first();
      await moreBtn.click();

      const toggleItem = sessionAdmin.page
        .locator('button:has-text("Compact Cards View"), button:has-text("Detailed Cards View")')
        .first();
      await expect(toggleItem).toBeVisible({ timeout: 5_000 });
      const initialLabel = (await toggleItem.innerText()).trim();
      await toggleItem.click();

      await moreBtn.click();
      const updatedItem = sessionAdmin.page
        .locator('button:has-text("Compact Cards View"), button:has-text("Detailed Cards View")')
        .first();
      await expect(updatedItem).toBeVisible({ timeout: 5_000 });
      const updatedLabel = (await updatedItem.innerText()).trim();
      expect(updatedLabel).not.toBe(initialLabel);
    } finally {
      await sessionAdmin.close();
    }
  });

  test('2. Desktop single Shift+Enter jumps to new line immediately; Mobile Enter inserts newline without sending', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-viewport Desktop + Mobile newline test');
    const runId = `${Date.now()}`;
    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const mobileSession = await openSamwadActor(qa, 'staffA', 'mobile');

    try {
      const threadId = await createGroupViaDesktopUI(
        desktopSession.page,
        `QA Newline ${runId}`,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );

      // Desktop: single Shift+Enter must jump to new line on first press
      await desktopSession.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();
      const desktopInput = desktopSession.page.locator('.wa-desktop-input-box [contenteditable="true"]').first();
      await desktopInput.click();
      await desktopSession.page.keyboard.type(`DLine1 ${runId}`);
      await desktopSession.page.keyboard.press('Shift+Enter');
      await desktopSession.page.keyboard.type(`DLine2 ${runId}`);
      await desktopSession.page.keyboard.press('Enter');

      const desktopBubble = desktopSession.page
        .locator('.wa-message-bubble')
        .filter({ hasText: `DLine1 ${runId}` })
        .first();
      await expect(desktopBubble).toContainText(`DLine2 ${runId}`, { timeout: 10_000 });
      await expect(desktopBubble.locator('br')).toHaveCount(1);

      // Mobile: plain Enter inserts newline without sending; Send FAB sends multiline message
      await mobileSession.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();
      const mobileInput = mobileSession.page.locator('.wa-mobile-input-box [contenteditable="true"]').first();
      await mobileInput.click();
      await mobileSession.page.keyboard.type(`MLine1 ${runId}`);
      await mobileSession.page.keyboard.press('Enter');
      await mobileSession.page.keyboard.type(`MLine2 ${runId}`);

      // Message must NOT have been sent yet on Enter
      await expect(
        mobileSession.page.locator('.wa-message-bubble').filter({ hasText: `MLine1 ${runId}` })
      ).toHaveCount(0);

      await mobileSession.page.locator('button[aria-label="Send"]').first().click();
      const mobileBubble = mobileSession.page
        .locator('.wa-message-bubble')
        .filter({ hasText: `MLine1 ${runId}` })
        .first();
      await expect(mobileBubble).toContainText(`MLine2 ${runId}`, { timeout: 10_000 });
      await expect(mobileBubble.locator('br')).toHaveCount(1);
    } finally {
      await desktopSession.close();
      await mobileSession.close();
    }
  });
});
