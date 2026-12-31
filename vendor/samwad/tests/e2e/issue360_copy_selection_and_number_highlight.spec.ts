import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  openSamwadActor,
  sendComposerMessage,
} from './fixtures/samwad.fixture';

test.describe('Issue #360: Samwad Partial Number Highlight & Desktop/Mobile Text Selection Copy', () => {
  test('Desktop & Mobile: Highlighted partial numbers copy on tap, and text selection/double-tap copy preserves gestures', async ({
    qa,
  }, testInfo) => {
    test.skip(
      testInfo.project.name.includes('mobile'),
      'Multi-viewport spec explicitly opens Desktop + Mobile'
    );

    const runId = `${Date.now()}`.slice(-5);
    const partialNum = `98${runId}`;
    const groupName = `QA Copy ${runId}`;
    const messageText = `Customer ref alphaBeta wordCheck partial ${partialNum} endNote`;

    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const mobileSession = await openSamwadActor(qa, 'staffA', 'mobile');

    try {
      await desktopSession.context
        .grantPermissions(['clipboard-read', 'clipboard-write'])
        .catch(() => undefined);
      await mobileSession.context
        .grantPermissions(['clipboard-read', 'clipboard-write'])
        .catch(() => undefined);

      await desktopSession.studio.step('Create group and send message with partial number');
      const threadId = await createGroupViaDesktopUI(
        desktopSession.page,
        groupName,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );

      await desktopSession.page
        .locator(`.channel-row-item[data-channel-id="${threadId}"]`)
        .click();
      await sendComposerMessage(desktopSession.page, messageText, desktopSession.studio);

      const desktopBubble = desktopSession.page
        .locator('.wa-message-bubble', { hasText: messageText })
        .first();
      await expect(desktopBubble).toContainText(messageText, { timeout: 15_000 });

      await desktopSession.studio.step('Desktop: Verify user-select: text and partial number click-to-copy');
      const desktopContent = desktopBubble.locator('.wa-message-content').first();
      const desktopUserSelect = await desktopContent.evaluate(
        (el) => window.getComputedStyle(el).userSelect
      );
      expect(desktopUserSelect).toBe('text');

      const desktopNumSpan = desktopBubble
        .locator(`.wa-copyable-number[data-copy-value="${partialNum}"]`)
        .first();
      await expect(desktopNumSpan).toBeVisible({ timeout: 5_000 });
      await desktopNumSpan.click();

      const desktopCopiedNum = await desktopSession.page.evaluate(() =>
        navigator.clipboard.readText()
      );
      expect(desktopCopiedNum).toBe(partialNum);

      await desktopSession.studio.step('Desktop: Verify partial selection disables custom context menu');
      await desktopContent.evaluate((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node: Node | null = walker.nextNode();
        while (node && !node.textContent?.includes('alphaBeta')) {
          node = walker.nextNode();
        }
        if (!node) throw new Error('Text node alphaBeta not found');
        const idx = node.textContent!.indexOf('alphaBeta');
        const range = document.createRange();
        range.setStart(node, idx);
        range.setEnd(node, idx + 'alphaBeta'.length);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      });
      await desktopContent.click({ button: 'right' });
      await expect(desktopBubble.locator('.wa-message-context-menu')).toHaveCount(0);

      await mobileSession.studio.step('Mobile: Open channel and verify partial number tap-to-copy');
      const mobileRow = mobileSession.page
        .locator(`[data-channel-id="${threadId}"], .channel-row-item:has-text("${groupName}"), .chat-item-row:has-text("${groupName}")`)
        .first();
      await expect(mobileRow).toBeVisible({ timeout: 15_000 });
      await mobileRow.click();

      const mobileBubble = mobileSession.page
        .locator('.wa-message-bubble', { hasText: messageText })
        .first();
      await expect(mobileBubble).toContainText(messageText, { timeout: 15_000 });

      const mobileNumSpan = mobileBubble
        .locator(`.wa-copyable-number[data-copy-value="${partialNum}"]`)
        .first();
      await expect(mobileNumSpan).toBeVisible({ timeout: 5_000 });
      await mobileNumSpan.click();

      await expect(mobileBubble.locator('.wa-message-context-menu')).toHaveCount(0);
      const mobileCopiedNum = await mobileSession.page.evaluate(() =>
        navigator.clipboard.readText()
      );
      expect(mobileCopiedNum).toBe(partialNum);

      await mobileSession.studio.step('Mobile: Double-tap selects word and shows FloatingCopyPill');
      const mobileContent = mobileBubble.locator('.wa-message-content').first();
      await mobileContent.evaluate((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node: Node | null = walker.nextNode();
        while (node && !node.textContent?.includes('wordCheck')) {
          node = walker.nextNode();
        }
        if (!node) throw new Error('Text node wordCheck not found');
        const idx = node.textContent!.indexOf('wordCheck');
        const range = document.createRange();
        range.setStart(node, idx + 2);
        range.setEnd(node, idx + 2);
        const rect = range.getBoundingClientRect();
        el.dispatchEvent(
          new MouseEvent('dblclick', {
            bubbles: true,
            cancelable: true,
            clientX: rect.left,
            clientY: rect.top + rect.height / 2,
          })
        );
      });

      const copyPill = mobileBubble.locator('.wa-floating-copy-pill').first();
      await expect(copyPill).toBeVisible({ timeout: 5_000 });
      await expect(mobileBubble.locator('.wa-message-context-menu')).toHaveCount(0);

      await copyPill.click();
      const mobileCopiedWord = await mobileSession.page.evaluate(() =>
        navigator.clipboard.readText()
      );
      expect(mobileCopiedWord).toContain('wordCheck');
    } finally {
      await desktopSession.close();
      await mobileSession.close();
    }
  });
});
