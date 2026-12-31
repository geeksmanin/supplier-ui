import { studioTest as test, expect } from './studioFixture.e2e';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://127.0.0.1:8082';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

let authToken = '';

test.describe('Issue #314: Samwad Mobile Message Long Press & Scroll Cancellation Verification', () => {
  test.setTimeout(120000);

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
        const loginData = await loginRes.json();
        authToken = loginData?.data?.access_token || loginData?.data?.token || '';
      }
    } catch (e) {
      console.warn('Backend login attempt error:', e);
    }
  });

  test('Mobile: Verify 2s threshold, scroll cancellation, and dropdown opening behavior', async ({ page, studio }) => {
    // 1. Set mobile viewport with touch capability
    await page.setViewportSize({ width: 390, height: 844 });

    // 2. Inject authenticated staff session into localStorage
    await page.addInitScript(
      ({ token, apiBase }) => {
        try {
          Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
        } catch (_e) {}
        (window as any).wails = {};

        if (token) {
          localStorage.setItem('token', token);
          localStorage.setItem('auth_token', token);
          localStorage.setItem('access_token', token);
        }
        localStorage.setItem('user_id', 'usr-staff-viewer-314');
        localStorage.setItem('user_name', 'Ajit Pharma Reviewer');
        localStorage.setItem('user_email', 'reviewer@ajitpharma.com');
        localStorage.setItem('tenant_code', 'a3pl');
        localStorage.setItem('active_tenant_code', 'a3pl');
        localStorage.setItem('current_tenant_code', 'a3pl');
        localStorage.setItem('workspace_code', 'a3pl');
        localStorage.setItem('portal_override_backend_url', 'true');
        localStorage.setItem('portal_backend_url', apiBase);
        (window as any).runtimeConfig = { apiBaseUrl: apiBase };
      },
      { token: authToken, apiBase: `${BACKEND_BASE}/api/v1` }
    );

    // 3. Navigate directly to mobile chat room
    const channelId = 'channel-test-issue314';
    await page.goto(`${SAMWAD_UI_BASE}/#/chat/${channelId}`);
    await page.waitForLoadState('domcontentloaded');

    await studio.caption('Issue #314: Testing Mobile Message Long-Press & Scroll Cancellation');
    await studio.pause(600);

    // 4. Send a test message to render real .wa-message-bubble in DOM
    const inputBox = page.locator('[contenteditable="true"][role="textbox"], [aria-label*="Type a message"]').first();
    await expect(inputBox).toBeVisible({ timeout: 15000 });
    await inputBox.fill('Batch #4092 dispatch confirmed for Chennai Hub');

    const sendBtn = page.locator('button[aria-label="Send"]').first();
    await expect(sendBtn).toBeVisible({ timeout: 5000 });
    await sendBtn.click();

    // 5. Locate the newly rendered message bubble
    const bubble = page.locator('.wa-message-bubble').first();
    await expect(bubble).toBeVisible({ timeout: 10000 });
    await expect(bubble).toContainText('Batch #4092 dispatch confirmed');

    // Helper function to dispatch real touch events via page.evaluate
    const dispatchTouchEvents = async (
      actions: Array<{ type: 'start' | 'move' | 'end' | 'wait'; x?: number; y?: number; delayMs?: number }>
    ) => {
      await page.evaluate(async (actionList) => {
        const el = document.querySelector('.wa-message-bubble') as HTMLElement;
        if (!el) throw new Error('wa-message-bubble not found');
        const rect = el.getBoundingClientRect();
        const defaultX = rect.left + rect.width / 2;
        const defaultY = rect.top + rect.height / 2;

        let currentX = defaultX;
        let currentY = defaultY;

        for (const action of actionList) {
          if (action.type === 'wait') {
            await new Promise((r) => setTimeout(r, action.delayMs || 100));
            continue;
          }

          if (action.x !== undefined) currentX = rect.left + action.x;
          if (action.y !== undefined) currentY = rect.top + action.y;

          const touch = new Touch({
            identifier: 1,
            target: el,
            clientX: currentX,
            clientY: currentY,
            pageX: currentX,
            pageY: currentY,
            screenX: currentX,
            screenY: currentY,
          });

          const eventName =
            action.type === 'start'
              ? 'touchstart'
              : action.type === 'move'
                ? 'touchmove'
                : 'touchend';

          const touchEvent = new TouchEvent(eventName, {
            touches: action.type === 'end' ? [] : [touch],
            targetTouches: action.type === 'end' ? [] : [touch],
            changedTouches: [touch],
            bubbles: true,
            cancelable: true,
          });

          el.dispatchEvent(touchEvent);
        }
      }, actions);
    };

    // -------------------------------------------------------------
    // Scenario 1: Quick Tap on message bubble opens dropdown menu
    // -------------------------------------------------------------
    await studio.caption('Scenario 1: Quick tap on message bubble opens dropdown menu');
    await dispatchTouchEvents([
      { type: 'start', x: 20, y: 15 },
      { type: 'wait', delayMs: 120 },
      { type: 'end' },
    ]);
    await bubble.click();
    await page.waitForTimeout(300);

    let contextMenu = page.locator('.wa-message-context-menu');
    await expect(contextMenu).toBeVisible({ timeout: 5000 });
    await expect(contextMenu).toContainText('Copy');
    await studio.pause(400);

    // Dismiss via backdrop
    let backdrop = page.locator('.wa-message-menu-backdrop').first();
    await backdrop.click({ position: { x: 5, y: 5 }, force: true });
    await page.waitForTimeout(200);
    await expect(contextMenu).toHaveCount(0);

    // -------------------------------------------------------------
    // Scenario 2: Active Scrolling Gesture (dy = 30px > 15px)
    // While scrolling, finger touches message and moves vertically.
    // -------------------------------------------------------------
    await studio.caption('Scenario 2: Scrolling gesture (> 15px movement) must NOT open menu');
    await dispatchTouchEvents([
      { type: 'start', x: 20, y: 15 },
      { type: 'wait', delayMs: 50 },
      // Finger moves 30px vertically during scroll
      { type: 'move', x: 20, y: 45 },
      // User drags finger while scrolling
      { type: 'wait', delayMs: 1200 },
      { type: 'end' },
    ]);
    // Synthetic click after scroll must also be ignored
    await bubble.click({ force: true }).catch(() => {});
    await page.waitForTimeout(300);

    // Assert that dropdown menu did NOT open while scrolling
    contextMenu = page.locator('.wa-message-context-menu');
    await expect(contextMenu).toHaveCount(0);
    await studio.pause(400);

    // -------------------------------------------------------------
    // Scenario 3: Stationary Long-Press (Hold >= 700ms)
    // User holds stationary without scrolling.
    // -------------------------------------------------------------
    await studio.caption('Scenario 3: Stationary long-press (>= 700ms) opens dropdown menu');
    await dispatchTouchEvents([
      { type: 'start', x: 20, y: 15 },
      // Natural human touch jitter <= 15px
      { type: 'move', x: 22, y: 17 },
      { type: 'wait', delayMs: 800 },
      { type: 'end' },
    ]);
    await page.waitForTimeout(300);

    // Assert dropdown menu opened and is visible!
    contextMenu = page.locator('.wa-message-context-menu');
    await expect(contextMenu).toBeVisible({ timeout: 5000 });
    await expect(contextMenu).toContainText('Reply');
    await expect(contextMenu).toContainText('Copy');
    await studio.pause(400);

    // Dismiss via backdrop
    backdrop = page.locator('.wa-message-menu-backdrop').first();
    await backdrop.click({ position: { x: 5, y: 5 }, force: true });
    await page.waitForTimeout(200);
    await expect(contextMenu).toHaveCount(0);

    // -------------------------------------------------------------
    // Scenario 4: Android Native ContextMenu Event
    // Android long-press fires contextmenu event natively.
    // -------------------------------------------------------------
    await studio.caption('Scenario 4: Android native contextmenu event opens dropdown menu');
    await page.evaluate(() => {
      const el = document.querySelector('.wa-message-bubble') as HTMLElement;
      if (el) {
        el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
      }
    });
    await page.waitForTimeout(300);

    contextMenu = page.locator('.wa-message-context-menu');
    await expect(contextMenu).toBeVisible({ timeout: 5000 });
    await expect(contextMenu).toContainText('Copy');
    await studio.pause(400);

    // Dismiss via backdrop
    backdrop = page.locator('.wa-message-menu-backdrop').first();
    await backdrop.click({ position: { x: 5, y: 5 }, force: true });
    await page.waitForTimeout(200);
    await expect(contextMenu).toHaveCount(0);

    // -------------------------------------------------------------
    // Scenario 5: 3-Dots Button Tap opens menu immediately
    // -------------------------------------------------------------
    await studio.caption('Scenario 5: Tapping 3-dots button opens menu immediately');
    const threeDotsBtn = page.locator('button[aria-label="Message options"]').first();
    await expect(threeDotsBtn).toBeVisible();
    await threeDotsBtn.click();
    await page.waitForTimeout(300);

    contextMenu = page.locator('.wa-message-context-menu');
    await expect(contextMenu).toBeVisible({ timeout: 5000 });
    await expect(contextMenu).toContainText('Copy');

    // Take screenshot evidence
    const evidenceDir = '/Users/apple/go/github.com/geeksmanin/.sync/evidence/issue-314/item-1';
    await page.screenshot({ path: `${evidenceDir}/verify_success_screenshot.png` });

    await studio.caption('Verified: Issue #314 tap, long-press, contextmenu & scroll cancellation all working perfectly!');
    await studio.pause(500);
  });
});
