import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { openSamwadActor } from './fixtures/samwad.fixture';

const TINY_INVOICE_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAbUlEQVR4nO3PQQrAMAwEQeP/P905FAoNS4rL3I6Z8Q0z2+sBAAAAAAAAAAAAAN4M1zP39fV9/f/e/3f3/fV9/f/e/3f3/fV9/f/e/3f3/fV9/f/e/3f3/fV9/f/e/3f3/fV9/f/e/3f3/QAAAD4G+x8B5QAAAABJRU5ErkJggg==';

test.describe('Samwad Issue #375: Hybrid Document Scanner (Color Scan & Upload)', () => {
  test('Attachment menu Scan Doc opens scanner, processes color invoice scan, and attaches to chat', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop chat attachment menu scan flow');
    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const staffSession = await openSamwadActor(qa, 'staffA', 'desktop');

    try {
      await desktopSession.studio.step('Open Staff Directory and start a general direct chat');
      const dirBtn = desktopSession.page.locator('button[title="Staff Directory"]').first();
      await dirBtn.waitFor({ state: 'visible', timeout: 15_000 });
      await desktopSession.studio.click(dirBtn, 250);

      const dirSearch = desktopSession.page.locator('input[placeholder*="Search by name" i]').first();
      await dirSearch.waitFor({ state: 'visible', timeout: 10_000 });
      await desktopSession.studio.fill(dirSearch, staffSession.actor.displayName, 150);

      const threadRespPromise = desktopSession.page.waitForResponse(
        (res) => res.url().includes('/samwad/threads') && res.request().method() === 'POST',
        { timeout: 15_000 }
      );

      const messageBtn = desktopSession.page.locator('button:has-text("Message")').first();
      await messageBtn.waitFor({ state: 'visible', timeout: 15_000 });
      await desktopSession.studio.click(messageBtn, 300);

      const threadResp = await threadRespPromise;
      const threadJson = await threadResp.json();
      const threadId = String(threadJson?.data?.id || threadJson?.id || '');
      expect(threadId.length).toBeGreaterThan(0);

      // Ensure the newly created thread is opened in the chat detail pane
      const attachBtn = desktopSession.page.locator('button[aria-label="Attach"]').first();
      if (!(await attachBtn.isVisible({ timeout: 3_000 }).catch(() => false))) {
        const origin = new URL(desktopSession.page.url()).origin;
        await desktopSession.page.goto(`${origin}/#/chat/${threadId}`);
      }

      await desktopSession.studio.step('Open attachment menu and select Scan Doc');
      await attachBtn.waitFor({ state: 'visible', timeout: 15_000 });
      await desktopSession.studio.click(attachBtn, 200);

      const scanDocBtn = desktopSession.page.locator('button:has-text("Scan Doc")').first();
      await expect(scanDocBtn).toBeVisible({ timeout: 5_000 });
      await desktopSession.studio.click(scanDocBtn, 200);

      await desktopSession.studio.step('Verify Document Scanner modal opens and import invoice image');
      const scannerModal = desktopSession.page.locator('[data-testid="doc-scanner-modal"]');
      await expect(scannerModal).toBeVisible({ timeout: 5_000 });

      const galleryInput = desktopSession.page.locator('[data-testid="doc-scanner-gallery-input"]');
      await galleryInput.setInputFiles({
        name: 'ajit-pharma-invoice.png',
        mimeType: 'image/png',
        buffer: Buffer.from(TINY_INVOICE_PNG_BASE64, 'base64'),
      });

      const previewImg = desktopSession.page.locator('[data-testid="doc-scanner-preview"]');
      await expect(previewImg).toBeVisible({ timeout: 10_000 });

      await desktopSession.studio.step('Verify Color Scan is default and filter toggles work');
      const colorBtn = desktopSession.page.locator('[data-testid="doc-scanner-filter-color"]');
      const bwBtn = desktopSession.page.locator('[data-testid="doc-scanner-filter-bw"]');
      await expect(colorBtn).toHaveAttribute('data-active', 'true');
      await desktopSession.studio.click(bwBtn, 150);
      await expect(bwBtn).toHaveAttribute('data-active', 'true');
      await desktopSession.studio.click(colorBtn, 150);
      await expect(colorBtn).toHaveAttribute('data-active', 'true');

      await desktopSession.studio.step('Send scanned invoice into chat composer');
      const sendBtn = desktopSession.page.locator('[data-testid="doc-scanner-send-btn"]');
      await expect(sendBtn).toBeEnabled();
      await desktopSession.studio.click(sendBtn, 200);

      await expect(scannerModal).toHaveCount(0, { timeout: 5_000 });

      const composerOrLightboxImg = desktopSession.page.locator('img[src^="blob:"], img[src^="data:image/"]').first();
      await expect(composerOrLightboxImg).toBeVisible({ timeout: 10_000 });
    } finally {
      await desktopSession.context.close().catch(() => {});
      await staffSession.context.close().catch(() => {});
    }
  });
});
