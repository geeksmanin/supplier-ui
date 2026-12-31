import { test, expect } from '@playwright/test';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8082';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

let authToken = '';
let userId = 'b0000000-0000-0000-0000-000000000001';
let userEmail = 'admin@geeksman.co.in';
let userName = 'Platform Admin';

test.describe('Multi-Device Same-Account Silent Sync E2E Reproduction Suite', () => {

  test.beforeAll(async () => {
    try {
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
      if (loginRes.ok) {
        const data = await loginRes.json();
        authToken = data?.data?.access_token || '';
        userId = data?.data?.user_id || userId;
        userName = data?.data?.name || userName;
        userEmail = data?.data?.email || userEmail;
        console.log(`[AUTH READY] Logged in as ${userName} (${userId})`);
      } else {
        console.warn('[AUTH ERROR] Could not log in via backend:', await loginRes.text());
      }
    } catch (err) {
      console.warn('[AUTH FAILED] Backend login error:', err);
    }
  });

  const createDeviceSession = async (browser: any, deviceLabel: string) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });

    await context.addInitScript(({ tokenValue, backendBase, uid, uemail, uname, label }) => {
      try {
        Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
      } catch (e) {}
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
      localStorage.setItem('user_id', uid);
      localStorage.setItem('user_name', uname);
      localStorage.setItem('user_email', uemail);

      // Instrument window to capture all SSE and CustomEvents for diagnostics
      (window as any).__deviceLabel = label;
      (window as any).__capturedEvents = [];
      (window as any).__consumerEvents = [];

      window.addEventListener('notification_received', (ev: any) => {
        const detail = ev.detail;
        console.log(`[${label} EVENT notification_received]:`, JSON.stringify(detail));
        (window as any).__capturedEvents.push({
          source: 'notification_received',
          type: detail?.type,
          metadata: detail?.metadata,
          detail,
          timestamp: Date.now(),
        });
      });
    }, {
      tokenValue: authToken,
      backendBase: BACKEND_BASE,
      uid: userId,
      uemail: userEmail,
      uname: userName,
      label: deviceLabel,
    });

    const page = await context.newPage();

    page.on('console', (msg: any) => {
      console.log(`[${deviceLabel} CONSOLE]:`, msg.text());
    });
    page.on('pageerror', (err: any) => {
      console.log(`[${deviceLabel} PAGE ERROR]:`, err.message);
    });

    return { context, page };
  };

  test('1. Multi-Device Silent Sync: Agent Stock Chat Input message from Device 1 rendered on Device 2', async ({ browser }) => {
    test.setTimeout(60000);

    console.log('--- Initializing Device 1 (Sender) and Device 2 (Receiver) ---');
    const device1 = await createDeviceSession(browser, 'DEV1-STOCK-MSG');
    const device2 = await createDeviceSession(browser, 'DEV2-STOCK-MSG');

    // 1. Open Agent Stock on Device 1
    console.log('[Device 1] Navigating to Agent Stock...');
    await device1.page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/agent-stock`);
    await device1.page.waitForLoadState('domcontentloaded');

    const pwa1 = device1.page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwa1.isVisible().catch(() => false)) {
      await pwa1.click().catch(() => {});
    }

    await expect(device1.page.locator('text=Agent Stock • Live Activity Stream').first()).toBeVisible({ timeout: 15000 });
    console.log('[Device 1] Agent Stock stream loaded.');

    // 2. Open Agent Stock on Device 2
    console.log('[Device 2] Navigating to Agent Stock...');
    await device2.page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/agent-stock`);
    await device2.page.waitForLoadState('domcontentloaded');

    const pwa2 = device2.page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwa2.isVisible().catch(() => false)) {
      await pwa2.click().catch(() => {});
    }

    await expect(device2.page.locator('text=Agent Stock • Live Activity Stream').first()).toBeVisible({ timeout: 15000 });
    console.log('[Device 2] Agent Stock stream loaded.');

    // Allow SSE subscription on Device 2 to settle
    await device2.page.waitForTimeout(2000);

    // 3. Device 1 sends a message in Agent Stock
    const syncTestMessage = `SyncTest-Ping-${Date.now()}`;
    console.log(`[Device 1] Sending message: "${syncTestMessage}"`);

    const input1 = device1.page.locator('.stock-chat-input').first();
    await expect(input1).toBeVisible({ timeout: 5000 });
    await input1.fill(syncTestMessage);
    await input1.press('Enter');

    // Verify Device 1 shows its own message
    await expect(device1.page.locator(`text=${syncTestMessage}`).first()).toBeVisible({ timeout: 10000 });
    console.log(`[Device 1] Confirmed own message is displayed.`);

    // 4. Assert Device 2 displays the message sent from Device 1
    console.log(`[Device 2] Waiting for silent_sync message "${syncTestMessage}" to render...`);

    const msgOnDevice2 = device2.page.locator(`text=${syncTestMessage}`).first();
    const isVisibleOnDevice2 = await msgOnDevice2.waitFor({ state: 'visible', timeout: 10000 }).then(() => true).catch(() => false);

    // Dump diagnostic events from Device 2
    const capturedOnDevice2 = await device2.page.evaluate(() => (window as any).__capturedEvents || []);
    console.log('[Device 2 Diagnostic] Captured Events count:', capturedOnDevice2.length);

    // Inspect SamwadThreadsStore in Device 2
    const idbMessages = await device2.page.evaluate(async () => {
      return new Promise((resolve) => {
        try {
          const req = indexedDB.open('SamwadThreadsStore', 3);
          req.onsuccess = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains('messages')) {
              resolve([]);
              return;
            }
            const tx = db.transaction('messages', 'readonly');
            const store = tx.objectStore('messages');
            const allReq = store.getAll();
            allReq.onsuccess = () => resolve(allReq.result);
            allReq.onerror = () => resolve([]);
          };
          req.onerror = () => resolve([]);
        } catch (e) {
          resolve([]);
        }
      });
    });
    console.log('[Device 2 Diagnostic] SamwadThreadsStore total stored messages:', (idbMessages as any[]).length);
    const matchingIdb = (idbMessages as any[]).filter((m: any) =>
      (m.content || '').includes(syncTestMessage) || (m.text || '').includes(syncTestMessage)
    );
    console.log('[Device 2 Diagnostic] SamwadThreadsStore matching messages:', JSON.stringify(matchingIdb, null, 2));

    expect(isVisibleOnDevice2, `Device 2 failed to display message "${syncTestMessage}" sent from Device 1`).toBe(true);

    await device1.context.close();
    await device2.context.close();
  });

  test('2. Multi-Device Silent Sync: Stock Inward voucher executed on Device 1 must appear on Device 2 (Same User ID)', async ({ browser }) => {
    test.setTimeout(60000);

    console.log('--- Initializing Device 1 (Sender) and Device 2 (Receiver) for Stock In ---');
    const device1 = await createDeviceSession(browser, 'DEV1-STOCK-IN');
    const device2 = await createDeviceSession(browser, 'DEV2-STOCK-IN');

    // 1. Open Agent Stock on Device 1
    await device1.page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/agent-stock`);
    await device1.page.waitForLoadState('domcontentloaded');
    const pwa1 = device1.page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwa1.isVisible().catch(() => false)) await pwa1.click().catch(() => {});
    await expect(device1.page.locator('text=Agent Stock • Live Activity Stream').first()).toBeVisible({ timeout: 15000 });

    // 2. Open Agent Stock on Device 2
    await device2.page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/agent-stock`);
    await device2.page.waitForLoadState('domcontentloaded');
    const pwa2 = device2.page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwa2.isVisible().catch(() => false)) await pwa2.click().catch(() => {});
    await expect(device2.page.locator('text=Agent Stock • Live Activity Stream').first()).toBeVisible({ timeout: 15000 });

    // Settle SSE
    await device2.page.waitForTimeout(2000);

    // 3. Device 1 records a Stock Inward operation
    console.log('[Device 1] Triggering Stock Inward modal...');
    const stockInBtn = device1.page.locator('.stock-action-bar .stock-in-btn, .stock-in-btn').first();
    await expect(stockInBtn).toBeVisible({ timeout: 8000 });
    await stockInBtn.click();

    // Select product via SearchableEntitySelect
    console.log('[Device 1] Selecting product in SearchableEntitySelect...');
    const selectTrigger = device1.page.locator('input[placeholder*="Search by SKU"]').first();
    await expect(selectTrigger).toBeVisible({ timeout: 5000 });
    await selectTrigger.click();
    await selectTrigger.fill('a'); // Trigger search
    await device1.page.waitForTimeout(600);

    const firstOption = device1.page.locator('[data-select-dropdown="true"] > div > div').first();
    await expect(firstOption).toBeVisible({ timeout: 5000 });
    await firstOption.click();

    // Wait for movement drawer / form
    const qtyInput = device1.page.locator('input[type="number"]').first();
    await expect(qtyInput).toBeVisible({ timeout: 8000 });

    const uniqueQty = Math.floor(100 + Math.random() * 899); // unique quantity to identify voucher
    console.log(`[Device 1] Entering quantity: ${uniqueQty}`);
    await qtyInput.fill(String(uniqueQty));

    const narrationInput = device1.page.locator('input[placeholder*="Narration"], textarea[placeholder*="Narration"], input[name="narration"]').first();
    const uniqueNarration = `MultiSync-Voucher-${Date.now()}`;
    await expect(narrationInput).toBeVisible({ timeout: 5000 });
    await narrationInput.fill(uniqueNarration);
    await expect(narrationInput).toHaveValue(uniqueNarration);

    const confirmBtn = device1.page.locator('button:has-text("Confirm Stock In"), button[type="submit"]:has-text("Confirm"), button:has-text("Record")').first();
    await expect(confirmBtn).toBeEnabled({ timeout: 5000 });
    await confirmBtn.click();

    // Verify Device 1 shows the voucher card
    console.log('[Device 1] Verifying voucher card rendered on Device 1...');
    await expect(device1.page.locator(`text=${uniqueQty}`).first()).toBeVisible({ timeout: 10000 });
    console.log('[Device 1] Confirmed voucher card rendered on Device 1.');

    // 4. Assert Device 2 displays the voucher card in the chat stream for the same stock inward
    console.log(`[Device 2] Waiting for voucher bubble with quantity "${uniqueQty}" on Device 2...`);
    const voucherBubbleOnDevice2 = device2.page.locator('.stock-voucher-card, .stock-chat-bubble').filter({ hasText: String(uniqueQty) }).first();
    const isVoucherVisibleOnDevice2 = await voucherBubbleOnDevice2.waitFor({ state: 'visible', timeout: 5000 }).then(() => true).catch(() => false);

    // Diagnostics on Device 2
    const capturedOnDevice2 = await device2.page.evaluate(() => (window as any).__capturedEvents || []);
    console.log('[Device 2 Stock In Diagnostic] Captured Events count:', capturedOnDevice2.length);
    console.log('[Device 2 Stock In Diagnostic] Captured Events:', JSON.stringify(capturedOnDevice2, null, 2));

    const dev2ChatBubbles = await device2.page.evaluate(() => {
      const bubbles = Array.from(document.querySelectorAll('.stock-chat-bubble'));
      return bubbles.map((b) => ({
        className: b.className,
        text: b.textContent?.trim(),
      }));
    });
    console.log('[Device 2 Stock In Diagnostic] Chat bubbles in DOM:', JSON.stringify(dev2ChatBubbles, null, 2));

    expect(isVoucherVisibleOnDevice2, `Device 2 failed to render stock movement voucher with qty ${uniqueQty} in chat stream sent from Device 1`).toBe(true);

    await device1.context.close();
    await device2.context.close();
  });

  test('3. Multi-Device Silent Sync: Direct Staff Chat Message from Device 1 must appear on Device 2 (Same User ID)', async ({ browser }) => {
    test.setTimeout(60000);

    console.log('--- Initializing Device 1 (Sender) and Device 2 (Receiver) for Direct Chat ---');
    const device1 = await createDeviceSession(browser, 'DEV1-DM');
    const device2 = await createDeviceSession(browser, 'DEV2-DM');

    // 1. Both devices go to Home
    await device1.page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/`);
    await device1.page.waitForLoadState('domcontentloaded');
    const pwa1 = device1.page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwa1.isVisible().catch(() => false)) await pwa1.click().catch(() => {});

    await device2.page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/`);
    await device2.page.waitForLoadState('domcontentloaded');
    const pwa2 = device2.page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwa2.isVisible().catch(() => false)) await pwa2.click().catch(() => {});

    // Open first conversation in list (not agent stock)
    const firstThread = device1.page.locator('.channel-item:not(:has-text("Agent Stock")), div[data-channel-id]:not(:has-text("Agent Stock"))').first();
    await expect(firstThread).toBeVisible({ timeout: 10000 });
    const threadText = await firstThread.innerText();
    const threadName = threadText.split('\n')[0].trim();
    console.log(`[Both Devices] Selecting thread: "${threadName}"`);

    await firstThread.click();

    // Select the same thread on Device 2
    const threadOnDev2 = device2.page.locator(`text=${threadName}`).first();
    await threadOnDev2.click();

    await device2.page.waitForTimeout(2000);

    // Device 1 sends message
    const chatMsg = `DMSync-Test-${Date.now()}`;
    console.log(`[Device 1] Sending message in thread "${threadName}": "${chatMsg}"`);

    const chatInput1 = device1.page.locator('.wa-rich-input-content, div[contenteditable="true"][role="textbox"], .wa-desktop-input-box textarea, input[placeholder*="Type a message"]').first();
    await expect(chatInput1).toBeVisible({ timeout: 5000 });
    await chatInput1.fill(chatMsg);
    await chatInput1.press('Enter');

    // If Enter didn't submit, click send button
    const sendBtn1 = device1.page.locator('button[aria-label="Send"], button:has-text("Send")').first();
    if (await sendBtn1.isVisible().catch(() => false)) {
      await sendBtn1.click().catch(() => {});
    }

    // Verify Device 1 shows message
    await expect(device1.page.locator(`text=${chatMsg}`).first()).toBeVisible({ timeout: 10000 });
    console.log('[Device 1] Confirmed message is displayed on Device 1.');

    // Assert Device 2 displays message
    console.log(`[Device 2] Waiting for message "${chatMsg}" to appear on Device 2...`);
    const msgOnDev2 = device2.page.locator(`text=${chatMsg}`).first();
    const isVisibleOnDev2 = await msgOnDev2.waitFor({ state: 'visible', timeout: 10000 }).then(() => true).catch(() => false);

    const capturedEvents = await device2.page.evaluate(() => (window as any).__capturedEvents || []);
    console.log('[Device 2 DM Diagnostic] Captured Events:', JSON.stringify(capturedEvents, null, 2));

    expect(isVisibleOnDev2, `Device 2 failed to display DM message "${chatMsg}" sent from Device 1`).toBe(true);

    await device1.context.close();
    await device2.context.close();
  });
});
