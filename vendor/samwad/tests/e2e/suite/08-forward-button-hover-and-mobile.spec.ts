import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  openSamwadActor,
  sendComposerMessage,
} from '../fixtures/samwad.fixture';

test.describe('Issue #370: Samwad Desktop Hover Forward Button & Mobile Forward', () => {
  test('08. Quick-actions Forward button stays visible on hover next to bubble (self & incoming) on Desktop and Forward works on Mobile', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-viewport spec explicitly opens Desktop + Mobile');

    const runId = `${Date.now()}`;
    const sourceGroup = `QA Fwd Src ${runId}`;
    const targetGroup = `QA Fwd Dst ${runId}`;
    const selfMsgText = `Self forward check ${runId}`;
    const incomingMsgText = `Incoming forward check ${runId}`;
    const mobileFwdText = `Mobile forward check ${runId}`;

    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const mobileSession = await openSamwadActor(qa, 'staffA', 'mobile');

    try {
      await desktopSession.studio.step('Create source and target groups on Desktop');
      const sourceThreadId = await createGroupViaDesktopUI(
        desktopSession.page,
        sourceGroup,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );
      const targetThreadId = await createGroupViaDesktopUI(
        desktopSession.page,
        targetGroup,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );

      await desktopSession.page.locator(`.channel-row-item[data-channel-id="${sourceThreadId}"]`).click();
      await sendComposerMessage(desktopSession.page, selfMsgText, desktopSession.studio);

      const selfBubble = desktopSession.page
        .locator('.wa-message-bubble', { hasText: selfMsgText })
        .first();
      await expect(selfBubble).toContainText(selfMsgText, { timeout: 15_000 });

      await desktopSession.studio.step('Hover outgoing bubble and verify Forward button stays visible and unclipped on mouse hover');
      await selfBubble.hover();
      const selfForwardBtn = selfBubble.locator('button[title="Forward"]').first();
      await expect(selfForwardBtn).toBeVisible({ timeout: 5_000 });

      const streamEl = desktopSession.page.locator('.wa-doodle-bg').first();
      const streamBox = await streamEl.boundingBox();
      const bubbleBox = await selfBubble.boundingBox();
      const fwdBox = await selfForwardBtn.boundingBox();
      expect(streamBox).not.toBeNull();
      expect(bubbleBox).not.toBeNull();
      expect(fwdBox).not.toBeNull();

      // Forward button must be fully inside the visible chat stream and adjacent to the left of self bubble
      expect(fwdBox!.x).toBeGreaterThanOrEqual(streamBox!.x);
      expect(fwdBox!.x + fwdBox!.width).toBeLessThanOrEqual(bubbleBox!.x + 1);
      expect(bubbleBox!.x - (fwdBox!.x + fwdBox!.width)).toBeLessThanOrEqual(40);

      // Move mouse directly onto the Forward button itself — must remain visible on hover!
      await desktopSession.page.mouse.move(fwdBox!.x + fwdBox!.width / 2, fwdBox!.y + fwdBox!.height / 2);
      await desktopSession.page.waitForTimeout(200);
      await expect(selfForwardBtn).toBeVisible({ timeout: 3_000 });

      await desktopSession.studio.click(selfForwardBtn, 300);
      const desktopModal = desktopSession.page.getByTestId('forward-message-modal');
      await expect(desktopModal).toBeVisible({ timeout: 5_000 });
      const desktopTargetBtn = desktopSession.page.getByTestId(`forward-channel-${targetThreadId}`);
      await expect(desktopTargetBtn).toBeVisible({ timeout: 10_000 });
      await desktopSession.studio.click(desktopTargetBtn, 250);
      await desktopSession.studio.click(desktopSession.page.getByTestId('forward-confirm-btn'), 350);
      await expect(desktopModal).toBeHidden({ timeout: 10_000 });

      await mobileSession.studio.step('Send incoming message from Mobile and verify Forward via Mobile menu');
      const mobileInstallDismiss = mobileSession.page
        .locator('div[role="dialog"] button[aria-label="Dismiss banner"], div[role="dialog"] button:has-text("Later")')
        .first();
      if (await mobileInstallDismiss.isVisible({ timeout: 500 }).catch(() => false)) {
        await mobileInstallDismiss.click();
      }
      const mobileSourceRow = mobileSession.page.locator(`.chat-item-row[data-channel-id="${sourceThreadId}"]`).first();
      await expect(mobileSourceRow).toBeVisible({ timeout: 15_000 });
      await mobileSourceRow.click();

      await sendComposerMessage(mobileSession.page, incomingMsgText, mobileSession.studio);
      await sendComposerMessage(mobileSession.page, mobileFwdText, mobileSession.studio);

      const mobileBubble = mobileSession.page
        .locator('.wa-message-bubble', { hasText: mobileFwdText })
        .first();
      await expect(mobileBubble).toContainText(mobileFwdText, { timeout: 15_000 });
      await mobileBubble.locator('button[aria-label="Message options"]').first().click({ force: true });
      const mobileMenuForwardBtn = mobileBubble.locator('button:has-text("Forward")').first();
      await expect(mobileMenuForwardBtn).toBeVisible({ timeout: 5_000 });
      await mobileSession.studio.click(mobileMenuForwardBtn, 300);

      const mobileModal = mobileSession.page.getByTestId('forward-message-modal');
      await expect(mobileModal).toBeVisible({ timeout: 5_000 });
      const mobileTargetBtn = mobileSession.page.getByTestId(`forward-channel-${targetThreadId}`);
      await expect(mobileTargetBtn).toBeVisible({ timeout: 10_000 });
      await mobileSession.studio.click(mobileTargetBtn, 250);
      await mobileSession.studio.click(mobileSession.page.getByTestId('forward-confirm-btn'), 350);
      await expect(mobileModal).toBeHidden({ timeout: 10_000 });

      await desktopSession.studio.step('Verify incoming bubble Forward quick-action stays visible & unclipped on Desktop hover');
      const incomingBubble = desktopSession.page
        .locator('.wa-message-bubble', { hasText: incomingMsgText })
        .first();
      await expect(incomingBubble).toContainText(incomingMsgText, { timeout: 15_000 });
      await incomingBubble.hover();
      const incomingFwdBtn = incomingBubble.locator('button[title="Forward"]').first();
      await expect(incomingFwdBtn).toBeVisible({ timeout: 5_000 });

      const inBubbleBox = await incomingBubble.boundingBox();
      const inFwdBox = await incomingFwdBtn.boundingBox();
      expect(inBubbleBox).not.toBeNull();
      expect(inFwdBox).not.toBeNull();
      expect(inFwdBox!.x + inFwdBox!.width).toBeLessThanOrEqual(streamBox!.x + streamBox!.width);
      expect(inFwdBox!.x).toBeGreaterThanOrEqual(inBubbleBox!.x + inBubbleBox!.width - 1);

      await desktopSession.page.mouse.move(inFwdBox!.x + inFwdBox!.width / 2, inFwdBox!.y + inFwdBox!.height / 2);
      await desktopSession.page.waitForTimeout(200);
      await expect(incomingFwdBtn).toBeVisible({ timeout: 3_000 });

      await desktopSession.studio.step('Verify both forwarded messages arrived in target group');
      await desktopSession.page.locator(`.channel-row-item[data-channel-id="${targetThreadId}"]`).click();
      await expect(desktopSession.page.locator('.wa-message-bubble', { hasText: selfMsgText }).first()).toContainText(selfMsgText, { timeout: 15_000 });
      await expect(desktopSession.page.locator('.wa-message-bubble', { hasText: mobileFwdText }).first()).toContainText(mobileFwdText, { timeout: 15_000 });
    } finally {
      await desktopSession.close();
      await mobileSession.close();
    }
  });
});
