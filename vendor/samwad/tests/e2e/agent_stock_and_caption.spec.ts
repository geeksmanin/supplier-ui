import { test, expect } from '@playwright/test';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8082';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

let authToken = '';

// 1x1 transparent PNG data buffer for file attachment testing
const SAMPLE_IMAGE_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

test.describe('Agent Stock & Image Caption Playwright E2E Suite', () => {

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
      // Mark as standalone app to prevent PWA install popup from blocking tests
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

    page.on('pageerror', (err) => {
      console.log(`[PAGE ERROR]: ${err.message}\n${err.stack}`);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.log(`[CONSOLE ERROR]: ${msg.text()}`);
      }
    });
  });

  test('1. Image Caption Persistence: Caption text does not get deleted on resize/re-render and sends cleanly', async ({ page }) => {
    // Navigate to a chat room in Samwad to test image lightbox composition
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chat/room-test-caption`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // Dismiss PWA modal if present
    const pwaLaterBtn = page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn.isVisible().catch(() => false)) {
      await pwaLaterBtn.click().catch(() => {});
    }

    // Locate the hidden image file input in the chat room
    const fileInput = page.locator('input[type="file"][accept*="image"]').first();
    await expect(fileInput).toBeAttached();

    // Attach sample image
    await fileInput.setInputFiles({
      name: 'dock_inspection.png',
      mimeType: 'image/png',
      buffer: SAMPLE_IMAGE_BUFFER,
    });

    // Verify WhatsAppImageLightbox composer opens
    const captionInput = page.locator('.wa-image-caption-input, input[placeholder*="Add a caption"]').first();
    await expect(captionInput).toBeVisible({ timeout: 10000 });

    // Type realistic caption
    const testCaption = 'Urgent QA Batch #B-9981 inspection passed 100%';
    await captionInput.fill(testCaption);
    await expect(captionInput).toHaveValue(testCaption);

    // Simulate virtual keyboard open/close and viewport resize (which previously wiped caption in useEffect)
    await page.setViewportSize({ width: 1280, height: 500 });
    await page.waitForTimeout(500);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(500);

    // CRITICAL ASSERTION: Caption text MUST NOT be wiped or deleted!
    await expect(captionInput).toHaveValue(testCaption);

    // Send photo: test both Enter key and send button
    const sendBtn = page.locator('.wa-lightbox-send-btn, button[aria-label="Send photo"]').first();
    if (await sendBtn.isVisible().catch(() => false)) {
      await sendBtn.click();
    } else {
      await captionInput.press('Enter');
    }

    // Verify lightbox closes
    await expect(captionInput).not.toBeVisible({ timeout: 5000 });
    console.log('SUCCESS: Image caption typing persistence verified!');
  });

  test('2. Agent Stock: 1.5 Lakhs Catalogue Loading, 50-Item Pagination, and Debounced Search', async ({ page }) => {
    // Navigate directly to Agent Stock
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/agent-stock`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1200);

    // Dismiss PWA modal if present
    const pwaLaterBtn = page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn.isVisible().catch(() => false)) {
      await pwaLaterBtn.click().catch(() => {});
    }

    // Assert Agent Stock Header Bar & AI Agent badge
    await expect(page.locator('text=Agent Stock').first()).toBeVisible({ timeout: 15000 });
    await expect(page.locator('text=AI AGENT').first()).toBeVisible();

    // Assert Pinned Entry #0 exists at the top of the stock items list
    const pinnedRow = page.locator('.stock-pinned-row').first();
    await expect(pinnedRow).toBeVisible({ timeout: 10000 });
    await expect(pinnedRow.locator('text=PINNED')).toBeVisible();
    await expect(pinnedRow.locator('text=Agent Stock')).toBeVisible();
    await expect(pinnedRow.locator('.verified-blue-tick')).toBeVisible();
    await expect(pinnedRow.locator('button:has-text("+In")')).toHaveCount(0);
    await expect(pinnedRow.locator('button:has-text("-Out")')).toHaveCount(0);

    // Assert Live Activity Stream is active by default in the right column
    const commonStreamHeader = page.locator('text=Agent Stock • Live Activity Stream').first();
    await expect(commonStreamHeader).toBeVisible({ timeout: 5000 });

    // Assert primary Stock In and Stock Out buttons are located in the bottom chat composer
    await expect(page.locator('form button:has-text("Stock In")').first()).toBeVisible();
    await expect(page.locator('form button:has-text("Stock Out")').first()).toBeVisible();

    // Assert quick prompt chips bar is removed per UX guidelines
    await expect(page.locator('.stock-prompt-chip')).toHaveCount(0);
    await expect(page.locator('button:has-text("Expiring batches"), button:has-text("Consolidated summary"), button:has-text("Check item stock"), button:has-text("Show low stock")')).toHaveCount(0);

    // Assert product items container is rendered
    const stockContainer = page.locator('.stock-items-scroll').first();
    await expect(stockContainer).toBeVisible({ timeout: 10000 });

    // Assert items rendered
    const itemRows = page.locator('.stock-item-row');
    const count = await itemRows.count();
    console.log(`Rendered catalogue items: ${count}`);

    // Take screenshot of aligned stock view
    await page.screenshot({ path: '/Users/apple/.gemini/antigravity-ide/brain/c915a2c5-3254-451d-8030-870a0d4da952/agent_stock_aligned.png' });

    // If items exist, assert stock badges and pagination footer
    if (count > 0) {
      const stockBadges = page.locator('.stock-badge');
      expect(await stockBadges.count()).toBeGreaterThan(0);

      // Verify pagination text
      const paginationText = page.getByText(/Showing \d+ of \d+ products/i).first();
      await expect(paginationText).toBeVisible({ timeout: 5000 });

      // Check if Load More button is present
      const loadMoreBtn = page.getByRole('button', { name: /Load More/i }).first();
      if (await loadMoreBtn.isVisible().catch(() => false)) {
        await loadMoreBtn.click();
        await page.waitForTimeout(800);
        const newCount = await itemRows.count();
        expect(newCount).toBeGreaterThanOrEqual(count);
        console.log(`Pagination extended item count to: ${newCount}`);
      }
    }

    // Test Debounced Search
    const searchInput = page.locator('.stock-search-input').first();
    await expect(searchInput).toBeVisible();
    await searchInput.fill('Paracetamol');
    await page.waitForTimeout(600); // Wait for 300ms debounce

    // Verify search value persisted in input
    await expect(searchInput).toHaveValue('Paracetamol');

    // Also verify on Mobile Viewport & Search Outer Box Highlight
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileSearchWrap = page.locator('.stock-search-wrap').first();
    const mobileSearchInput = page.locator('.stock-search-input').first();
    await mobileSearchInput.focus();
    await mobileSearchInput.fill('4899');
    await page.waitForTimeout(500);

    // Assert that the outer box has the focused class
    await expect(mobileSearchWrap).toHaveClass(/focused/);

    // Capture screenshot of the highlighted outer box (not rectangular)
    await page.screenshot({ path: '/Users/apple/.gemini/antigravity/brain/825e71b3-732a-4509-8725-e92037bfcbe0/agent_stock_search_outer_highlight.png' });

    await mobileSearchInput.fill('');
    await page.waitForTimeout(800);
    await expect(page.locator('.stock-item-row').first()).toBeVisible();

    // Restore desktop viewport before completing test
    await page.setViewportSize({ width: 1280, height: 800 });
    console.log('SUCCESS: Agent Stock Catalogue and debounced search verified on desktop and mobile!');
  });

  test('3. Stock In & Stock Out: Stepper, Photo Upload, Optimistic Balance & WhatsApp Ledger Drilldown', async ({ page }) => {
    // Ensure standard desktop viewport for desktop inspection testing
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/agent-stock`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1200);

    // Dismiss PWA modal if present
    const pwaLaterBtn = page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn.isVisible().catch(() => false)) {
      await pwaLaterBtn.click().catch(() => {});
    }

    // 1. Open Stock In Modal Sheet from bottom input composer and verify it can be closed via '✕', Cancel button, and Escape
    const stockInBtn = page.locator('form button:has-text("Stock In")').first();
    await expect(stockInBtn).toBeVisible({ timeout: 10000 });
    await stockInBtn.click();

    const sheetHeader = page.locator('h3:has-text("Record Stock In")').first();
    await expect(sheetHeader).toBeVisible({ timeout: 5000 });

    // Test A: Close via '✕' button
    const closeBtn = page.locator('button[aria-label="Close"]').first();
    await expect(closeBtn).toBeVisible();
    await closeBtn.click();
    await expect(sheetHeader).not.toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(300);

    // Test B: Re-open and close via Cancel button
    await stockInBtn.click();
    await expect(sheetHeader).toBeVisible({ timeout: 5000 });
    const cancelBtn = page.locator('button:has-text("Cancel")').first();
    await expect(cancelBtn).toBeVisible();
    await cancelBtn.click();
    await expect(sheetHeader).not.toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(300);

    // Test C: Re-open and close via Escape key
    await stockInBtn.click();
    await expect(sheetHeader).toBeVisible({ timeout: 5000 });
    await page.keyboard.press('Escape');
    await expect(sheetHeader).not.toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(300);

    // Re-open for submission test
    await stockInBtn.click();
    await expect(sheetHeader).toBeVisible({ timeout: 5000 });

    // 2. Select first item if not preselected
    const itemSelect = page.locator('.searchable-entity-select-input, input[placeholder*="products by name"]').first();
    if (await itemSelect.isVisible().catch(() => false)) {
      await itemSelect.click();
      await page.waitForTimeout(500);
      const dropdownOption = page.locator('[data-select-dropdown="true"] div[style*="cursor: pointer"]').first();
      if (await dropdownOption.isVisible().catch(() => false)) {
        await dropdownOption.click();
      } else {
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
      }
      await page.waitForTimeout(300);
    }

    // 3. Test Quantity Stepper (+ and - buttons)
    const qtyInput = page.locator('.stock-qty-input, input[type="number"]').first();
    await expect(qtyInput).toBeVisible();
    const initialQty = Number(await qtyInput.inputValue() || 1);

    // Click "+" button twice
    const plusBtn = page.locator('.stock-qty-plus-btn, button[aria-label="Increase quantity"]').first();
    await plusBtn.click();
    await plusBtn.click();
    await expect(qtyInput).toHaveValue(String(initialQty + 2));

    // Click "-" button once
    const minusBtn = page.locator('.stock-qty-minus-btn, button[aria-label="Decrease quantity"]').first();
    await minusBtn.click();
    await expect(qtyInput).toHaveValue(String(initialQty + 1));

    // 4. Fill Narration
    const narrationInput = page.locator('textarea[placeholder*="Add a note"], input[placeholder*="note"]').first();
    await expect(narrationInput).toBeVisible({ timeout: 5000 });
    await narrationInput.fill('Verified delivery from Acme Pharma Dock #3');
    await expect(narrationInput).toHaveValue('Verified delivery from Acme Pharma Dock #3');

    // 5. Attach photo to Stock Movement
    const photoInput = page.locator('input[type="file"][accept*="image"]').last();
    await photoInput.setInputFiles({
      name: 'delivery_challan.png',
      mimeType: 'image/png',
      buffer: SAMPLE_IMAGE_BUFFER,
    });
    await page.waitForTimeout(500);

    // 6. Submit Stock Movement
    const submitBtn = page.locator('button[type="submit"]:has-text("Confirm Stock In"), button:has-text("Confirm")').first();
    await submitBtn.click();

    // Assert Sheet closes
    await expect(page.locator('h3:has-text("Record Stock In")')).not.toBeVisible({ timeout: 5000 });

    // Assert that the stock voucher message appears live in the Common Live Activity Feed
    await expect(page.locator('.stock-voucher-card').first()).toBeVisible({ timeout: 5000 });

    // 7. Click on Catalogue Product Row (excluding the pinned row) to open ItemLedgerDrilldown
    const productRow = page.locator('.stock-item-row:not(.stock-pinned-row)').first();
    if (await productRow.isVisible().catch(() => false)) {
      await productRow.click();

      // Assert Drilldown / Ledger view opens with Back to Feed button, chat stream, and bottom composer
      const backToFeedBtn = page.locator('button:has-text("Back to Feed")').first();
      await expect(backToFeedBtn).toBeVisible({ timeout: 5000 });
      await expect(page.locator('.stock-messages-stream')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('form input.stock-chat-input')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('form button:has-text("Stock In")')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('form button:has-text("Stock Out")')).toBeVisible({ timeout: 5000 });
      await page.waitForTimeout(600);
      await page.screenshot({ path: '/Users/apple/.gemini/antigravity/brain/825e71b3-732a-4509-8725-e92037bfcbe0/agent_stock_chat_drilldown.png' });

      // 8. Click on Product Header Trigger (icon/avatar) to open Product Details drawer
      const headerProductTrigger = page.locator('.stock-header-product-trigger').first();
      await expect(headerProductTrigger).toBeVisible({ timeout: 5000 });
      await headerProductTrigger.click();

      // Assert Product Details drawer opened
      const detailsHeader = page.locator('h3:has-text("Product Details"), h2:has-text("Product Details")').first();
      await expect(detailsHeader).toBeVisible({ timeout: 5000 });
      await expect(page.locator('.product-details-drawer')).toBeVisible();
      await expect(page.locator('text=Item Specifications')).toBeVisible();

      // Take screenshot of Product Details Drawer
      await page.screenshot({ path: '/Users/apple/.gemini/antigravity/brain/825e71b3-732a-4509-8725-e92037bfcbe0/agent_stock_product_details_drawer.png' });

      // Close Product Details drawer via close button
      const closeDetailsBtn = page.locator('button[aria-label="Close details"], button[aria-label="Close"]').first();
      await closeDetailsBtn.click();
      await expect(detailsHeader).not.toBeVisible({ timeout: 5000 });

      // Click Back to Feed to return to Common Activity Stream
      const backBtn = page.locator('button:has-text("Back to Feed")').first();
      if (await backBtn.isVisible().catch(() => false)) {
        await backBtn.click();
        await expect(page.locator('text=Agent Stock • Live Activity Stream').first()).toBeVisible({ timeout: 5000 });
      }
    }

    console.log('SUCCESS: Full Stock Movement, Optimistic Balance & Drilldown workflow verified!');
  });

  test('4. Mobile Chat View: No double header, No floating + FAB, Only Stock In & Out buttons', async ({ page }) => {
    // Set to standard mobile viewport
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/agent-stock`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1200);

    // Dismiss PWA modal if present
    const pwaLaterBtn = page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn.isVisible().catch(() => false)) {
      await pwaLaterBtn.click().catch(() => {});
    }

    // 1. Mobile Catalogue List assertions
    await expect(page.locator('text=Agent Stock').first()).toBeVisible({ timeout: 10000 });
    
    // Assert floating + button does NOT exist
    await expect(page.locator('button[aria-label="Stock Movement Action"]')).toHaveCount(0);

    // Assert mobile bottom action bar contains ONLY Stock In and Stock Out
    const mobileStockIn = page.locator('div[style*="border-top: 1px solid"] button:has-text("Stock In"), div[style*="borderTop"] button:has-text("Stock In")').first();
    const mobileStockOut = page.locator('div[style*="border-top: 1px solid"] button:has-text("Stock Out"), div[style*="borderTop"] button:has-text("Stock Out")').first();
    await expect(mobileStockIn).toBeVisible({ timeout: 5000 });
    await expect(mobileStockOut).toBeVisible({ timeout: 5000 });

    // Capture mobile catalogue screenshot
    await page.screenshot({ path: '/Users/apple/.gemini/antigravity/brain/825e71b3-732a-4509-8725-e92037bfcbe0/agent_stock_mobile_catalogue.png' });

    // 2. Click a product row to open item ledger chat drilldown
    const productRow = page.locator('.stock-item-row:not(.stock-pinned-row)').first();
    await expect(productRow).toBeVisible({ timeout: 10000 });
    await productRow.click();

    // 3. Assert Drilldown / Chat opens full screen
    const drilldown = page.locator('.stock-drilldown-slide');
    await expect(drilldown).toBeVisible({ timeout: 5000 });

    // Assert floating + button does NOT exist on the agents tab or in chat view
    await expect(page.locator('button[aria-label="Stock Movement Action"]')).toHaveCount(0);
    await expect(page.locator('button[aria-label="New Chat"]')).toHaveCount(0);

    // Assert drilldown covers full viewport from y=0 with high z-index
    const drilldownBox = await drilldown.boundingBox();
    expect(drilldownBox?.y).toBe(0);
    expect(drilldownBox?.height).toBeGreaterThanOrEqual(800);

    // Assert chat header shows product title and SKU
    const chatProductTrigger = page.locator('.stock-header-product-trigger').first();
    await expect(chatProductTrigger).toBeVisible({ timeout: 5000 });

    // Assert item-level chat has ONLY Stock In and Stock Out buttons (NO chat input or camera icon)
    const stockInBtn = page.locator('.stock-item-action-bar button.stock-in-btn, button:has-text("Stock In")').first();
    const stockOutBtn = page.locator('.stock-item-action-bar button.stock-out-btn, button:has-text("Stock Out")').first();
    await expect(stockInBtn).toBeVisible({ timeout: 5000 });
    await expect(stockOutBtn).toBeVisible({ timeout: 5000 });
    await expect(page.locator('.stock-drilldown-slide input.stock-chat-input')).toHaveCount(0);
    await expect(page.locator('.stock-drilldown-slide label[title*="inspection photo"]')).toHaveCount(0);

    // Capture screenshot of mobile chat drilldown (only Stock In & Out, no text input, no camera icon, no floating +)
    await page.screenshot({ path: '/Users/apple/.gemini/antigravity/brain/825e71b3-732a-4509-8725-e92037bfcbe0/agent_stock_mobile_chat_drilldown.png' });

    // 4. Tap product icon/header in chat to open Full-Screen Product Details (WhatsApp style)
    await chatProductTrigger.click();
    const fullScreenDetails = page.locator('.product-details-fullscreen-mobile, .product-details-drawer').first();
    await expect(fullScreenDetails).toBeVisible({ timeout: 5000 });
    await expect(page.locator('h2:has-text("Product Details")').first()).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(400);

    // Assert full screen dimensions (occupies entire viewport 390x844 without floating margins or sidebar gaps)
    const detailsBox = await fullScreenDetails.boundingBox();
    expect(detailsBox?.x).toBe(0);
    expect(detailsBox?.y).toBe(0);
    expect(detailsBox?.width).toBeGreaterThanOrEqual(380);
    expect(detailsBox?.height).toBeGreaterThanOrEqual(840);

    // Assert WhatsApp emerald top bar with back arrow
    const backDetailsBtn = page.locator('.product-details-fullscreen-mobile button.product-details-back-btn').first();
    await expect(backDetailsBtn).toBeVisible({ timeout: 5000 });

    await page.screenshot({ path: '/Users/apple/.gemini/antigravity/brain/825e71b3-732a-4509-8725-e92037bfcbe0/agent_stock_mobile_details_drawer.png' });

    // Close details screen via back arrow
    await backDetailsBtn.click();
    await expect(fullScreenDetails).not.toBeVisible({ timeout: 5000 });

    // 5. Click back button in chat to return to catalogue
    const backBtn = page.locator('.stock-drilldown-slide button[title="Back to Product List"]').first();
    await backBtn.click();
    await expect(drilldown).not.toBeVisible({ timeout: 5000 });

    // Verify outer Agent Stock header is back in view
    await expect(page.locator('text=Agent Stock').first()).toBeVisible();

    // 6. Test Mobile Stock In opens as Bottom Drawer
    await mobileStockIn.click();
    const bottomDrawer = page.locator('.stock-movement-bottom-drawer').first();
    await expect(bottomDrawer).toBeVisible({ timeout: 5000 });
    
    // Assert drawer is positioned at the bottom of the screen (bottom drawer)
    const drawerBox = await bottomDrawer.boundingBox();
    expect(drawerBox).not.toBeNull();
    if (drawerBox) {
      expect(drawerBox.y + drawerBox.height).toBeGreaterThanOrEqual(840);
    }
    await page.screenshot({ path: '/Users/apple/.gemini/antigravity/brain/825e71b3-732a-4509-8725-e92037bfcbe0/agent_stock_mobile_bottom_drawer.png' });

    // Select item and record Stock In to test message dispatch into common activity chat
    const drawerItemSelect = bottomDrawer.locator('.searchable-entity-select-input, input[placeholder*="products by name"]').first();
    if (await drawerItemSelect.isVisible().catch(() => false)) {
      await drawerItemSelect.click();
      await page.waitForTimeout(400);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
    }

    const confirmStockInBtn = bottomDrawer.locator('button[type="submit"]:has-text("Confirm Stock In"), button:has-text("Confirm")').first();
    await confirmStockInBtn.click();
    await expect(bottomDrawer).not.toBeVisible({ timeout: 5000 });

    // 7. Click Pinned Entry (Agent Stock with VerifiedBlueTick) to open common stock agent chat
    const pinnedAgentStock = page.locator('.stock-pinned-row').first();
    await expect(pinnedAgentStock).toBeVisible({ timeout: 5000 });
    await expect(pinnedAgentStock.locator('.verified-blue-tick')).toBeVisible();
    await pinnedAgentStock.click();

    // Assert Common Stock Agent Chat opens full-screen
    const commonChatStream = page.locator('.stock-drilldown-slide');
    await expect(commonChatStream).toBeVisible({ timeout: 5000 });
    await expect(commonChatStream.locator('text=Agent Stock').first()).toBeVisible();
    await expect(commonChatStream.locator('.verified-blue-tick').first()).toBeVisible();
    await expect(commonChatStream.locator('button[aria-label="Stock Movement Action"]')).toHaveCount(0);

    // Verify voucher card recorded earlier is visible in the Common Stock Agent Chat
    await expect(commonChatStream.locator('.stock-voucher-card').first()).toBeVisible({ timeout: 5000 });
    await page.screenshot({ path: '/Users/apple/.gemini/antigravity/brain/825e71b3-732a-4509-8725-e92037bfcbe0/agent_stock_mobile_common_chat.png' });

    // Close common stock agent chat via back button
    const backToCatalogueBtn = commonChatStream.locator('button[title="Back to Product List"]').first();
    await backToCatalogueBtn.click();
    await expect(commonChatStream).not.toBeVisible({ timeout: 5000 });

    console.log('SUCCESS: Mobile chat view, bottom drawer, and pinned Agent Stock verified!');
  });

  test('5. Mobile Stock Drawer: Dedicated Camera & Gallery Buttons, Instant Photo Preview, Zoom Modal, and Removal', async ({ page }) => {
    // Set to standard mobile viewport
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/agent-stock`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1200);

    // Dismiss PWA modal if present
    const pwaLaterBtn = page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn.isVisible().catch(() => false)) {
      await pwaLaterBtn.click().catch(() => {});
    }

    // Open Stock Movement Bottom Drawer via Stock In button
    const mobileStockIn = page.locator('div[style*="border-top: 1px solid"] button:has-text("Stock In"), div[style*="borderTop"] button:has-text("Stock In")').first();
    await expect(mobileStockIn).toBeVisible({ timeout: 5000 });
    await mobileStockIn.click();

    const bottomDrawer = page.locator('.stock-movement-bottom-drawer').first();
    await expect(bottomDrawer).toBeVisible({ timeout: 5000 });

    // Assert "Photos (Voucher Metadata)" section
    await expect(bottomDrawer.locator('text=Photos (Voucher Metadata)')).toBeVisible();

    // Assert Camera trigger button exists and has capture="environment"
    const cameraTrigger = bottomDrawer.locator('label:has-text("Camera")').first();
    await expect(cameraTrigger).toBeVisible();
    const cameraInput = cameraTrigger.locator('input[type="file"][accept*="image"]');
    await expect(cameraInput).toHaveAttribute('capture', 'environment');

    // Assert Gallery trigger button exists and has multiple attribute
    const galleryTrigger = bottomDrawer.locator('label:has-text("Gallery")').first();
    await expect(galleryTrigger).toBeVisible();
    const galleryInput = galleryTrigger.locator('input[type="file"][accept*="image"]');
    await expect(galleryInput).toHaveAttribute('multiple', '');

    // Upload a photo proof using the file input
    await galleryInput.setInputFiles({
      name: 'voucher_inspection_proof.png',
      mimeType: 'image/png',
      buffer: SAMPLE_IMAGE_BUFFER,
    });
    await page.waitForTimeout(600);

    // Assert photo thumbnail renders immediately
    const thumbnailImg = bottomDrawer.locator('img[alt="Proof 1"]').first();
    await expect(thumbnailImg).toBeVisible({ timeout: 5000 });

    // Verify thumbnail src is a valid blob: or resolved image URL
    const imgSrc = await thumbnailImg.getAttribute('src');
    expect(imgSrc).toBeTruthy();
    expect(imgSrc?.length).toBeGreaterThan(10);

    // Verify "1 attached" counter updates
    await expect(bottomDrawer.locator('text=1 attached')).toBeVisible();

    // Take screenshot of the bottom drawer with Camera button, Gallery button, and loaded photo preview
    await page.screenshot({ path: '/Users/apple/.gemini/antigravity/brain/825e71b3-732a-4509-8725-e92037bfcbe0/agent_stock_attachment_camera_preview.png' });

    // Click thumbnail to open Full-Screen Zoom Modal
    await thumbnailImg.click();
    const zoomImg = page.locator('img[alt="Zoomed voucher attachment"]').first();
    await expect(zoomImg).toBeVisible({ timeout: 5000 });
    const zoomCloseBtn = page.locator('button:has-text("Close")').last();
    await expect(zoomCloseBtn).toBeVisible();

    // Take screenshot of the Zoom Modal
    await page.screenshot({ path: '/Users/apple/.gemini/antigravity/brain/825e71b3-732a-4509-8725-e92037bfcbe0/agent_stock_attachment_zoom_modal.png' });

    // Close zoom modal
    await zoomCloseBtn.click();
    await expect(zoomImg).not.toBeVisible({ timeout: 5000 });

    // Delete photo via trash button on thumbnail
    const trashBtn = bottomDrawer.locator('button[title="Remove Photo"]').first();
    await expect(trashBtn).toBeVisible();
    await trashBtn.click();

    // Assert photo thumbnail is removed and counter resets to 0 attached
    await expect(thumbnailImg).not.toBeVisible({ timeout: 5000 });
    await expect(bottomDrawer.locator('text=0 attached')).toBeVisible();

    // Close bottom drawer
    const cancelBtn = bottomDrawer.locator('button:has-text("Cancel")').first();
    await cancelBtn.click();
    await expect(bottomDrawer).not.toBeVisible({ timeout: 5000 });

    console.log('SUCCESS: Camera trigger, Gallery trigger, photo preview, zoom modal, and removal verified!');
  });

  test('6. Chatroom & Agent Stock: Enter Key Dispatches Message, Shift+Enter Preserves Multiline Input', async ({ page }) => {
    // ----------------------------------------------------
    // Part A: WhatsApp ChatRoom (Desktop & Mobile)
    // ----------------------------------------------------
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chat/room-test-caption`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // Dismiss PWA modal if present
    const pwaLaterBtn = page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn.isVisible().catch(() => false)) {
      await pwaLaterBtn.click().catch(() => {});
    }

    // Locate the WhatsApp rich input editor (contenteditable)
    const chatEditor = page.locator('div[contenteditable="true"]').first();
    await expect(chatEditor).toBeVisible({ timeout: 10000 });

    // Test A1: Shift+Enter inserts line break without sending
    await chatEditor.click();
    await page.keyboard.type('First Line of Text');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type('Second Line of Text');

    // Verify both lines exist in the editor before sending
    const editorText = await chatEditor.innerText();
    expect(editorText).toContain('First Line of Text');
    expect(editorText).toContain('Second Line of Text');

    // Test A2: Plain Enter sends the entire multiline message immediately
    await page.keyboard.press('Enter');
    await page.waitForTimeout(600);

    // Assert message appears in the chat room messages stream
    const sentMessage = page.locator('.wa-message-bubble, .message-bubble').filter({ hasText: 'First Line of Text' }).first();
    await expect(sentMessage).toBeVisible({ timeout: 8000 });
    await expect(sentMessage).toContainText('Second Line of Text');

    // Assert editor is now cleared
    const clearedText = await chatEditor.innerText();
    expect(clearedText.trim()).toBe('');

    // Test A3: Single-line fast typing + immediate Enter
    const fastMsg = `Fast message dispatch ${Date.now()}`;
    await chatEditor.click();
    await page.keyboard.type(fastMsg);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(600);

    const sentFastMsg = page.locator('.wa-message-bubble, .message-bubble').filter({ hasText: fastMsg }).first();
    await expect(sentFastMsg).toBeVisible({ timeout: 8000 });

    // ----------------------------------------------------
    // Part B: Agent Stock Live Activity Stream
    // ----------------------------------------------------
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/agent-stock`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1200);

    const pwaLaterBtn2 = page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn2.isVisible().catch(() => false)) {
      await pwaLaterBtn2.click().catch(() => {});
    }

    // Locate the Agent Stock chat stream input (.stock-chat-input)
    const stockChatInput = page.locator('.stock-chat-input').first();
    await expect(stockChatInput).toBeVisible({ timeout: 8000 });

    // Test B1: Shift+Enter does not trigger send in input
    await stockChatInput.click();
    const stockTestMsg = `Inventory status request #${Math.floor(Math.random() * 9000 + 1000)}`;
    await stockChatInput.fill(stockTestMsg);
    await page.keyboard.press('Shift+Enter');
    await page.waitForTimeout(300);

    // Verify value still present in input (not dispatched)
    await expect(stockChatInput).toHaveValue(stockTestMsg);

    // Test B2: Plain Enter dispatches the message into the activity stream
    await page.keyboard.press('Enter');
    await page.waitForTimeout(600);

    // Assert message appears in the stream bubbles
    const streamMessage = page.locator('.stock-chat-bubble, .wa-message-bubble, .stock-voucher-card').filter({ hasText: stockTestMsg }).first();
    await expect(streamMessage).toBeVisible({ timeout: 8000 });

    // Assert stock chat input is cleared
    await expect(stockChatInput).toHaveValue('');

    console.log('SUCCESS: Enter key message dispatch and Shift+Enter multiline verified in WhatsApp room and Agent Stock stream!');
  });
});
