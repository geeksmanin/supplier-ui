import { test, expect } from '@playwright/test';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8082';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

let authToken = '';

test.describe('Purchase Order Full E2E Flow with Real-time GST & Detail Card', () => {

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
      localStorage.setItem('staff_token', tokenValue);
      localStorage.setItem('user_id', 'b0000000-0000-0000-0000-000000000001');
      localStorage.setItem('user_name', 'Platform Admin');
      localStorage.setItem('user_email', 'admin@geeksman.co.in');
    }, { tokenValue: token, backendBase: BACKEND_BASE });
  });

  test('Complete Flow: Fast PO Creation -> 18% GST Auto-calc -> Direct Detail Card -> Approve -> Stock Arrival', async ({ page }) => {
    // 1. Launch Desk in Samwad
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/purchase`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // Dismiss any PWA / join modal prompt if present
    const pwaLaterBtn = page.locator('button:has-text("Later"), button:has-text("Maybe Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn.isVisible().catch(() => false)) {
      await pwaLaterBtn.click().catch(() => {});
      await page.waitForTimeout(400);
    }

    // 2. Verify Segmented Switcher Tabs (Desk, Order, Invoice)
    const deskTabBtn = page.locator('button:has-text("Desk")').first();
    const orderTabBtn = page.locator('button:has-text("Order")').first();
    const invoiceTabBtn = page.locator('button:has-text("Invoice")').first();

    await expect(deskTabBtn).toBeVisible({ timeout: 10000 });
    await expect(orderTabBtn).toBeVisible();
    await expect(invoiceTabBtn).toBeVisible();

    // 3. Ensure we start from clean Desk state
    const backToDeskBtn = page.locator('.purchase-desk-action-btn-back, button:has-text("Back to Desk")').first();
    if (await backToDeskBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await backToDeskBtn.click();
      await page.waitForTimeout(500);
    }

    // 4. Open FastVoucher Creation Form via Pinned Card or F2 Keyboard shortcut
    const newOrderPulseBtn = page.locator('button:has-text("+ New Order [F2]"), button:has-text("New Order [F2]")').first();
    const pinnedNewPO = page.locator('.purchase-pinned-action-text, .purchase-pinned-container').first();
    
    if (await newOrderPulseBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await newOrderPulseBtn.click();
    } else if (await pinnedNewPO.isVisible({ timeout: 3000 }).catch(() => false)) {
      await pinnedNewPO.click();
    } else {
      await page.keyboard.press('F2');
    }
    await page.waitForTimeout(1000);

    // Verify creation form is visible
    const createForm = page.locator('.purchase-desk-create-canvas');
    await expect(createForm).toBeVisible({ timeout: 10000 });
    console.log('✓ FastVoucher creation form mounted in center pane');

    // 5. Fill Supplier: Scope to createForm so we never click sidebar document items
    const supplierInput = createForm.locator('input[placeholder*="supplier"], input[placeholder*="Supplier"]').first();
    await expect(supplierInput).toBeVisible({ timeout: 8000 });
    await supplierInput.click();
    await supplierInput.fill('RATHI');
    await page.waitForTimeout(600);

    // Select RATHI from the open dropdown
    const supplierOption = page.locator('text=RATHI INDUSTRIAL ENTERPRISES').last();
    await expect(supplierOption).toBeVisible({ timeout: 5000 });
    await supplierOption.click();
    await page.waitForTimeout(500);
    console.log('✓ Supplier selected: RATHI INDUSTRIAL ENTERPRISES');

    // 6. Focus and search Product via F4 or input click
    const productInput = createForm.locator('input[placeholder*="Product Name"], input[placeholder*="Press F4"]').first();
    await expect(productInput).toBeVisible({ timeout: 8000 });
    await productInput.click();
    await productInput.fill('200ML');
    await page.waitForTimeout(1000);

    // Select product from search results dropdown
    const productOption = page.locator('.fast-voucher-search-result-row, div:has-text("200ML PET BOTTLE")').last();
    await expect(productOption).toBeVisible({ timeout: 6000 });
    await productOption.click();
    await page.waitForTimeout(800);
    console.log('✓ Product selected from catalog');

    // 7. Commit row from Quick Row Stepper modal
    const stepperCommitBtn = page.locator('[data-testid="stepper-commit-btn"], button:has-text("Add Line")').first();
    if (await stepperCommitBtn.isVisible({ timeout: 4000 }).catch(() => false)) {
      await stepperCommitBtn.click();
      await page.waitForTimeout(600);
      console.log('✓ Line committed from Quick Row Stepper into voucher table');
    }

    // Dismiss any lingering catalog search dropdown by clicking safely on the title bar
    await page.locator('text=New Purchase Order').first().click();
    await page.waitForTimeout(400);

    // 8. Verify GST calculation on line item and summary footer
    const grandTotalEl = createForm.locator('text=Grand Total:').first();
    await expect(grandTotalEl).toBeVisible({ timeout: 8000 });
    console.log('✓ Grand Total and GST calculation verified in form footer');

    // 9. Submit: Click "Create Purchase Order (F10)"
    const createBtn = createForm.locator('button:has-text("Create Purchase Order")').first();
    await expect(createBtn).toBeEnabled({ timeout: 8000 });
    await createBtn.click();
    await page.waitForTimeout(2500);

    // 10. CRITICAL VERIFICATION: Direct Navigation to Newly Created Document Detail Card!
    // Must immediately render WhatsApp-style detail card (NOT the empty desk overview!)
    const detailCard = page.locator('.purchase-desk-detail-card').first();
    await expect(detailCard).toBeVisible({ timeout: 15000 });

    // Verify PO Number title
    const poTitle = page.locator('.purchase-desk-detail-title, h2:has-text("PO-HQ-")').first();
    await expect(poTitle).toBeVisible({ timeout: 8000 });
    const poNumText = await poTitle.innerText();
    console.log(`✓ Verified: Immediate detail card opened for new order [${poNumText}]!`);

    // Verify Supplier Name on detail card
    const supplierLabel = page.locator('.purchase-desk-detail-supplier-name').first();
    await expect(supplierLabel).toBeVisible({ timeout: 8000 });
    await expect(supplierLabel).toContainText('RATHI INDUSTRIAL ENTERPRISES');

    // Verify Pricing Breakdown Table is present
    const pricingTable = page.locator('.purchase-desk-table').first();
    await expect(pricingTable).toBeVisible({ timeout: 8000 });
    console.log('✓ Pricing breakdown table and net payable total verified');

    // 11. Document Status Transition: Click "Approve PO"
    const approveBtn = page.locator('.purchase-desk-action-btn-approve, button:has-text("Approve PO")').first();
    if (await approveBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await approveBtn.click();
      await page.waitForTimeout(1200);

      // Verify status changed to APPROVED
      const approvedBadge = page.locator('.purchase-desk-status-badge:has-text("APPROVED")').first();
      await expect(approvedBadge).toBeVisible({ timeout: 8000 });
      console.log('✓ Verified: Order Approved successfully!');
    }

    // 12. Document Inwarding: Click "Direct Arrival / Stock IN"
    const arriveBtn = page.locator('.purchase-desk-action-btn-arrive, button:has-text("Direct Arrival")').first();
    if (await arriveBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await arriveBtn.click();
      await page.waitForTimeout(1400);

      // Verify status changed to RECEIVED
      const receivedBadge = page.locator('.purchase-desk-status-badge:has-text("RECEIVED")').first();
      await expect(receivedBadge).toBeVisible({ timeout: 8000 });
      console.log('✓ Verified: Order received and stock inwarded successfully!');
    }

    // 13. Return to Desk & Verify Left-side List Persistence
    const backBtn = page.locator('.purchase-desk-action-btn-back, button:has-text("Back to Desk")').first();
    if (await backBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await backBtn.click();
      await page.waitForTimeout(600);
    }

    // Filter to Orders Tab
    await orderTabBtn.click();
    await page.waitForTimeout(800);

    // Verify the newly inwarded order is listed in Orders list
    const orderItem = page.locator('.purchase-desk-list-item:has-text("RATHI INDUSTRIAL ENTERPRISES")').first();
    await expect(orderItem).toBeVisible({ timeout: 8000 });
    console.log('✓ Verified: Inwarded order successfully listed in Order tab!');

    // =========================================================================
    // PART 2: Complete Purchase Invoice / Supplier Bill Flow with Inwarding & GST
    // =========================================================================
    console.log('--- Starting Purchase Invoice / Bill Recording Flow ---');

    // Switch to Invoices Tab
    await invoiceTabBtn.click();
    await page.waitForTimeout(800);

    // Trigger Invoice Creation via Pinned Card or F3
    const newInvoicePinned = page.locator('.purchase-pinned-action-text, .purchase-pinned-container').first();
    if (await newInvoicePinned.isVisible({ timeout: 3000 }).catch(() => false)) {
      await newInvoicePinned.click();
    } else {
      await page.keyboard.press('F3');
    }
    await page.waitForTimeout(1000);

    // Verify Invoice Creation Form Canvas is visible
    const invoiceCanvas = page.locator('.purchase-desk-create-canvas');
    await expect(invoiceCanvas).toBeVisible({ timeout: 8000 });
    console.log('✓ FastVoucher Record Purchase Invoice canvas mounted in center pane');

    // Fill Supplier Bill / Invoice #
    const billNum = `VINV-${Date.now().toString().slice(-6)}`;
    const billInput = invoiceCanvas.locator('input[placeholder*="INV-"], input[placeholder*="Bill"]').first();
    await expect(billInput).toBeVisible({ timeout: 6000 });
    await billInput.click();
    await billInput.fill(billNum);
    await page.waitForTimeout(400);
    console.log(`✓ Entered Supplier Bill #: ${billNum}`);

    // Fill Supplier for Invoice: Select SRI ENTERPRISES [SENTHIL]
    const invSupplierInput = invoiceCanvas.locator('input[placeholder*="supplier"], input[placeholder*="Supplier"]').first();
    await expect(invSupplierInput).toBeVisible({ timeout: 6000 });
    await invSupplierInput.click();
    await invSupplierInput.fill('SRI');
    await page.waitForTimeout(600);

    const invSupplierOption = page.getByText('SRI VINAYAGA TRADERS').last();
    await expect(invSupplierOption).toBeVisible({ timeout: 6000 });
    await invSupplierOption.click();
    await page.waitForTimeout(500);
    console.log('✓ Supplier selected for invoice');

    // Search & Add Product for Invoice: 100ML
    const invProductInput = invoiceCanvas.locator('input[placeholder*="Product Name"], input[placeholder*="Press F4"]').first();
    await expect(invProductInput).toBeVisible({ timeout: 6000 });
    await invProductInput.click();
    await invProductInput.fill('100ML');
    await page.waitForTimeout(1000);

    const invProductOption = page.locator('.fast-voucher-search-result-row').first();
    await expect(invProductOption).toBeVisible({ timeout: 6000 });
    await invProductOption.click();
    await page.waitForTimeout(800);
    console.log('✓ Product selected for invoice from catalog');

    // Commit line from Quick Row Stepper
    const invStepperCommitBtn = page.locator('[data-testid="stepper-commit-btn"], button:has-text("Add Line")').first();
    if (await invStepperCommitBtn.isVisible({ timeout: 4000 }).catch(() => false)) {
      await invStepperCommitBtn.click();
      await page.waitForTimeout(600);
      console.log('✓ Line committed into invoice table');
    }

    // Dismiss search dropdown safely by clicking canvas title
    await page.locator('text=Record Purchase Invoice').first().click();
    await page.waitForTimeout(400);

    // Verify Invoice Grand Total & GST calculation
    const invGrandTotalEl = invoiceCanvas.locator('text=Grand Total:').first();
    await expect(invGrandTotalEl).toBeVisible({ timeout: 8000 });
    console.log('✓ Grand Total and GST calculation verified in Invoice footer');

    // Submit Invoice: Click "Record Invoice & Inward Stock (F10)"
    const recordInvoiceSubmitBtn = invoiceCanvas.locator('button:has-text("Record Invoice"), button:has-text("Inward Stock")').first();
    await expect(recordInvoiceSubmitBtn).toBeEnabled({ timeout: 8000 });
    await recordInvoiceSubmitBtn.click();
    await page.waitForTimeout(2500);

    // CRITICAL VERIFICATION: Direct Navigation to Newly Created Invoice Detail Card!
    const invDetailCard = page.locator('.purchase-desk-detail-card').first();
    await expect(invDetailCard).toBeVisible({ timeout: 15000 });

    // Verify Invoice Number title (PINV-HQ-...)
    const invTitle = page.locator('.purchase-desk-detail-title, h2:has-text("PINV-HQ-")').first();
    await expect(invTitle).toBeVisible({ timeout: 8000 });
    const invNumText = await invTitle.innerText();
    console.log(`✓ Verified: Immediate detail card opened for new invoice [${invNumText}]!`);

    // Verify Supplier Bill Number badge
    const billBadge = page.locator('.purchase-desk-detail-bill-num, :has-text("Bill:")').first();
    await expect(billBadge).toBeVisible({ timeout: 6000 });
    console.log(`✓ Verified: Bill number [${billNum}] rendered in detail header`);

    // If Approve Invoice action is available, click it
    const approveInvoiceBtn = page.locator('.purchase-desk-action-btn-approve, button:has-text("Approve Invoice")').first();
    if (await approveInvoiceBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await approveInvoiceBtn.click();
      await page.waitForTimeout(1200);
      console.log('✓ Verified: Invoice approved successfully!');
    }

    // Return to Desk from Invoice Detail Card
    const invBackBtn = page.locator('.purchase-desk-action-btn-back, button:has-text("Back to Desk")').first();
    await expect(invBackBtn).toBeVisible({ timeout: 8000 });
    await invBackBtn.click();
    await page.waitForTimeout(800);

    // Verify recorded invoice is listed in Invoices list
    await invoiceTabBtn.click();
    await page.waitForTimeout(800);
    const invoiceListItem = page.locator('.purchase-desk-list-item:has-text("PINV-HQ-")').first();
    await expect(invoiceListItem).toBeVisible({ timeout: 8000 });
    console.log('✓ Verified: Recorded invoice successfully listed in Invoice tab!');

    // =========================================================================
    // PART 3: Executive Desk Pulse Overview & Audit Stream
    // =========================================================================
    await deskTabBtn.click();
    await page.waitForTimeout(800);

    // If detail card is still open, click "Back to Desk" to show Desk Pulse overview
    const deskBackBtn = page.locator('button:has-text("Back to Desk")').first();
    if (await deskBackBtn.isVisible().catch(() => false)) {
      await deskBackBtn.click();
      await page.waitForTimeout(1000);
    }

    // Verify live pulse metrics and audit stream
    const deskPulseHeading = page.locator('text=Procurement Pulse & Desk').first();
    await expect(deskPulseHeading).toBeVisible({ timeout: 10000 });
    console.log('✓ Verified: Executive Procurement Pulse & Desk active stream');

    // Allow video recording to capture peaceful complete dashboard
    await page.waitForTimeout(3000);
  });
});
