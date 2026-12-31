import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  openSamwadActor,
  sendComposerMessage,
} from '../fixtures/samwad.fixture';

const SAMPLE_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

test.describe('Issue #346: Samwad Copy/Paste Newlines & Picture Caption Formatting', () => {
  test('05. Copy multiline message and paste into picture caption preserves newlines and WA formatting on Desktop & Mobile', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-viewport spec explicitly opens Desktop + Mobile');

    const runId = `${Date.now()}`;
    const groupName = `QA Newline Caption ${runId}`;
    const multiLineMsg = [
      `*Physical / Received Stocks ${runId}*`,
      'DATE:- 04-12-2026 : Rec At : *NEW GODOWN*',
      '===TRAY ROOM===(1 Items)',
      '(1) 1000ML PET BOTTLE',
    ].join('\n');

    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const mobileSession = await openSamwadActor(qa, 'staffA', 'mobile');

    try {
      await desktopSession.studio.step('Create group and send multiline WhatsApp message on Desktop');
      const threadId = await createGroupViaDesktopUI(
        desktopSession.page,
        groupName,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );

      await desktopSession.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();
      await sendComposerMessage(desktopSession.page, multiLineMsg, desktopSession.studio);

      const sentBubble = desktopSession.page
        .locator('.wa-message-bubble', { hasText: `Physical / Received Stocks ${runId}` })
        .first();
      await expect(sentBubble).toContainText(`Physical / Received Stocks ${runId}`, { timeout: 15_000 });
      await expect(sentBubble.locator('br')).toHaveCount(3);

      await desktopSession.studio.step('Copy multiline message via bubble context menu');
      await desktopSession.context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
      await sentBubble.hover();
      const threeDots = sentBubble.locator('button[aria-label="Message options"]').first();
      await threeDots.click({ force: true });
      const copyBtn = sentBubble.locator('button:has-text("Copy")').first();
      await expect(copyBtn).toBeVisible({ timeout: 5_000 });
      await copyBtn.click();
      await expect(sentBubble.locator('button:has-text("Copied to clipboard")').first()).toBeVisible({ timeout: 5_000 });
      const copiedClipboardText = await desktopSession.page.evaluate(() => navigator.clipboard.readText());
      expect(copiedClipboardText).toBe(multiLineMsg);

      await desktopSession.studio.step('Attach picture and paste multiline text into Desktop lightbox caption');
      const desktopGalleryInput = desktopSession.page.locator('input[type="file"][accept*="image"]').first();
      await desktopGalleryInput.setInputFiles({
        name: 'stock-desktop.png',
        mimeType: 'image/png',
        buffer: SAMPLE_PNG_BUFFER,
      });

      const desktopCaption = desktopSession.page.locator('textarea.wa-image-caption-input').first();
      await expect(desktopCaption).toBeVisible({ timeout: 10_000 });
      await expect(desktopCaption).toHaveJSProperty('tagName', 'TEXTAREA');

      await desktopCaption.evaluate((el, text) => {
        const dt = new DataTransfer();
        dt.setData('text/plain', text);
        dt.setData('text/html', `<div class="copyable-text"><span>${text}</span></div>`);
        const pasteEvt = new ClipboardEvent('paste', {
          bubbles: true,
          cancelable: true,
          clipboardData: dt,
        });
        el.dispatchEvent(pasteEvt);
      }, multiLineMsg);

      await desktopCaption.press('Shift+Enter');
      await desktopCaption.type(`Desktop Footer ${runId}`);

      const desktopCaptionVal = await desktopCaption.inputValue();
      expect(desktopCaptionVal).toBe(`${multiLineMsg}\nDesktop Footer ${runId}`);

      await desktopSession.page.getByRole('button', { name: /Send photo/i }).click();
      await expect(desktopCaption).not.toBeVisible({ timeout: 5_000 });

      const desktopPhotoBubble = desktopSession.page
        .locator('.wa-message-bubble', { hasText: `Desktop Footer ${runId}` })
        .first();
      await expect(desktopPhotoBubble).toContainText(`Desktop Footer ${runId}`, { timeout: 15_000 });
      await expect(desktopPhotoBubble.locator('strong')).toContainText([
        `Physical / Received Stocks ${runId}`,
        'NEW GODOWN',
      ]);
      expect(await desktopPhotoBubble.locator('br').count()).toBeGreaterThanOrEqual(4);

      await desktopSession.studio.step('Reload Desktop and verify persisted multiline picture caption');
      await desktopSession.page.reload({ waitUntil: 'domcontentloaded' });
      await desktopSession.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();
      const reloadedBubble = desktopSession.page
        .locator('.wa-message-bubble', { hasText: `Desktop Footer ${runId}` })
        .first();
      await expect(reloadedBubble).toContainText(`Desktop Footer ${runId}`, { timeout: 15_000 });
      expect(await reloadedBubble.locator('br').count()).toBeGreaterThanOrEqual(4);

      await mobileSession.studio.step('Verify multiline picture caption on Mobile and test Mobile lightbox paste');
      await mobileSession.context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
      const mobileInstallDismiss = mobileSession.page
        .locator('div[role="dialog"] button[aria-label="Dismiss banner"], div[role="dialog"] button:has-text("Later")')
        .first();
      if (await mobileInstallDismiss.isVisible({ timeout: 500 }).catch(() => false)) {
        await mobileInstallDismiss.click();
      }
      const mobileRow = mobileSession.page.locator(`.chat-item-row[data-channel-id="${threadId}"]`).first();
      await expect(mobileRow).toContainText(groupName, { timeout: 15_000 });
      await mobileRow.click();

      const mobileReceivedBubble = mobileSession.page
        .locator('.wa-message-bubble', { hasText: `Desktop Footer ${runId}` })
        .first();
      await expect(mobileReceivedBubble).toContainText(`Desktop Footer ${runId}`, { timeout: 15_000 });
      expect(await mobileReceivedBubble.locator('br').count()).toBeGreaterThanOrEqual(4);

      const mobileGalleryInput = mobileSession.page.locator('input[type="file"][accept*="image"]').first();
      await mobileGalleryInput.setInputFiles({
        name: 'stock-mobile.png',
        mimeType: 'image/png',
        buffer: SAMPLE_PNG_BUFFER,
      });

      const mobileCaption = mobileSession.page.locator('textarea.wa-image-caption-input-mobile').first();
      await expect(mobileCaption).toBeVisible({ timeout: 10_000 });
      await mobileCaption.evaluate((el, text) => {
        const dt = new DataTransfer();
        dt.setData('text/plain', text);
        dt.setData('text/html', `<div class="copyable-text"><span>${text}</span></div>`);
        const pasteEvt = new ClipboardEvent('paste', {
          bubbles: true,
          cancelable: true,
          clipboardData: dt,
        });
        el.dispatchEvent(pasteEvt);
      }, `${multiLineMsg}\nMobile Footer ${runId}`);

      expect(await mobileCaption.inputValue()).toBe(`${multiLineMsg}\nMobile Footer ${runId}`);
      if (await mobileInstallDismiss.isVisible({ timeout: 300 }).catch(() => false)) {
        await mobileInstallDismiss.click();
      }
      await mobileSession.page.getByRole('button', { name: /Send photo/i }).click();
      await expect(mobileCaption).not.toBeVisible({ timeout: 5_000 });

      const mobileSentBubble = mobileSession.page
        .locator('.wa-message-bubble', { hasText: `Mobile Footer ${runId}` })
        .first();
      await expect(mobileSentBubble).toContainText(`Mobile Footer ${runId}`, { timeout: 15_000 });
      expect(await mobileSentBubble.locator('br').count()).toBeGreaterThanOrEqual(4);
    } finally {
      await desktopSession.close();
      await mobileSession.close();
    }
  });
});
