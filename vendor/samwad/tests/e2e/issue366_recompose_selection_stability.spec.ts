import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  openSamwadActor,
  sendComposerMessage,
} from './fixtures/samwad.fixture';

test.describe('Issue #366: Samwad Recompose Zero Layout Jump on Text Selection (Desktop & Mobile)', () => {
  test('Desktop & Mobile: Selecting or double-clicking lines in Edit & Recompose does not jump the editor', async ({
    qa,
  }, testInfo) => {
    test.skip(
      testInfo.project.name.includes('mobile'),
      'Multi-viewport spec explicitly tests both Desktop and Mobile'
    );

    const runId = `${Date.now()}`.slice(-5);
    const groupName = `QA Recompose ${runId}`;
    const lines = [
      `(1) 100ML HDPE JERRY CAN WHITE ${runId}`,
      `(2) 20MM THUMB SPRAY WHITE ZONCL1565`,
      `(3) 20MM CAP SEALING MACHINE HAND OPT3`,
      `(4) 200ML HDPE BOTTLE HANDWASH DETTOL`,
      `(5) 100ML PET BOTTLE ROUND AMBER ZONEX`,
      `(6) 28MM RANGOLLI NOZZLE CAP BROWN`,
    ];
    const multiLineMsg = lines.join('\n');

    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const mobileSession = await openSamwadActor(qa, 'staffA', 'mobile');

    try {
      await desktopSession.studio.step('Desktop: Create general group and send multi-line message');
      const threadId = await createGroupViaDesktopUI(
        desktopSession.page,
        groupName,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );

      await desktopSession.page
        .locator(`.channel-row-item[data-channel-id="${threadId}"]`)
        .click();
      await sendComposerMessage(desktopSession.page, multiLineMsg, desktopSession.studio);

      const desktopBubble = desktopSession.page
        .locator('.wa-message-bubble', { hasText: '20MM THUMB SPRAY' })
        .first();
      await expect(desktopBubble).toContainText('20MM THUMB SPRAY WHITE ZONCL1565', { timeout: 15_000 });

      await desktopSession.studio.step('Desktop: Open Edit & Recompose and verify docked toolbar + zero jump on double-click');
      await desktopBubble.click({ button: 'right' });
      const recomposeBtn = desktopBubble.getByRole('button', { name: 'Recompose' }).first();
      await expect(recomposeBtn).toBeVisible({ timeout: 5_000 });
      await recomposeBtn.click();

      await expect(desktopBubble).toContainText('Edit & Recompose', { timeout: 5_000 });
      const desktopToolbar = desktopBubble.locator('[data-testid="wa-formatting-toolbar"]').first();
      await expect(desktopToolbar).toBeVisible({ timeout: 5_000 });

      const desktopEditor = desktopBubble.locator('[contenteditable="true"][role="textbox"]').first();
      await expect(desktopEditor).toBeVisible({ timeout: 5_000 });

      const beforeBox = await desktopEditor.boundingBox();
      expect(beforeBox).not.toBeNull();

      // Locate exact coordinates of "SPRAY" on line 2 before any selection
      const targetCoords = await desktopEditor.evaluate((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node: Node | null = walker.nextNode();
        while (node && !node.textContent?.includes('SPRAY')) {
          node = walker.nextNode();
        }
        if (!node) throw new Error('SPRAY text node not found');
        const idx = node.textContent!.indexOf('SPRAY');
        const range = document.createRange();
        range.setStart(node, idx + 1);
        range.setEnd(node, idx + 3);
        const rect = range.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, top: rect.top };
      });

      // Double-click SPRAY on line 2 and verify editor & line 2 stay locked in place (no jump)
      await desktopSession.page.mouse.dblclick(targetCoords.x, targetCoords.y);
      await desktopSession.page.waitForTimeout(150);

      const afterDblClickBox = await desktopEditor.boundingBox();
      expect(afterDblClickBox).not.toBeNull();
      expect(Math.abs(afterDblClickBox!.y - beforeBox!.y)).toBeLessThan(2);

      const selectedAfterDblClick = await desktopSession.page.evaluate(
        () => window.getSelection()?.toString().trim() || ''
      );
      expect(selectedAfterDblClick).toBe('SPRAY');

      // Drag across the entire line 2 to select the complete row without layout jump
      const line2Bounds = await desktopEditor.evaluate((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node: Node | null = walker.nextNode();
        while (node && !node.textContent?.includes('20MM THUMB SPRAY WHITE ZONCL1565')) {
          node = walker.nextNode();
        }
        if (!node) throw new Error('Line 2 text node not found');
        const range = document.createRange();
        range.selectNodeContents(node);
        const rect = range.getBoundingClientRect();
        return {
          left: rect.left + 2,
          right: rect.right - 2,
          y: rect.top + rect.height / 2,
        };
      });

      await desktopSession.page.mouse.move(line2Bounds.left, line2Bounds.y);
      await desktopSession.page.mouse.down();
      await desktopSession.page.mouse.move(line2Bounds.right, line2Bounds.y, { steps: 8 });
      await desktopSession.page.mouse.up();
      await desktopSession.page.waitForTimeout(150);

      const afterDragBox = await desktopEditor.boundingBox();
      expect(afterDragBox).not.toBeNull();
      expect(Math.abs(afterDragBox!.y - beforeBox!.y)).toBeLessThan(2);

      const selectedRow = await desktopSession.page.evaluate(
        () => window.getSelection()?.toString().trim() || ''
      );
      expect(selectedRow).toContain('(2) 20MM THUMB SPRAY WHITE ZONCL1565');

      // Replace selected row via keyboard & Save & Repost
      const updatedLine2 = `(2) 20MM THUMB SPRAY UPDATED ${runId}`;
      await desktopSession.page.keyboard.type(updatedLine2);
      await desktopBubble.getByRole('button', { name: 'Save & Repost' }).click();

      const updatedDesktopBubble = desktopSession.page
        .locator('.wa-message-bubble', { hasText: updatedLine2 })
        .first();
      await expect(updatedDesktopBubble).toContainText(updatedLine2, { timeout: 15_000 });

      await mobileSession.studio.step('Mobile: Open group, enter Recompose, and verify zero jump on selection');
      const dismissInstallBtn = mobileSession.page.locator('button[aria-label="Dismiss banner"]').first();
      if (await dismissInstallBtn.isVisible({ timeout: 2_500 }).catch(() => false)) {
        await dismissInstallBtn.click();
      }
      const mobileRow = mobileSession.page
        .locator(`[data-channel-id="${threadId}"], .channel-row-item:has-text("${groupName}"), .chat-item-row:has-text("${groupName}")`)
        .first();
      await expect(mobileRow).toBeVisible({ timeout: 15_000 });
      await mobileRow.click();

      const initialMobileWrapper = mobileSession.page
        .locator('.wa-message-bubble-wrapper', { hasText: updatedLine2 })
        .first();
      await expect(initialMobileWrapper).toContainText(updatedLine2, { timeout: 15_000 });
      const mobileMsgId = await initialMobileWrapper.getAttribute('data-msg-id');
      expect(mobileMsgId).toBeTruthy();
      const mobileBubble = mobileSession.page
        .locator(`.wa-message-bubble-wrapper[data-msg-id="${mobileMsgId}"] .wa-message-bubble`)
        .first();

      await mobileBubble.click();
      const mobileRecomposeBtn = mobileBubble.getByRole('button', { name: 'Recompose' }).first();
      await expect(mobileRecomposeBtn).toBeVisible({ timeout: 5_000 });
      await mobileRecomposeBtn.click();

      await expect(mobileBubble).toContainText('Edit & Recompose', { timeout: 5_000 });
      const mobileToolbar = mobileBubble.locator('[data-testid="wa-formatting-toolbar"]').first();
      await expect(mobileToolbar).toBeVisible({ timeout: 5_000 });

      const mobileEditor = mobileBubble.locator('[contenteditable="true"][role="textbox"]').first();
      await expect(mobileEditor).toBeVisible({ timeout: 5_000 });
      await mobileSession.page.waitForTimeout(150);

      const mobileBeforeBox = await mobileEditor.boundingBox();
      expect(mobileBeforeBox).not.toBeNull();

      // Click inside editor and verify no scroll jump and no duplicate FloatingPastePill
      await mobileEditor.click();
      await mobileSession.page.waitForTimeout(150);
      const mobileAfterClickBox = await mobileEditor.boundingBox();
      expect(mobileAfterClickBox).not.toBeNull();
      expect(Math.abs(mobileAfterClickBox!.y - mobileBeforeBox!.y)).toBeLessThan(2);
      await expect(mobileBubble.locator('.wa-floating-paste-pill')).toHaveCount(0);

      // Select text on line 2 and verify editor Y position stays locked
      await mobileEditor.evaluate((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node: Node | null = walker.nextNode();
        while (node && !node.textContent?.includes('SPRAY')) {
          node = walker.nextNode();
        }
        if (!node) throw new Error('SPRAY text node not found on mobile');
        const idx = node.textContent!.indexOf('SPRAY');
        const range = document.createRange();
        range.setStart(node, idx);
        range.setEnd(node, idx + 'SPRAY'.length);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
        document.dispatchEvent(new Event('selectionchange'));
      });
      await mobileSession.page.waitForTimeout(150);

      const mobileAfterBox = await mobileEditor.boundingBox();
      expect(mobileAfterBox).not.toBeNull();
      expect(Math.abs(mobileAfterBox!.y - mobileBeforeBox!.y)).toBeLessThan(2);

      // Click Cut button in toolbar (wait if transient notification toast overlaps toolbar) to prove clipboard action works cleanly
      const cutBtn = mobileToolbar.getByRole('button', { name: 'Cut' });
      await expect(cutBtn).toBeEnabled({ timeout: 3_000 });
      await expect
        .poll(
          async () => {
            const box = await cutBtn.boundingBox();
            if (!box) return false;
            return mobileSession.page.evaluate(
              ({ x, y }) => {
                const hit = document.elementFromPoint(x, y);
                return Boolean(hit?.closest?.('.wa-clip-btn'));
              },
              { x: box.x + box.width / 2, y: box.y + box.height / 2 }
            );
          },
          { timeout: 10_000 }
        )
        .toBe(true);
      await cutBtn.click();
      await expect(mobileEditor).not.toContainText('SPRAY');

      // Incoming message from another participant in General Chat must NOT yank the active recompose editor
      await sendComposerMessage(desktopSession.page, `Incoming chat msg ${runId}`, desktopSession.studio);
      await mobileSession.page.waitForTimeout(800);
      const mobileDuringIncomingBox = await mobileEditor.boundingBox();
      expect(mobileDuringIncomingBox).not.toBeNull();
      expect(Math.abs(mobileDuringIncomingBox!.y - mobileBeforeBox!.y)).toBeLessThan(2);

      await mobileBubble.getByRole('button', { name: 'Cancel' }).click();
    } finally {
      await desktopSession.close();
      await mobileSession.close();
    }
  });
});
