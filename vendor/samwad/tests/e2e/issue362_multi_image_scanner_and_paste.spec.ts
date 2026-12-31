import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { openSamwadActor } from './fixtures/samwad.fixture';

const SAMPLE_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAbUlEQVR4nO3PQQrAMAwEQeP/P905FAoNS4rL3I6Z8Q0z2+sBAAAAAAAAAAAAAN4M1zP39fV9/f/e/3f3/fV9/f/e/3f3/fV9/f/e/3f3/fV9/f/e/3f3/fV9/f/e/3f3/fV9/f/e/3f3/QAAAD4G+x8B5QAAAABJRU5ErkJggg==';

async function pasteImageIntoElement(
  locator: ReturnType<import('@playwright/test').Page['locator']>,
  base64: string,
  fileName: string
) {
  await locator.evaluate(
    (el, { b64, name }) => {
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const file = new File([bytes], name, { type: 'image/png' });
      const dt = new DataTransfer();
      dt.items.add(file);
      const evt = new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: dt,
      });
      el.dispatchEvent(evt);
    },
    { b64: base64, name: fileName }
  );
}

test.describe('Samwad Issue #362: Lightbox (+) Doc Scanner & Caption Box Image Paste', () => {
  test('Desktop: (+) shows Doc Scanner and pasting image in caption box adds separate image', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop lightbox flow');
    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const staffSession = await openSamwadActor(qa, 'staffA', 'desktop');

    try {
      await desktopSession.studio.step('Open Staff Directory and start a direct chat');
      const dirBtn = desktopSession.page.locator('button[title="Staff Directory"]').first();
      await dirBtn.waitFor({ state: 'visible', timeout: 15_000 });
      await desktopSession.studio.click(dirBtn, 200);

      const dirSearch = desktopSession.page.locator('input[placeholder*="Search by name" i]').first();
      await dirSearch.waitFor({ state: 'visible', timeout: 10_000 });
      await desktopSession.studio.fill(dirSearch, staffSession.actor.displayName, 150);

      const threadRespPromise = desktopSession.page.waitForResponse(
        (res) => res.url().includes('/samwad/threads') && res.request().method() === 'POST',
        { timeout: 15_000 }
      );

      const messageBtn = desktopSession.page.locator('button:has-text("Message")').first();
      await messageBtn.waitFor({ state: 'visible', timeout: 15_000 });
      await desktopSession.studio.click(messageBtn, 250);

      const threadResp = await threadRespPromise;
      const threadJson = await threadResp.json();
      const threadId = String(threadJson?.data?.id || threadJson?.id || '');
      expect(threadId.length).toBeGreaterThan(0);

      const attachBtn = desktopSession.page.locator('button[aria-label="Attach"]').first();
      if (!(await attachBtn.isVisible({ timeout: 3_000 }).catch(() => false))) {
        const origin = new URL(desktopSession.page.url()).origin;
        await desktopSession.page.goto(`${origin}/#/chat/${threadId}`);
      }

      await desktopSession.studio.step('Attach initial image to open multi-image lightbox');
      const galleryInput = desktopSession.page.locator('input[type="file"][accept*="image"][multiple]').first();
      await expect(galleryInput).toBeAttached({ timeout: 10_000 });
      await galleryInput.setInputFiles([
        { name: 'initial-1.png', mimeType: 'image/png', buffer: Buffer.from(SAMPLE_PNG_BASE64, 'base64') },
      ]);

      const captionInput = desktopSession.page.locator('.wa-image-caption-input').first();
      await expect(captionInput).toBeVisible({ timeout: 10_000 });

      const thumbs = desktopSession.page.locator('.wa-thumb-item-desktop');
      await expect(thumbs).toHaveCount(1);

      await desktopSession.studio.step('Click (+) and verify Camera, Doc Scanner, and Gallery options');
      const addMoreBtn = desktopSession.page.getByRole('button', { name: /Add more pictures/i });
      await desktopSession.studio.click(addMoreBtn, 200);

      const actionSheet = desktopSession.page.getByTestId('add-photo-actionsheet');
      await expect(actionSheet).toBeVisible({ timeout: 5_000 });
      await expect(actionSheet.getByRole('button', { name: /Camera/i })).toBeVisible();
      await expect(actionSheet.getByRole('button', { name: /Doc Scanner/i })).toBeVisible();
      await expect(actionSheet.getByRole('button', { name: /Gallery/i })).toBeVisible();

      await desktopSession.studio.step('Use Doc Scanner from (+) menu to add scanned image');
      await desktopSession.studio.click(actionSheet.getByRole('button', { name: /Doc Scanner/i }), 200);

      const scannerModal = desktopSession.page.getByTestId('doc-scanner-modal');
      await expect(scannerModal).toBeVisible({ timeout: 5_000 });

      const scannerGalleryInput = desktopSession.page.getByTestId('doc-scanner-gallery-input');
      await scannerGalleryInput.setInputFiles({
        name: 'scanned-doc-2.png',
        mimeType: 'image/png',
        buffer: Buffer.from(SAMPLE_PNG_BASE64, 'base64'),
      });

      const scannerSendBtn = desktopSession.page.getByTestId('doc-scanner-send-btn');
      await expect(scannerSendBtn).toBeEnabled({ timeout: 10_000 });
      await desktopSession.studio.click(scannerSendBtn, 200);
      await expect(scannerModal).toHaveCount(0, { timeout: 5_000 });
      await expect(thumbs).toHaveCount(2, { timeout: 5_000 });

      await desktopSession.studio.step('Type caption and paste two more images directly into caption box');
      const uniqueCaption = `Issue 362 Multi-Image ${Date.now()}`;
      await desktopSession.studio.fill(captionInput, uniqueCaption, 100);
      await expect(captionInput).toHaveValue(uniqueCaption);

      await pasteImageIntoElement(captionInput, SAMPLE_PNG_BASE64, 'pasted-3.png');
      await expect(thumbs).toHaveCount(3, { timeout: 5_000 });
      await expect(captionInput).toHaveValue(uniqueCaption);

      await pasteImageIntoElement(captionInput, SAMPLE_PNG_BASE64, 'pasted-4.png');
      await expect(thumbs).toHaveCount(4, { timeout: 5_000 });
      await expect(captionInput).toHaveValue(uniqueCaption);

      await desktopSession.studio.step('Send all 4 images and verify chat stream renders bundle');
      const sendBtn = desktopSession.page.getByRole('button', { name: /Send photo/i });
      await desktopSession.studio.click(sendBtn, 200);

      await expect(captionInput).not.toBeVisible({ timeout: 10_000 });
      await expect(desktopSession.page.locator(`text=${uniqueCaption}`).first()).toBeVisible({ timeout: 15_000 });
      await expect(desktopSession.page.locator('img[alt^="Photo "]')).toHaveCount(4, { timeout: 10_000 });
    } finally {
      await desktopSession.context.close().catch(() => {});
      await staffSession.context.close().catch(() => {});
    }
  });

  test('Mobile: (+) shows Doc Scanner and pasting image in caption box adds separate image', async ({
    qa,
  }, testInfo) => {
    test.skip(!testInfo.project.name.includes('mobile'), 'Mobile lightbox flow');
    const mobileSession = await openSamwadActor(qa, 'admin', 'mobile');
    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const staffSession = await openSamwadActor(qa, 'staffA', 'desktop');

    try {
      await desktopSession.studio.step('Create direct chat with Staff A via Staff Directory');
      const dirBtn = desktopSession.page.locator('button[title="Staff Directory"]').first();
      await dirBtn.waitFor({ state: 'visible', timeout: 15_000 });
      await desktopSession.studio.click(dirBtn, 200);

      const dirSearch = desktopSession.page.locator('input[placeholder*="Search by name" i]').first();
      await dirSearch.waitFor({ state: 'visible', timeout: 10_000 });
      await desktopSession.studio.fill(dirSearch, staffSession.actor.displayName, 150);

      const threadRespPromise = desktopSession.page.waitForResponse(
        (res) => res.url().includes('/samwad/threads') && res.request().method() === 'POST',
        { timeout: 15_000 }
      );

      const messageBtn = desktopSession.page.locator('button:has-text("Message")').first();
      await messageBtn.waitFor({ state: 'visible', timeout: 15_000 });
      await desktopSession.studio.click(messageBtn, 250);

      const threadResp = await threadRespPromise;
      const threadJson = await threadResp.json();
      const threadId = String(threadJson?.data?.id || threadJson?.id || '');
      expect(threadId.length).toBeGreaterThan(0);

      await mobileSession.studio.step('Open the direct chat on mobile');
      const mobileRow = mobileSession.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first();
      if (!(await mobileRow.isVisible({ timeout: 8_000 }).catch(() => false))) {
        const origin = new URL(mobileSession.page.url()).origin;
        await mobileSession.page.goto(`${origin}/#/chat/${threadId}`);
      } else {
        await mobileSession.studio.click(mobileRow, 250);
      }

      await mobileSession.studio.step('Attach initial image to open mobile multi-image lightbox');
      const galleryInput = mobileSession.page.locator('input[type="file"][accept*="image"][multiple]').first();
      await expect(galleryInput).toBeAttached({ timeout: 15_000 });
      await galleryInput.setInputFiles([
        { name: 'mobile-1.png', mimeType: 'image/png', buffer: Buffer.from(SAMPLE_PNG_BASE64, 'base64') },
      ]);

      const captionInput = mobileSession.page.locator('.wa-image-caption-input-mobile').first();
      await expect(captionInput).toBeVisible({ timeout: 10_000 });

      const thumbs = mobileSession.page.locator('.wa-thumb-item');
      await expect(thumbs).toHaveCount(1);

      await mobileSession.studio.step('Click (+) and verify Doc Scanner option is available');
      const addMoreBtn = mobileSession.page.getByRole('button', { name: /Add more pictures/i });
      await mobileSession.studio.click(addMoreBtn, 200);

      const actionSheet = mobileSession.page.getByTestId('add-photo-actionsheet');
      await expect(actionSheet).toBeVisible({ timeout: 5_000 });
      await expect(actionSheet.getByRole('button', { name: /Camera/i })).toBeVisible();
      await expect(actionSheet.getByRole('button', { name: /Doc Scanner/i })).toBeVisible();
      await expect(actionSheet.getByRole('button', { name: /Gallery/i })).toBeVisible();

      await mobileSession.studio.click(actionSheet.getByRole('button', { name: /Doc Scanner/i }), 200);
      const scannerModal = mobileSession.page.getByTestId('doc-scanner-modal');
      await expect(scannerModal).toBeVisible({ timeout: 5_000 });

      const scannerGalleryInput = mobileSession.page.getByTestId('doc-scanner-gallery-input');
      await scannerGalleryInput.setInputFiles({
        name: 'mobile-scan-2.png',
        mimeType: 'image/png',
        buffer: Buffer.from(SAMPLE_PNG_BASE64, 'base64'),
      });

      const scannerSendBtn = mobileSession.page.getByTestId('doc-scanner-send-btn');
      await expect(scannerSendBtn).toBeEnabled({ timeout: 10_000 });
      await mobileSession.studio.click(scannerSendBtn, 200);
      await expect(scannerModal).toHaveCount(0, { timeout: 5_000 });
      await expect(thumbs).toHaveCount(2, { timeout: 5_000 });

      await mobileSession.studio.step('Paste image into mobile caption box and send');
      const uniqueCaption = `Mobile Issue 362 ${Date.now()}`;
      await mobileSession.studio.fill(captionInput, uniqueCaption, 100);
      await pasteImageIntoElement(captionInput, SAMPLE_PNG_BASE64, 'mobile-pasted-3.png');
      await expect(thumbs).toHaveCount(3, { timeout: 5_000 });
      await expect(captionInput).toHaveValue(uniqueCaption);

      const sendBtn = mobileSession.page.getByRole('button', { name: /Send photo/i });
      await mobileSession.studio.click(sendBtn, 200);

      await expect(captionInput).not.toBeVisible({ timeout: 10_000 });
      await expect(mobileSession.page.locator(`text=${uniqueCaption}`).first()).toBeVisible({ timeout: 15_000 });
      await expect(mobileSession.page.locator('img[alt^="Photo "]')).toHaveCount(3, { timeout: 10_000 });
    } finally {
      await mobileSession.context.close().catch(() => {});
      await desktopSession.context.close().catch(() => {});
      await staffSession.context.close().catch(() => {});
    }
  });
});
