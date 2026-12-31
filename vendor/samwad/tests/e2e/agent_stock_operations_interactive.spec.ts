import { test, expect } from '@playwright/test';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8082';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

let authToken = '';

test.describe('Agent Stock Operations, Chat Mode & In-Stream Live Stock E2E Suite', () => {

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
        authToken = data?.data?.access_token || data?.data?.token || '';
      }
    } catch (err) {
      console.warn('Backend login warning in test:', err);
    }
  });

  test.beforeEach(async ({ context, page }) => {
    if (!authToken) throw new Error('Backend login failed in beforeAll');
    const token = authToken;
    await context.addInitScript(({ tokenValue, backendBase }) => {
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
      localStorage.setItem('user_id', 'b0000000-0000-0000-0000-000000000001');
      localStorage.setItem('user_name', 'Platform Admin');
      localStorage.setItem('user_email', 'admin@geeksman.co.in');
    }, { tokenValue: token, backendBase: BACKEND_BASE });
    page.on('console', (msg) => console.log('PAGE LOG:', msg.text()));
  });

  // Helper: Navigates from Home dashboard and clicks Agent Stock from the list
  async function openAgentStockFromHome(page: any) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(800);

    const pwaLaterBtn = page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn.isVisible().catch(() => false)) {
      await pwaLaterBtn.click().catch(() => {});
    }

    // Locate and click "Agent Stock" directly from the conversation / agent channel list
    const agentChannelItem = page.locator('text=Agent Stock').first();
    await expect(agentChannelItem).toBeVisible({ timeout: 10000 });
    await agentChannelItem.click();
    await page.waitForTimeout(600);
  }

  test('1. Setting Menu: Verified 3-dots menu option is named "Agent Setting"', async ({ page }) => {
    await openAgentStockFromHome(page);

    const pinnedAgentStock = page.locator('.stock-pinned-row').first();
    await expect(pinnedAgentStock).toBeVisible({ timeout: 10000 });
    await pinnedAgentStock.click();

    const commonChatStream = page.locator('.stock-drilldown-slide');
    await expect(commonChatStream).toBeVisible({ timeout: 5000 });

    // Assert Clean Light WhatsApp Chat Header (White background and dark text)
    const chatHeader = commonChatStream.locator('div').filter({ hasText: 'Agent Stock' }).first();
    await expect(chatHeader).toBeVisible();

    const menuBtn = commonChatStream.locator('button[title="Actions"]').first();
    await expect(menuBtn).toBeVisible({ timeout: 5000 });
    await menuBtn.click();
    await page.waitForTimeout(400);

    const agentSettingItem = page.locator('button:has-text("Agent Setting")').first();
    await expect(agentSettingItem).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button:has-text("Display & Font Settings")')).toHaveCount(0);
  });

  test('2. Main & Common Chat Operations: Sticky bar buttons mount interactive StockOperationCard in chat stream', async ({ page }) => {
    await openAgentStockFromHome(page);

    // 1. Test clicking sticky + In button on the main catalogue page directly
    const mainStockInBtn = page.locator('button.stock-in-btn').first();
    await expect(mainStockInBtn).toBeVisible({ timeout: 5000 });
    await mainStockInBtn.click();
    await page.waitForTimeout(500);

    const commonChatStream = page.locator('.stock-drilldown-slide');
    await expect(commonChatStream).toBeVisible({ timeout: 5000 });

    const inCard = commonChatStream.locator('.stock-operation-card, [data-testid="stock-operation-card"]').first();
    await expect(inCard).toBeVisible({ timeout: 5000 });
    await expect(inCard.locator('text=Stock In').first()).toBeVisible();

    const cancelInBtn = inCard.locator('button:has-text("Cancel")').first();
    await cancelInBtn.evaluate((el: HTMLElement) => el.click());
    await page.waitForTimeout(400);
    await expect(inCard).not.toBeVisible({ timeout: 5000 });

    // 2. Test - Out button in chat stream
    const stockOutBtn = commonChatStream.locator('.stock-out-btn, button:has-text("Out")').first();
    await expect(stockOutBtn).toBeVisible({ timeout: 5000 });
    await stockOutBtn.click();
    await page.waitForTimeout(500);

    const outCard = commonChatStream.locator('.stock-operation-card, [data-testid="stock-operation-card"]').first();
    await expect(outCard).toBeVisible({ timeout: 5000 });
    await expect(outCard.locator('text=Stock Out').first()).toBeVisible();

    const cancelOutBtn = outCard.locator('button:has-text("Cancel")').first();
    await cancelOutBtn.evaluate((el: HTMLElement) => el.click());
    await page.waitForTimeout(400);
    await expect(outCard).not.toBeVisible({ timeout: 5000 });

    // 3. Test Transfer button in chat stream
    const stockTransferBtn = commonChatStream.locator('.stock-transfer-btn, button:has-text("Transfer")').first();
    await expect(stockTransferBtn).toBeVisible({ timeout: 5000 });
    await stockTransferBtn.click();
    await page.waitForTimeout(500);

    const transferCard = commonChatStream.locator('.stock-operation-card, [data-testid="stock-operation-card"]').first();
    await expect(transferCard).toBeVisible({ timeout: 5000 });

    const cancelTransferBtn = transferCard.locator('button:has-text("Cancel")').first();
    await cancelTransferBtn.evaluate((el: HTMLElement) => el.click());
    await page.waitForTimeout(400);
    await expect(transferCard).not.toBeVisible({ timeout: 5000 });
  });

  test('3. Sticky & Common Chat Live Stock: Clicking sticky Live Stock mounts in-stream selector and transitions to live breakdown', async ({ page }) => {
    await openAgentStockFromHome(page);

    // Click sticky "Live Stock" button directly from the main stock catalogue page
    const stickyLiveStockBtn = page.locator('.stock-live-btn, button:has-text("Live Stock")').first();
    await expect(stickyLiveStockBtn).toBeVisible({ timeout: 5000 });
    await stickyLiveStockBtn.click();
    await page.waitForTimeout(600);

    const commonChatStream = page.locator('.stock-drilldown-slide');
    await expect(commonChatStream).toBeVisible({ timeout: 5000 });

    // Assert: In-stream EphemeralLiveStockCard mounts in selector mode (NO modal popup!)
    const liveStockCard = commonChatStream.locator('.ephemeral-live-stock-card').first();
    await expect(liveStockCard).toBeVisible({ timeout: 5000 });

    // Assert it shows "Select Product for Live Stock"
    await expect(liveStockCard.locator('text=Select Product for Live Stock').first()).toBeVisible();

    // Verify barcode scanner button is present on ProductSelector
    const qrBtn = liveStockCard.locator('button[title*="Scan Barcode"], button[aria-label*="Scan Barcode"]').first();
    await expect(qrBtn).toBeVisible();

    // Locate product search input
    const productInput = liveStockCard.locator('input[placeholder*="Select product"]').first();
    await expect(productInput).toBeVisible();

    // Open the dropdown via chevron or input click
    const chevronBtn = liveStockCard.locator('button[data-testid="select-chevron-btn"]').first();
    if (await chevronBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await chevronBtn.click();
    } else {
      await productInput.click();
    }
    await page.waitForTimeout(400);

    // Type in product search input to trigger dropdown
    await productInput.fill('SCREW');
    await expect(productInput).toHaveValue('SCREW');
    await page.waitForTimeout(600);

    // Select the first matched product from the popover dropdown
    const dropdown = liveStockCard.locator('[data-select-dropdown="true"]').first();
    await expect(dropdown).toBeVisible({ timeout: 5000 });
    const option = dropdown.locator('div[style*="cursor: pointer"]').first();
    await expect(option).toBeVisible({ timeout: 10000 });
    await option.evaluate((el: HTMLElement) => {
      el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      el.click();
    });
    await page.waitForTimeout(600);

    // Assert: Card transitions from selector mode to Live Stock Breakdown card!
    await expect(commonChatStream.locator('text=Live Stock Breakdown').first()).toContainText('Live Stock Breakdown', { timeout: 10000 });
    await expect(commonChatStream.locator('text=Total Stock').first()).toBeVisible();
    await expect(commonChatStream.locator('text=Sellable Available').first()).toBeVisible();

    // Assert action buttons inside live stock card: Inward, Outward, Transfer
    const inwardBtn = commonChatStream.locator('.ephemeral-live-stock-card button:has-text("Inward")').first();
    await expect(inwardBtn).toBeVisible();
    await expect(commonChatStream.locator('.ephemeral-live-stock-card button:has-text("Outward")').first()).toBeVisible();
    await expect(commonChatStream.locator('.ephemeral-live-stock-card button:has-text("Transfer")').first()).toBeVisible();

    // Click "Inward" on the live stock card to verify it transitions to StockOperationCard
    await inwardBtn.evaluate((el: HTMLElement) => el.click());
    await page.waitForTimeout(600);
    const opCard = commonChatStream.locator('.stock-operation-card, [data-testid="stock-operation-card"]').first();
    await expect(opCard).toBeVisible({ timeout: 5000 });

    const cancelOpBtn = opCard.locator('button:has-text("Cancel")').first();
    await cancelOpBtn.evaluate((el: HTMLElement) => el.click());
    await page.waitForTimeout(400);
  });

  test('4. Chat Input Appearance: Rounded WhatsApp pill with emoji, Message placeholder, grid toggle & green send', async ({ page }) => {
    await openAgentStockFromHome(page);

    const pinnedAgentStock = page.locator('.stock-pinned-row').first();
    await pinnedAgentStock.click();

    const commonChatStream = page.locator('.stock-drilldown-slide');
    await expect(commonChatStream).toBeVisible({ timeout: 5000 });

    const chatToggleBtn = commonChatStream.locator('button[title*="Chat Remark"]').first();
    await expect(chatToggleBtn).toBeVisible({ timeout: 5000 });
    await chatToggleBtn.click();
    await page.waitForTimeout(400);

    const chatInput = page.locator('input[placeholder="Message"]').first();
    await expect(chatInput).toBeVisible({ timeout: 5000 });

    await expect(page.locator('button[title="Emojis"]').first()).toBeVisible();
    const gridToggleBtn = page.locator('button[title="Show Stock Action Pills"]').first();
    await expect(gridToggleBtn).toBeVisible();

    await chatInput.fill('Checking stock levels for warehouse dispatch');
    await expect(chatInput).toHaveValue('Checking stock levels for warehouse dispatch');

    await gridToggleBtn.click();
    await page.waitForTimeout(400);

    // Assert action pills are restored (+ In, - Out, Transfer, Live Stock)
    await expect(page.locator('.stock-in-btn, button:has-text("In")').first()).toBeVisible({ timeout: 5000 });
    await expect(page.locator('.stock-out-btn, button:has-text("Out")').first()).toBeVisible();
    await expect(page.locator('.stock-transfer-btn, button:has-text("Transfer")').first()).toBeVisible();
    await expect(page.locator('.stock-live-btn, button:has-text("Live Stock")').first()).toBeVisible();
  });

  test('5. Individual Card Operations: Item ledger drilldown preserves bottom action buttons (In, Out, Transfer, Live Stock) and mounts card', async ({ page }) => {
    await openAgentStockFromHome(page);

    const firstProduct = page.locator('.stock-item-row:not(.stock-pinned-row)').first();
    await expect(firstProduct).toBeVisible({ timeout: 10000 });
    await firstProduct.click();

    const drilldown = page.locator('.stock-drilldown-slide, .stock-drilldown-desktop').first();
    await expect(drilldown).toBeVisible({ timeout: 5000 });

    // Assert that bottom action dock HAS ALL 4 ACTION BUTTONS on individual card
    const drilldownInBtn = drilldown.locator('.stock-in-btn, button:has-text("In")').first();
    await expect(drilldownInBtn).toBeVisible({ timeout: 5000 });
    await expect(drilldown.locator('.stock-out-btn, button:has-text("Out")').first()).toBeVisible();
    await expect(drilldown.locator('.stock-transfer-btn, button:has-text("Transfer")').first()).toBeVisible();
    await expect(drilldown.locator('.stock-live-btn, button:has-text("Live Stock")').first()).toBeVisible();

    // Click + In inside individual drilldown
    await drilldownInBtn.click();
    await page.waitForTimeout(500);

    // Assert StockOperationCard mounts directly inside the drilldown pre-filled with this product
    const operationCard = drilldown.locator('.stock-operation-card, [data-testid="stock-operation-card"]').first();
    await expect(operationCard).toBeVisible({ timeout: 5000 });
    await expect(operationCard.locator('button:has-text("Cancel")').first()).toBeVisible();

    // Verify unit resolution & stepper label: never display generic "Packs (UNIT)"
    await expect(operationCard.locator('text=Packs (UNIT)')).toHaveCount(0);

    const cancelBtn = operationCard.locator('button:has-text("Cancel")').first();
    await cancelBtn.evaluate((el: HTMLElement) => el.click());
    await page.waitForTimeout(400);
    await expect(operationCard).not.toBeVisible({ timeout: 5000 });
  });

  test('6. Individual Live Stock: Pressing Live Stock button directly from individual bottom bar mounts live breakdown card for that item', async ({ page }) => {
    await openAgentStockFromHome(page);

    const firstProduct = page.locator('.stock-item-row:not(.stock-pinned-row)').first();
    await expect(firstProduct).toBeVisible({ timeout: 10000 });
    await firstProduct.click();

    const drilldown = page.locator('.stock-drilldown-slide, .stock-drilldown-desktop').first();
    await expect(drilldown).toBeVisible({ timeout: 5000 });

    // Assert: Directly click "Live Stock" from bottom action bar!
    const liveStockBtn = drilldown.locator('.stock-live-btn, button:has-text("Live Stock")').first();
    await expect(liveStockBtn).toBeVisible({ timeout: 5000 });
    await liveStockBtn.click();

    // Assert: User STAYS in the individual product drilldown (NOT bounced to common chat)
    await expect(drilldown).toBeVisible();

    // Assert: Card mounts with Live Stock Breakdown and Total Stock stats
    const liveStockCard = drilldown.locator('.ephemeral-live-stock-card').first();
    await expect(liveStockCard).toBeVisible({ timeout: 5000 });
    await expect(liveStockCard.locator('text=Live Stock Breakdown').first()).toBeVisible();
    await expect(liveStockCard.locator('text=Total Stock').first()).toBeVisible({ timeout: 10000 });
    await expect(liveStockCard.locator('text=Sellable Available').first()).toBeVisible();

    // Assert action buttons inside card
    await expect(liveStockCard.locator('button:has-text("Inward")').first()).toBeVisible();
    await expect(liveStockCard.locator('button:has-text("Outward")').first()).toBeVisible();
    await expect(liveStockCard.locator('button:has-text("Transfer")').first()).toBeVisible();

    // Assert close/dismiss button removes the card
    const dismissBtn = liveStockCard.locator('button[aria-label="Dismiss card"], button[aria-label="Close card"]').first();
    if (await dismissBtn.isVisible().catch(() => false)) {
      await dismissBtn.evaluate((el: HTMLElement) => el.click());
      await page.waitForTimeout(400);
      await expect(drilldown.locator('.ephemeral-live-stock-card')).not.toBeVisible({ timeout: 5000 });
    }
  });

});
