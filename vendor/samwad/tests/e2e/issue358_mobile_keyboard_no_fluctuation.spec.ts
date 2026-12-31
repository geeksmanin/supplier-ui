import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { createGroupViaDesktopUI, openSamwadActor } from './fixtures/samwad.fixture';

test.describe('Samwad Issue #358: Mobile Keyboard Must Not Hide & Reopen When Sending', () => {
  test('Tapping Send on Mobile keeps focus on message input with zero blur events', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-viewport spec explicitly opens Desktop + Mobile');

    const runId = `${Date.now()}`;
    const groupName = `QA Keyboard Stability ${runId}`;
    const msgText = `Keyboard stability check ${runId}`;

    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const mobileSession = await openSamwadActor(qa, 'staffA', 'mobile');

    try {
      await desktopSession.studio.step('Create group on Desktop for Mobile keyboard stability test');
      const threadId = await createGroupViaDesktopUI(
        desktopSession.page,
        groupName,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );

      await mobileSession.studio.step('Open group on Mobile and focus message input');
      const mobileRow = mobileSession.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`);
      await expect(mobileRow).toBeVisible({ timeout: 15_000 });
      await mobileSession.studio.click(mobileRow, 250);

      const inputBox = mobileSession.page
        .locator('.wa-mobile-input-box [contenteditable="true"], [role="textbox"]')
        .first();
      await inputBox.waitFor({ state: 'visible', timeout: 15_000 });

      await inputBox.click();
      await mobileSession.page.evaluate(() => {
        const el = document.querySelector('.wa-mobile-input-box [contenteditable="true"]') as HTMLElement | null;
        (window as any).__issue358BlurCount = 0;
        if (el) {
          el.addEventListener('blur', () => {
            (window as any).__issue358BlurCount += 1;
          });
        }
      });

      await mobileSession.page.keyboard.type(msgText);

      const sendBtn = mobileSession.page.locator('button[aria-label="Send"]').first();
      await sendBtn.waitFor({ state: 'visible', timeout: 10_000 });

      await mobileSession.studio.step('Click Send on Mobile and verify zero blur events and continuous focus');
      await sendBtn.click();

      const sentBubble = mobileSession.page
        .locator('.wa-message-bubble')
        .filter({ hasText: msgText })
        .first();
      await expect(sentBubble).toContainText(msgText, { timeout: 15_000 });

      const focusState = await mobileSession.page.evaluate(() => {
        const el = document.querySelector('.wa-mobile-input-box [contenteditable="true"]');
        return {
          blurCount: (window as any).__issue358BlurCount ?? -1,
          isStillFocused: Boolean(el && document.activeElement === el),
          remainingText: el ? (el.textContent || '').trim() : null,
        };
      });

      expect(focusState.blurCount).toBe(0);
      expect(focusState.isStillFocused).toBe(true);
      expect(focusState.remainingText).toBe('');
    } finally {
      await desktopSession.close();
      await mobileSession.close();
    }
  });
});
