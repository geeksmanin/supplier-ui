import { test, expect } from '@playwright/test';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8089';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

let authToken = '';
let testThreadId = '';

const SAMPLE_IMAGE_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

test.describe('Issue #323: Samwad Desktop & Mobile Multiple / Add-on Pictures Option', () => {
  test.beforeAll(async () => {
    const loginRes = await fetch(`${BACKEND_BASE}/api/v1/tenant/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Code': 'platform',
      },
      body: JSON.stringify({
        tenant_code: 'platform',
        email: 'admin@geeksman.co.in',
        password: 'admin@123',
      }),
    });
    expect(loginRes.ok).toBe(true);
    const loginData = await loginRes.json();
    authToken = loginData?.data?.access_token || loginData?.data?.token || '';
    expect(authToken.length).toBeGreaterThan(20);

    // Ensure a real Samwad group/thread exists
    const threadsRes = await fetch(`${BACKEND_BASE}/api/v1/samwad/threads`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
        'X-Tenant-Code': 'platform',
      },
    });
    if (threadsRes.ok) {
      const threadsJson = await threadsRes.json();
      const threads = Array.isArray(threadsJson?.data) ? threadsJson.data : [];
      const groupOrChat = threads.find(
        (t: any) =>
          t.id &&
          !String(t.id).startsWith('agent-') &&
          (t.type === 'group' || t.type === 'direct' || t.type === 'order_chat')
      );
      if (groupOrChat) {
        testThreadId = groupOrChat.id;
      }
    }

    if (!testThreadId) {
      const createRes = await fetch(`${BACKEND_BASE}/api/v1/samwad/threads`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
          'X-Tenant-Code': 'platform',
        },
        body: JSON.stringify({
          title: 'Issue 323 Multi-Image Test Room',
          type: 'group',
          channel: 'internal',
        }),
      });
      expect(createRes.ok).toBe(true);
      const createdJson = await createRes.json();
      testThreadId = createdJson?.data?.id || '';
    }
    expect(testThreadId.length).toBeGreaterThan(0);
  });

  async function seedAuthContext(context: any) {
    await context.grantPermissions(['camera']).catch(() => { });
    await context.addInitScript(
      ({ tokenValue, backendBase }: { tokenValue: string; backendBase: string }) => {
        try {
          Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
        } catch (_) { }
        (window as any).wails = {};

        localStorage.setItem('backend_port', '8089');
        localStorage.setItem('portal_override_backend_url', 'true');
        localStorage.setItem('portal_backend_url', `${backendBase}/api/v1`);
        localStorage.setItem('tenant_code', 'platform');
        localStorage.setItem('workspace_code', 'platform');
        localStorage.setItem('current_tenant_code', 'platform');
        localStorage.setItem('portal_tenant_code', 'platform');
        localStorage.setItem('token', tokenValue);
        localStorage.setItem('access_token', tokenValue);
        localStorage.setItem('auth_token', tokenValue);
        localStorage.setItem('staff_token', tokenValue);
        localStorage.setItem('user_id', 'b0000000-0000-0000-0000-000000000001');
        localStorage.setItem('user_name', 'Platform Admin');
        localStorage.setItem('user_email', 'admin@geeksman.co.in');
        localStorage.setItem('has_dismissed_install_prompt', 'true');
      },
      { tokenValue: authToken, backendBase: BACKEND_BASE }
    );
  }

  test('Multi-image selection, thumbnail carousel strip, add-on picture (+), caption and send roundtrip', async ({
    page,
    context,
  }) => {
    await seedAuthContext(context);

    // Track backend media uploads and message POSTs
    const postedPayloads: any[] = [];
    let mediaUploadCount = 0;
    page.on('request', (req) => {
      if (req.url().includes('/media/upload') && req.method() === 'POST') {
        mediaUploadCount++;
      }
      if (req.url().includes(`/samwad/threads/${testThreadId}/messages`) && req.method() === 'POST') {
        try {
          postedPayloads.push(JSON.parse(req.postData() || '{}'));
        } catch (_) { }
      }
    });

    // Navigate to Samwad UI desktop channel view
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chat/${testThreadId}`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    const dismissBanner = page.locator('button:has-text("Later"), button:has-text("✕"), button[aria-label="Dismiss banner"]').first();
    if (await dismissBanner.isVisible().catch(() => false)) {
      await dismissBanner.click().catch(() => { });
    }

    // 1. Locate the gallery file input with multiple attribute
    const galleryInput = page.locator('input[type="file"][accept*="image"][multiple]').first();
    await expect(galleryInput).toBeAttached({ timeout: 10000 });

    // 2. Upload multiple images simultaneously (2 initial images)
    await galleryInput.setInputFiles([
      { name: 'photo1.png', mimeType: 'image/png', buffer: SAMPLE_IMAGE_BUFFER },
      { name: 'photo2.png', mimeType: 'image/png', buffer: SAMPLE_IMAGE_BUFFER },
    ]);

    // 3. Verify WhatsApp multi-image lightbox composer opens
    const captionInput = page.locator('.wa-image-caption-input, textarea[placeholder*="Add a caption"], input[placeholder*="Add a caption"]').first();
    await expect(captionInput).toBeVisible({ timeout: 10000 });

    // 4. Verify thumbnail strip renders 2 items plus the Add More (+) button
    const thumbs = page.locator('.wa-thumb-item, .wa-thumb-item-desktop');
    await expect(thumbs).toHaveCount(2);

    const addMoreBtn = page.getByRole('button', { name: /Add more pictures/i });
    await expect(addMoreBtn).toBeVisible();

    // 5. Add a 3rd image via the addMoreInput inside the lightbox
    const addMoreInput = page.locator('input[type="file"][accept*="image"][multiple]').last();
    await addMoreInput.setInputFiles([
      { name: 'photo3.png', mimeType: 'image/png', buffer: SAMPLE_IMAGE_BUFFER },
    ]);

    // 6. Verify thumbnail strip now has 3 images
    await expect(thumbs).toHaveCount(3);

    // 7. Type a caption for the active photo and assert value
    const uniqueCaption = `Multi-Pic Test ${Date.now()}`;
    await captionInput.fill(uniqueCaption);
    await expect(captionInput).toHaveValue(uniqueCaption);

    // 8. Click Send button
    const sendBtn = page.getByRole('button', { name: /Send photo/i });
    await sendBtn.click();

    // 9. Lightbox composer should close
    await expect(captionInput).not.toBeVisible({ timeout: 5000 });

    // 10. Verify backend received ONE single message payload containing photos array in metadata
    await expect.poll(() => postedPayloads.length, { timeout: 10000 }).toBe(1);
    expect(mediaUploadCount).toBeGreaterThanOrEqual(1);

    const singlePayload = postedPayloads[0];
    expect(singlePayload.metadata?.photos || singlePayload.metadata?.balance_photos).toBeDefined();
    const payloadPhotos = singlePayload.metadata?.photos || singlePayload.metadata?.balance_photos;
    expect(Array.isArray(payloadPhotos)).toBe(true);
    expect(payloadPhotos.length).toBe(3);

    // Verify message was posted to the chat stream with persisted caption and multi-photo grid card
    await page.waitForTimeout(2000);
    const postedMessage = page.locator(`text=${uniqueCaption}`).first();
    await expect(postedMessage).toBeVisible({ timeout: 10000 });
    await expect(postedMessage).toContainText(uniqueCaption);

    // Verify multi-photo grid layout badge renders
    const photoBadge = page.locator('text=Photos (3)').first();
    await expect(photoBadge).toBeVisible({ timeout: 5000 });
  });

  test('Reply to existing message with multiple photos preserves reply quote', async ({
    page,
    context,
  }) => {
    await seedAuthContext(context);

    const postedPayloads: any[] = [];
    page.on('request', (req) => {
      if (req.url().includes(`/samwad/threads/${testThreadId}/messages`) && req.method() === 'POST') {
        try {
          postedPayloads.push(JSON.parse(req.postData() || '{}'));
        } catch (_) { }
      }
    });

    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chat/${testThreadId}`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    const dismissBanner = page.locator('button:has-text("Later"), button:has-text("✕"), button[aria-label="Dismiss banner"]').first();
    if (await dismissBanner.isVisible().catch(() => false)) {
      await dismissBanner.click().catch(() => { });
    }

    // 1. Post a baseline message to reply to
    const initialText = `Base Message for Reply Test ${Date.now()}`;
    const textInput = page.locator('.wa-rich-input, input[placeholder="Type a message"], div[contenteditable="true"]').first();
    await expect(textInput).toBeVisible({ timeout: 10000 });
    await textInput.fill(initialText);
    await page.keyboard.press('Enter');

    // Wait for the message to be saved and visible
    const baseMsg = page.locator(`.wa-message-bubble-wrapper:has-text("${initialText}")`).first();
    await expect(baseMsg).toBeVisible({ timeout: 10000 });

    // 2. Open 3-dots context menu on the message bubble to click Reply
    await baseMsg.hover();

    const threeDotsBtn = baseMsg.locator('button.wa-three-dots-btn, button[aria-label="Message options"]').first();
    await expect(threeDotsBtn).toBeAttached({ timeout: 5000 });
    await threeDotsBtn.click({ force: true });

    const replyOption = page.locator('button:has-text("Reply")').last();
    await expect(replyOption).toBeVisible({ timeout: 5000 });
    await replyOption.click();

    // Verify reply banner bar appears above input box
    const replyBanner = page.locator('.wa-replying-bar, [data-replying-to="true"], button[aria-label="Cancel reply"]').first();
    await expect(replyBanner).toBeVisible({ timeout: 5000 });

    // 3. Upload 2 photos while replyingTo is active
    const galleryInput = page.locator('input[type="file"][accept*="image"][multiple]').first();
    await galleryInput.setInputFiles([
      { name: 'reply_pic1.png', mimeType: 'image/png', buffer: SAMPLE_IMAGE_BUFFER },
      { name: 'reply_pic2.png', mimeType: 'image/png', buffer: SAMPLE_IMAGE_BUFFER },
    ]);

    // 4. In lightbox composer, assert unified caption and send
    const captionInput = page.locator('.wa-image-caption-input, textarea[placeholder*="Add a caption"], input[placeholder*="Add a caption"]').first();
    await expect(captionInput).toBeVisible({ timeout: 10000 });

    const replyCaption = `Multi-Pic with Reply Quote ${Date.now()}`;
    await captionInput.fill(replyCaption);
    await expect(captionInput).toHaveValue(replyCaption);

    const sendBtn = page.getByRole('button', { name: /Send photo/i });
    await sendBtn.click();

    await expect(captionInput).not.toBeVisible({ timeout: 5000 });

    // 5. Verify single payload dispatched with reply_to_id and photos array
    await expect.poll(() => postedPayloads.length, { timeout: 10000 }).toBeGreaterThanOrEqual(2);
    const replyPayload = postedPayloads.find((p) => p.text === replyCaption || p.content === replyCaption);
    expect(replyPayload).toBeDefined();
    expect(replyPayload.reply_to_id).toBeDefined();
    expect(replyPayload.metadata?.photos?.length).toBe(2);

    // 6. Verify reply quote block is rendered within the multi-photo card
    await page.waitForTimeout(2000);
    const multiPhotoMsg = page.locator(`text=${replyCaption}`).first();
    await expect(multiPhotoMsg).toBeVisible({ timeout: 10000 });
    const replyQuoteBlock = page.locator(`.wa-message-bubble-wrapper:has-text("${replyCaption}") .wa-reply-quote`).first();
    await expect(replyQuoteBlock).toBeVisible({ timeout: 5000 });
    await expect(replyQuoteBlock).toContainText(initialText.slice(0, 15));
  });

  test('Camera open, photo capture and add-on multi-image in composer', async ({
    browser,
  }) => {
    const desktopContext = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    await seedAuthContext(desktopContext);
    const page = await desktopContext.newPage();

    const postedPayloads: any[] = [];
    let mediaUploadCount = 0;
    page.on('request', (req) => {
      if (req.url().includes('/media/upload') && req.method() === 'POST') {
        mediaUploadCount++;
      }
      if (req.url().includes(`/samwad/threads/${testThreadId}/messages`) && req.method() === 'POST') {
        try {
          postedPayloads.push(JSON.parse(req.postData() || '{}'));
        } catch (_) { }
      }
    });

    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chat/${testThreadId}`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    const dismissBanner = page.locator('button:has-text("Later"), button:has-text("✕"), button[aria-label="Dismiss banner"]').first();
    if (await dismissBanner.isVisible().catch(() => false)) {
      await dismissBanner.click().catch(() => { });
    }

    // 1. Open Attach -> Camera on Desktop
    const attachBtn = page.locator('button[aria-label="Attach"]').first();
    await expect(attachBtn).toBeVisible({ timeout: 5000 });
    await attachBtn.click();

    const cameraOption = page.locator('button:has-text("Camera"), div:has-text("Camera")').last();
    await expect(cameraOption).toBeVisible({ timeout: 5000 });
    await cameraOption.click();

    const closeCamBtn = page.locator('button[aria-label="Close Camera"]').first();
    await expect(closeCamBtn).toBeVisible({ timeout: 5000 });

    // 2. Select / capture image inside camera viewfinder
    const modalFileInput = page.locator('input[type="file"][accept="image/*"]').last();
    await modalFileInput.setInputFiles({
      name: 'camera_capture_1.png',
      mimeType: 'image/png',
      buffer: SAMPLE_IMAGE_BUFFER,
    });

    // 3. Lightbox opens with captured image
    const captionInput = page.locator('.wa-image-caption-input, textarea[placeholder*="Add a caption"], input[placeholder*="Add a caption"]').first();
    await expect(captionInput).toBeVisible({ timeout: 10000 });

    // 4. Click add-on picture (+) button and assert Camera / Gallery action sheet appears
    const addMoreBtn = page.getByRole('button', { name: /Add more pictures/i });
    await expect(addMoreBtn).toBeVisible();
    await addMoreBtn.click();

    const actionSheet = page.locator('[data-testid="add-photo-actionsheet"]');
    await expect(actionSheet).toBeVisible({ timeout: 5000 });

    const sheetCameraBtn = actionSheet.getByRole('button', { name: /Camera/i });
    const sheetGalleryBtn = actionSheet.getByRole('button', { name: /Gallery/i });
    await expect(sheetCameraBtn).toBeVisible();
    await expect(sheetGalleryBtn).toBeVisible();

    // Click Camera in the action sheet to capture second photo via camera
    await sheetCameraBtn.click();
    await expect(actionSheet).not.toBeVisible();

    // Verify camera viewfinder opens again
    const closeCamBtn2 = page.locator('button[aria-label="Close Camera"]').first();
    await expect(closeCamBtn2).toBeVisible({ timeout: 5000 });

    const modalFileInput2 = page.locator('input[type="file"][accept="image/*"]').last();
    await modalFileInput2.setInputFiles({
      name: 'camera_capture_2.png',
      mimeType: 'image/png',
      buffer: SAMPLE_IMAGE_BUFFER,
    });

    // 5. Verify thumbnail strip now displays 2 pictures
    const thumbs = page.locator('.wa-thumb-item, .wa-thumb-item-desktop');
    await expect(thumbs).toHaveCount(2);

    // 6. Send the multi-picture batch with caption
    const camCaption = `Camera + Addon Multi Proof ${Date.now()}`;
    await captionInput.fill(camCaption);
    await expect(captionInput).toHaveValue(camCaption);

    const sendBtn = page.getByRole('button', { name: /Send photo/i });
    await sendBtn.click();

    await expect(captionInput).not.toBeVisible({ timeout: 5000 });

    // Verify backend received real uploads and messages
    await expect.poll(() => postedPayloads.length, { timeout: 10000 }).toBeGreaterThan(0);
    expect(mediaUploadCount).toBeGreaterThan(0);

    // 7. Verify message renders in real stream with caption
    await page.waitForTimeout(2000);
    const postedMessage = page.locator(`text=${camCaption}`).first();
    await expect(postedMessage).toBeVisible({ timeout: 10000 });
    await expect(postedMessage).toContainText(camCaption);

    await desktopContext.close();
  });
});
