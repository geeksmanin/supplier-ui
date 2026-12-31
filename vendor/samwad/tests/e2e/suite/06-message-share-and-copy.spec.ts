import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  openSamwadActor,
  sendComposerMessage,
} from '../fixtures/samwad.fixture';

test.describe('Issue #330: Samwad Message Dropdown Share & Copy', () => {
  test('06. Message dropdown Share button copies link & text fallback on Desktop and works on Mobile', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-viewport spec explicitly opens Desktop + Mobile');

    const runId = `${Date.now()}`;
    const groupName = `QA Share ${runId}`;
    const messageText = `Shareable message ${runId}`;

    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const mobileSession = await openSamwadActor(qa, 'staffA', 'mobile');

    try {
      await desktopSession.studio.step('Create group and send message on Desktop');
      const threadId = await createGroupViaDesktopUI(
        desktopSession.page,
        groupName,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );

      await desktopSession.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();
      await sendComposerMessage(desktopSession.page, messageText, desktopSession.studio);

      const sentBubble = desktopSession.page
        .locator('.wa-message-bubble', { hasText: messageText })
        .first();
      await expect(sentBubble).toContainText(messageText, { timeout: 15_000 });

      await desktopSession.studio.step('Open message dropdown and click Share on Desktop');
      await desktopSession.context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
      await sentBubble.hover();
      await sentBubble.locator('button[aria-label="Message options"]').first().click({ force: true });

      const shareBtn = sentBubble.locator('button:has-text("Share")').first();
      await expect(shareBtn).toBeVisible({ timeout: 5_000 });
      await shareBtn.click();

      await expect(
        sentBubble.locator('button:has-text("Copied link & text"), button:has-text("Shared!")').first()
      ).toBeVisible({ timeout: 5_000 });

      const clipboardText = await desktopSession.page.evaluate(() => navigator.clipboard.readText());
      expect(clipboardText).toContain(messageText);

      await mobileSession.studio.step('Verify Share option in Mobile message dropdown');
      const mobileDismiss = mobileSession.page
        .locator('div[role="dialog"] button[aria-label="Dismiss banner"], div[role="dialog"] button:has-text("Later")')
        .first();
      if (await mobileDismiss.isVisible({ timeout: 800 }).catch(() => false)) {
        await mobileDismiss.click();
      }
      const mobileRow = mobileSession.page.locator(`.chat-item-row[data-channel-id="${threadId}"]`).first();
      await expect(mobileRow).toBeVisible({ timeout: 15_000 });
      await mobileSession.studio.click(mobileRow, 200);

      const mobileBubble = mobileSession.page
        .locator('.wa-message-bubble', { hasText: messageText })
        .first();
      await expect(mobileBubble).toContainText(messageText, { timeout: 15_000 });
      await mobileBubble.scrollIntoViewIfNeeded();
      await mobileBubble.locator('button[aria-label="Message options"]').first().click();
      await expect(mobileBubble.locator('button:has-text("Share")').first()).toBeVisible({ timeout: 5_000 });
    } finally {
      await desktopSession.close();
      await mobileSession.close();
    }
  });
});
