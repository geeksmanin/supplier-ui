import { test, expect } from '@playwright/test';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8082';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

let authToken = '';
let testThreadId = '';

// Valid 1x1 PNG buffer for real multipart upload verification
const SAMPLE_IMAGE_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

test.describe('Issue #105: Samwad Desktop & Mobile Camera Posting + Remarks/Caption Persistence', () => {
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

    // Ensure a real Samwad thread exists for posting & reload verification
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
          title: 'Issue 105 Camera QA Room',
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
    await context.grantPermissions(['camera']).catch(() => {});
    await context.addInitScript(
      ({ tokenValue, backendBase }: { tokenValue: string; backendBase: string }) => {
        try {
          Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
        } catch (_) {}
        (window as any).wails = {};

        localStorage.setItem('backend_port', '8082');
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
      },
      { tokenValue: authToken, backendBase: BACKEND_BASE }
    );
  }

  test('Item 1: Mobile & Desktop camera opens unified CameraCaptureModal and posts real uploaded media URL without blob leakage', async ({ browser }) => {
    // --- A. MOBILE FLOW (375x667) ---
    const mobileContext = await browser.newContext({
      viewport: { width: 375, height: 667 },
      isMobile: true,
      hasTouch: true,
    });
    await seedAuthContext(mobileContext);
    const mobilePage = await mobileContext.newPage();

    let mobileUploadCalled = false;
    let mobilePostedPayload: any = null;
    mobilePage.on('request', (req) => {
      if (req.url().includes('/media/upload') && req.method() === 'POST') {
        mobileUploadCalled = true;
      }
      if (req.url().includes(`/samwad/threads/${testThreadId}/messages`) && req.method() === 'POST') {
        try {
          mobilePostedPayload = JSON.parse(req.postData() || '{}');
        } catch (_) {}
      }
    });

    await mobilePage.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chat/${testThreadId}`);
    await mobilePage.waitForLoadState('domcontentloaded');
    await mobilePage.waitForTimeout(1200);

    const dismissMobileBanner = mobilePage.locator('button:has-text("Later"), button:has-text("✕"), button[aria-label="Dismiss banner"]').first();
    if (await dismissMobileBanner.isVisible().catch(() => false)) {
      await dismissMobileBanner.click().catch(() => {});
    }

    // 1. Click Camera icon in mobile chat toolbar and verify CameraCaptureModal opens
    const mobileCameraBtn = mobilePage.locator('button[aria-label="Camera"]').first();
    await expect(mobileCameraBtn).toBeVisible({ timeout: 10000 });
    await mobileCameraBtn.click();

    const closeMobileCamBtn = mobilePage.locator('button[aria-label="Close Camera"]').first();
    await expect(closeMobileCamBtn).toBeVisible({ timeout: 5000 });

    // 2. Pick a photo inside CameraCaptureModal (same onCapture pipeline as shutter capture)
    const modalFileInput = mobilePage.locator('input[type="file"][accept="image/*"]').last();
    await modalFileInput.setInputFiles({
      name: 'mobile_camera_capture.png',
      mimeType: 'image/png',
      buffer: SAMPLE_IMAGE_BUFFER,
    });
    await mobilePage.waitForTimeout(600);

    // 3. Lightbox opens directly with caption input (NO auto-opened nested editor!)
    const mobileCaptionInput = mobilePage.locator('input[placeholder="Add a caption..."]').first();
    await expect(mobileCaptionInput).toBeVisible({ timeout: 5000 });
    await expect(mobilePage.locator('button:has-text("Done")')).not.toBeVisible();

    const mobileCaption = `Mobile Camera Proof ${Date.now()}`;
    await mobileCaptionInput.click();
    await mobileCaptionInput.fill(mobileCaption);

    // Assert mobile caption input keeps dark background on focus (never white-on-white)
    const mobileCaptionStyles = await mobileCaptionInput.evaluate((el) => {
      const cs = window.getComputedStyle(el);
      return { bg: cs.backgroundColor, color: cs.color };
    });
    expect(mobileCaptionStyles.bg).not.toBe('rgb(255, 255, 255)');
    expect(mobileCaptionStyles.color).toBe('rgb(255, 255, 255)');
    await mobilePage.screenshot({ path: 'test-results/issue105-item1-mobile-caption.png' });

    const mobileSendBtn = mobilePage.locator('button[aria-label="Send photo"]').first();
    await mobileSendBtn.click();

    // Wait for real upload + message POST
    await expect.poll(() => mobileUploadCalled, { timeout: 10000 }).toBe(true);
    await expect.poll(() => mobilePostedPayload !== null, { timeout: 10000 }).toBe(true);

    // CRITICAL ASSERTIONS FOR ITEM 1:
    expect(mobilePostedPayload.type).toBe('media');
    expect(mobilePostedPayload.media_url).toBeTruthy();
    expect(String(mobilePostedPayload.media_url).startsWith('blob:')).toBe(false);
    expect(mobilePostedPayload.text).toBe(mobileCaption);

    // Verify reload persistence on real backend
    await mobilePage.reload();
    await mobilePage.waitForLoadState('domcontentloaded');
    await expect(mobilePage.locator(`text=${mobileCaption}`).first()).toBeVisible({ timeout: 10000 });
    await mobileContext.close();

    // --- B. DESKTOP FLOW (1280x800) ---
    const desktopContext = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    await seedAuthContext(desktopContext);
    const desktopPage = await desktopContext.newPage();

    let desktopUploadCalled = false;
    let desktopPostedPayload: any = null;
    desktopPage.on('request', (req) => {
      if (req.url().includes('/media/upload') && req.method() === 'POST') {
        desktopUploadCalled = true;
      }
      if (req.url().includes(`/samwad/threads/${testThreadId}/messages`) && req.method() === 'POST') {
        try {
          desktopPostedPayload = JSON.parse(req.postData() || '{}');
        } catch (_) {}
      }
    });

    await desktopPage.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/`);
    await desktopPage.waitForLoadState('domcontentloaded');
    await desktopPage.waitForTimeout(1200);

    const dismissDesktopBanner = desktopPage.locator('button:has-text("Later"), button:has-text("✕"), button[aria-label="Dismiss banner"]').first();
    if (await dismissDesktopBanner.isVisible().catch(() => false)) {
      await dismissDesktopBanner.click().catch(() => {});
    }

    // Select our real Samwad thread on the All tab (wait for async thread fetch to settle)
    const targetRow = desktopPage.locator(`[data-channel-id="${testThreadId}"]`).first();
    await desktopPage.waitForSelector(`[data-channel-id="${testThreadId}"], .channel-row-item:not([data-channel-id^="agent-"])`, { timeout: 10000 }).catch(() => {});
    const rowToOpen = (await targetRow.count()) > 0
      ? targetRow
      : desktopPage.locator('.channel-row-item:not([data-channel-id^="agent-"])').first();
    await expect(rowToOpen).toBeVisible({ timeout: 10000 });
    await rowToOpen.click();
    await desktopPage.waitForTimeout(600);

    // Open Attach -> Camera on Desktop
    const attachBtn = desktopPage.locator('button[aria-label="Attach"]').first();
    await expect(attachBtn).toBeVisible({ timeout: 5000 });
    await attachBtn.click();

    const cameraOption = desktopPage.locator('button:has-text("Camera"), div:has-text("Camera")').last();
    await expect(cameraOption).toBeVisible({ timeout: 5000 });
    await cameraOption.click();

    const closeDesktopCamBtn = desktopPage.locator('button[aria-label="Close Camera"]').first();
    await expect(closeDesktopCamBtn).toBeVisible({ timeout: 5000 });

    const desktopModalFileInput = desktopPage.locator('input[type="file"][accept="image/*"]').last();
    await desktopModalFileInput.setInputFiles({
      name: 'desktop_camera_capture.png',
      mimeType: 'image/png',
      buffer: SAMPLE_IMAGE_BUFFER,
    });
    await desktopPage.waitForTimeout(600);

    // Must land cleanly in Lightbox (NOT double-opening ImageEditor!)
    const desktopCaptionInput = desktopPage.locator('input[placeholder="Add a caption..."]').first();
    await expect(desktopCaptionInput).toBeVisible({ timeout: 5000 });
    await expect(desktopPage.locator('button:has-text("Done")')).not.toBeVisible();

    const desktopCaption = `Desktop Camera Proof ${Date.now()}`;
    await desktopCaptionInput.fill(desktopCaption);
    await desktopPage.locator('button[aria-label="Send photo"]').first().click();

    await expect.poll(() => desktopUploadCalled, { timeout: 10000 }).toBe(true);
    await expect.poll(() => desktopPostedPayload !== null, { timeout: 10000 }).toBe(true);

    expect(desktopPostedPayload.type).toBe('media');
    expect(desktopPostedPayload.media_url).toBeTruthy();
    expect(String(desktopPostedPayload.media_url).startsWith('blob:')).toBe(false);
    expect(desktopPostedPayload.text).toBe(desktopCaption);
    await desktopContext.close();
  });

  test('Item 2: Camera photo remarks/caption persists in bubble, reload, thread preview, and supports crop-then-edit on desktop', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    await seedAuthContext(context);
    const page = await context.newPage();

    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1200);

    const dismissBanner = page.locator('button:has-text("Later"), button:has-text("✕"), button[aria-label="Dismiss banner"]').first();
    if (await dismissBanner.isVisible().catch(() => false)) {
      await dismissBanner.click().catch(() => {});
    }

    const targetRow = page.locator(`[data-channel-id="${testThreadId}"]`).first();
    await page.waitForSelector(`[data-channel-id="${testThreadId}"], .channel-row-item:not([data-channel-id^="agent-"])`, { timeout: 10000 }).catch(() => {});
    const rowToClick = (await targetRow.count()) > 0
      ? targetRow
      : page.locator('.channel-row-item:not([data-channel-id^="agent-"])').first();
    await expect(rowToClick).toBeVisible({ timeout: 10000 });
    const selectedId = (await rowToClick.getAttribute('data-channel-id')) || testThreadId;
    await rowToClick.click();
    await page.waitForTimeout(600);

    // Select an image into lightbox
    const fileInput = page.locator('input[type="file"][accept*="image"]').first();
    await expect(fileInput).toBeAttached({ timeout: 5000 });
    await fileInput.setInputFiles({
      name: 'remarks_test.png',
      mimeType: 'image/png',
      buffer: SAMPLE_IMAGE_BUFFER,
    });
    await page.waitForTimeout(600);

    // 1. Verify caption input is immediately visible without auto-opened editor
    const captionInput = page.locator('input[placeholder="Add a caption..."]').first();
    await expect(captionInput).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button:has-text("Done")')).not.toBeVisible();

    // 2. Open Crop tool manually, verify Apply Crop commits crop and transitions to Pencil for chaining effects
    await page.locator('button[aria-label="Crop and Rotate"]').first().click();
    const applyCropBtn = page.locator('button[title="Apply Crop & Continue Editing"]').first();
    await expect(applyCropBtn).toBeVisible({ timeout: 5000 });
    await applyCropBtn.click();
    await page.waitForTimeout(300);

    // Finish editor and return to lightbox
    const doneBtn = page.locator('button:has-text("Done")').first();
    await expect(doneBtn).toBeVisible({ timeout: 5000 });
    await doneBtn.click();
    await page.waitForTimeout(500);

    // 3. Type remarks/caption and send
    const uniqueRemark = `Verified Batch Remark ${Date.now()}`;
    await expect(captionInput).toBeVisible({ timeout: 5000 });
    await captionInput.fill(uniqueRemark);
    await page.locator('button[aria-label="Send photo"]').first().click();

    // 4. Assert remark renders live in the chat bubble AND in the left sidebar preview (NOT bare "📷 Photo"!)
    await expect(page.locator(`text=${uniqueRemark}`).first()).toBeVisible({ timeout: 10000 });

    // 5. Verify backend thread list snippet preserves the caption
    await page.waitForTimeout(800);
    const threadsRes = await fetch(`${BACKEND_BASE}/api/v1/samwad/threads`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
        'X-Tenant-Code': 'platform',
      },
    });
    expect(threadsRes.ok).toBe(true);
    const threadsJson = await threadsRes.json();
    const updatedThread = (threadsJson?.data || []).find((t: any) => t.id === selectedId);
    if (updatedThread?.last_message) {
      expect(String(updatedThread.last_message)).toContain(uniqueRemark);
    }

    // 6. Hard reload and verify caption + image persist
    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1200);
    const reloadedRow = page.locator(`[data-channel-id="${selectedId}"]`).first();
    await expect(reloadedRow).toBeVisible({ timeout: 10000 });
    await expect(reloadedRow).toContainText(uniqueRemark);
    await reloadedRow.click();
    await expect(page.locator(`text=${uniqueRemark}`).first()).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: 'test-results/issue105-item2-remarks-persisted.png' });

    await context.close();
  });

  test('Item 3: Image Editor supports double-tap inline text placement anywhere and moving individual text, shapes, and drawings', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    await seedAuthContext(context);
    const page = await context.newPage();

    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1200);

    const dismissBanner = page.locator('button:has-text("Later"), button:has-text("✕"), button[aria-label="Dismiss banner"]').first();
    if (await dismissBanner.isVisible().catch(() => false)) {
      await dismissBanner.click().catch(() => {});
    }

    const targetRow = page.locator(`[data-channel-id="${testThreadId}"]`).first();
    await page.waitForSelector(`[data-channel-id="${testThreadId}"], .channel-row-item:not([data-channel-id^="agent-"])`, { timeout: 10000 }).catch(() => {});
    const rowToClick = (await targetRow.count()) > 0
      ? targetRow
      : page.locator('.channel-row-item:not([data-channel-id^="agent-"])').first();
    await expect(rowToClick).toBeVisible({ timeout: 10000 });
    await rowToClick.click();
    await page.waitForTimeout(600);

    // Open an image in Lightbox and launch Image Editor
    const fileInput = page.locator('input[type="file"][accept*="image"]').first();
    await fileInput.setInputFiles({
      name: 'editor_move_test.png',
      mimeType: 'image/png',
      buffer: SAMPLE_IMAGE_BUFFER,
    });
    await page.waitForTimeout(600);

    await page.locator('button[aria-label="Crop and Rotate"]').first().click();
    await page.waitForTimeout(400);

    // 1. Verify Move tool exists in editor toolbar
    const moveToolBtn = page.locator('button[aria-label="Move elements"], button:has-text("Move")').first();
    await expect(moveToolBtn).toBeVisible({ timeout: 5000 });

    // 2. Switch to Text tool and double-tap on canvas at specific coordinates to type inline
    const textToolBtn = page.locator('button:has-text("Text")').first();
    await textToolBtn.click();
    await page.waitForTimeout(200);

    const canvasSurface = page.locator('[data-editor-canvas="true"]').first();
    await expect(canvasSurface).toBeVisible({ timeout: 5000 });
    const box = await canvasSurface.boundingBox();
    expect(box).toBeTruthy();

    const tapX = box!.x + box!.width * 0.25;
    const tapY = box!.y + box!.height * 0.3;
    await page.mouse.dblclick(tapX, tapY);

    // Inline text input must appear directly on the canvas (NO blocking modal!)
    const inlineInput = page.locator('input[data-inline-editor-text="true"]').first();
    await expect(inlineInput).toBeVisible({ timeout: 5000 });
    await inlineInput.fill('QC SEALED');
    await inlineInput.press('Enter');
    await page.waitForTimeout(200);

    const textEl = page.locator('[data-editor-element-kind="text"]:has-text("QC SEALED")').first();
    await expect(textEl).toBeVisible({ timeout: 5000 });
    const textBoxBefore = await textEl.boundingBox();
    expect(textBoxBefore).toBeTruthy();

    // 3. Drag the text element to a new position
    await page.mouse.move(textBoxBefore!.x + textBoxBefore!.width / 2, textBoxBefore!.y + textBoxBefore!.height / 2);
    await page.mouse.down();
    await page.mouse.move(textBoxBefore!.x + textBoxBefore!.width / 2 + 90, textBoxBefore!.y + textBoxBefore!.height / 2 + 70, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(200);

    const textBoxAfter = await textEl.boundingBox();
    expect(textBoxAfter).toBeTruthy();
    expect(Math.abs(textBoxAfter!.x - textBoxBefore!.x)).toBeGreaterThan(40);
    expect(Math.abs(textBoxAfter!.y - textBoxBefore!.y)).toBeGreaterThan(30);

    // 4. Draw a Box shape, switch to Move mode, and drag the shape individually
    await page.locator('button:has-text("Box")').first().click();
    await page.waitForTimeout(150);
    const sx = box!.x + box!.width * 0.4;
    const sy = box!.y + box!.height * 0.4;
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    await page.mouse.move(sx + 80, sy + 60, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(200);

    const shapeEl = page.locator('[data-editor-element-kind="shape"]').first();
    await expect(shapeEl).toBeVisible({ timeout: 5000 });
    const shapeXBefore = Number(await shapeEl.getAttribute('data-bounds-x'));
    const shapeYBefore = Number(await shapeEl.getAttribute('data-bounds-y'));

    await moveToolBtn.click();
    await page.waitForTimeout(150);
    await page.mouse.move(sx + 40, sy + 30);
    await page.mouse.down();
    await page.mouse.move(sx + 110, sy + 90, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(200);

    const shapeXAfter = Number(await shapeEl.getAttribute('data-bounds-x'));
    const shapeYAfter = Number(await shapeEl.getAttribute('data-bounds-y'));
    expect(Math.abs(shapeXAfter - shapeXBefore)).toBeGreaterThan(0.05);
    expect(Math.abs(shapeYAfter - shapeYBefore)).toBeGreaterThan(0.05);

    // 5. Draw a Pencil stroke, switch to Move mode, and drag the stroke individually
    await page.locator('button:has-text("Pencil")').first().click();
    await page.waitForTimeout(150);
    const pxStart = box!.x + box!.width * 0.65;
    const pyStart = box!.y + box!.height * 0.25;
    await page.mouse.move(pxStart, pyStart);
    await page.mouse.down();
    await page.mouse.move(pxStart + 60, pyStart + 40, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(200);

    const strokeEl = page.locator('[data-editor-element-kind="stroke"]').first();
    await expect(strokeEl).toBeVisible({ timeout: 5000 });
    const strokeXBefore = Number(await strokeEl.getAttribute('data-bounds-x'));

    await moveToolBtn.click();
    await page.waitForTimeout(150);
    await page.mouse.move(pxStart + 30, pyStart + 20);
    await page.mouse.down();
    await page.mouse.move(pxStart - 50, pyStart + 80, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(200);

    const strokeXAfter = Number(await strokeEl.getAttribute('data-bounds-x'));
    expect(Math.abs(strokeXAfter - strokeXBefore)).toBeGreaterThan(0.05);
    await page.screenshot({ path: 'test-results/issue105-item3-editor-elements-moved.png' });

    await context.close();
  });
});
