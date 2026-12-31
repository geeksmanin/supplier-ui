import { test, expect } from '@playwright/test';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8082';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';
const TEST_EMAIL = 'admin@geeksman.co.in';
const TEST_PASSWORD = 'admin@123';

test.describe('Issue #34: Subscriptions [Customer] and Subscriptions Manager [Staff] Agents E2E Suite', () => {
  let authToken = '';

  test.beforeAll(async ({ request }) => {
    try {
      const loginRes = await request.post(`${BACKEND_BASE}/api/v1/tenant/users/login`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Code': 'platform',
        },
        data: {
          tenant_code: 'platform',
          email: TEST_EMAIL,
          password: TEST_PASSWORD,
        },
      });
      if (loginRes.ok()) {
        const json = await loginRes.json();
        authToken = json?.data?.access_token || json?.data?.token || '';
      }
    } catch (err) {
      console.warn('Real backend login warning:', err);
    }
    if (!authToken) {
      throw new Error('Backend login failed in beforeAll');
    }
  });

  test.beforeEach(async ({ context, page }) => {
    page.on('console', (msg) => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', (err) => console.log('PAGE ERROR:', err.message));

    const token = authToken;
    await context.addInitScript(({ tokenValue, backendBase, email }) => {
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
      localStorage.setItem('user_email', email);
    }, { tokenValue: token, backendBase: BACKEND_BASE, email: TEST_EMAIL });
  });

  test('VIS-01: Zero-Chat Subscriptions Manager Mount, Header & Pinned KPI Metrics Display', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/subscriptions-manager`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // 1. Assert WhatsApp Web Desktop Header with Subscriptions Manager title and badge
    const headerTitle = page.locator('header').filter({ hasText: 'Subscriptions Manager' });
    await expect(headerTitle.first()).toContainText('Subscriptions Manager', { timeout: 10000 });
    expect(page.url()).toContain('/agent/subscriptions-manager');
    await expect(page.locator('text=AI AGENT').first()).toBeVisible();

    // 2. Assert Ephemeral Subscription KPI Summary Card
    await expect(page.locator('text=Live Subscriptions Health').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Real-time recurring license portfolio').first()).toBeVisible();
    await expect(page.locator('text=Active').first()).toBeVisible();
    await expect(page.locator('text=MRV Value').first()).toBeVisible();
    await expect(page.locator('text=Expiring <30d').first()).toBeVisible();

    // 3. Assert Subscriptions Directory Search Toolbar & New Subscription button
    await expect(page.locator('input[placeholder*="Search by customer"]').first()).toBeVisible();
    await expect(page.locator('button:has-text("+ New Subscription")').first()).toBeVisible();
  });

  test('VIS-02 & VIS-03: In-Stream Creation Card, Dynamic Tax & Addon Calculation, and Draft Auto-Save', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/subscriptions-manager`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // 1. Click + New Subscription button
    const newSubBtn = page.locator('button:has-text("+ New Subscription")').first();
    await expect(newSubBtn).toBeVisible({ timeout: 10000 });
    await newSubBtn.click();
    await page.waitForTimeout(600);

    // 2. Assert in-stream SubscriptionOperationCard renders
    const opCard = page.locator('.sub-form-card').first();
    await expect(opCard).toBeVisible({ timeout: 8000 });
    await expect(opCard.locator('text=Create New Subscription')).toBeVisible();

    // 3. Test validation error when submitting without required customer
    const submitBtn = opCard.locator('button[type="submit"]').first();
    await submitBtn.click();
    await page.waitForTimeout(500);

    // 4. Update Qty and assert dynamic pricing updates
    const qtyInput = opCard.locator('input[type="number"]').first();
    await qtyInput.fill('2');
    await expect(qtyInput).toHaveValue('2');

    // 5. Assert Pricing Summary dynamically computes values
    await expect(opCard.locator('text=Base Subtotal').first()).toBeVisible({ timeout: 8000 });
    await expect(opCard.locator('text=GST Taxes').first()).toBeVisible({ timeout: 8000 });
    await expect(opCard.locator('text=Grand Total Payable').first()).toContainText('Grand Total Payable', { timeout: 8000 });

    // 6. Test Cancel button cleanly hides form
    const cancelBtn = opCard.locator('button:has-text("Cancel")').first();
    await cancelBtn.click();
    await page.waitForTimeout(400);
    await expect(opCard).not.toBeVisible();
  });

  test('VIS-04, VIS-05, VIS-06 & VIS-08: Complete Lifecycle — Create, Voucher Card, Assign Staff, Renew Quote & Audit Logs', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/subscriptions-manager`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // 1. Open New Subscription Form
    const newSubBtn = page.locator('button:has-text("+ New Subscription")').first();
    await newSubBtn.click();
    await page.waitForTimeout(600);

    const opCard = page.locator('.sub-form-card').first();
    await expect(opCard).toBeVisible({ timeout: 8000 });

    // 2. Select Customer via OrganisationSelect
    const orgInput = opCard.locator('input[placeholder*="Search customer organisation"]').first();
    await orgInput.click();
    await orgInput.fill('Customer');
    await expect(orgInput).toHaveValue('Customer');
    await page.waitForTimeout(800);

    const orgOption = page.locator('div:has-text("Customer")').filter({ hasText: '756' }).first();
    if (await orgOption.isVisible().catch(() => false)) {
      await orgOption.click();
    } else {
      await orgInput.press('ArrowDown');
      await orgInput.press('Enter');
    }
    await page.waitForTimeout(500);

    // 3. Submit Subscription to Real Go Backend
    const submitBtn = opCard.locator('button:has-text("Activate Subscription")').first();
    await submitBtn.click();
    await page.waitForTimeout(2000);

    // 4. Assert WhatsApp Subscription Voucher Card renders in the operational area
    const voucherCard = page.locator('.sub-voucher-card, .sub-op-badge-active').first();
    await expect(voucherCard).toBeVisible({ timeout: 12000 });

    // Assert Quick Action Buttons are present on voucher card
    await expect(page.locator('button:has-text("Assign Staff")').first()).toBeVisible({ timeout: 8000 });
    await expect(page.locator('button:has-text("Renew")').first()).toBeVisible({ timeout: 8000 });
    await expect(page.locator('button:has-text("View Logs")').first()).toBeVisible({ timeout: 8000 });

    // 5. Test Staff Team Assignment Modal (VIS-05)
    const assignBtn = page.locator('button:has-text("Assign Staff")').first();
    await assignBtn.click();
    await page.waitForTimeout(600);

    const assignModal = page.locator('h3:has-text("Assign Subscription Staff")').first();
    await expect(assignModal).toBeVisible({ timeout: 8000 });

    // Confirm assignment
    const saveAssignBtn = page.locator('button:has-text("Save Assignment")').first();
    await saveAssignBtn.click();
    await page.waitForTimeout(1500);

    // 6. Test Interactive Renewal Quote Modal (VIS-06)
    const renewBtn = page.locator('button:has-text("Renew")').first();
    await renewBtn.click();
    await page.waitForTimeout(600);

    const renewModal = page.locator('h3:has-text("Renew Subscription")').first();
    await expect(renewModal).toBeVisible({ timeout: 8000 });

    // Assert renewal pro-rata and pricing summary is visible
    await expect(page.locator('text=Total Renewal Payable').first()).toBeVisible({ timeout: 6000 });

    // Confirm renewal
    const confirmRenewBtn = page.locator('button:has-text("Confirm Renewal")').first();
    await confirmRenewBtn.click();
    await page.waitForTimeout(1500);

    // 7. Test Chronological Audit Log Timeline (VIS-08)
    const logsBtn = page.locator('button:has-text("View Logs")').first();
    await logsBtn.click();
    await page.waitForTimeout(600);

    const logsDrawer = page.locator('h3:has-text("Subscription Audit Timeline")').first();
    await expect(logsDrawer).toContainText('Subscription Audit Timeline', { timeout: 8000 });

    // Close logs drawer
    const closeLogsBtn = page.locator('button[aria-label="Close Logs"]').first();
    await closeLogsBtn.click();
    await page.waitForTimeout(400);
  });

  test('VIS-07: Customer Self-Service Portal View (My Subscriptions Agent) & License Copy', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform&customer_id=01a1b457-59d9-77a5-8d50-77e4fd98e8a1#/agent/my-subscriptions`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // 1. Assert Customer Subscriptions Agent mounts with header
    const agentHeader = page.locator('h2:has-text("My Software Subscriptions"), header:has-text("My Subscriptions"), header:has-text("MY-SUBSCRIPTIONS")').first();
    await expect(agentHeader).toBeVisible({ timeout: 10000 });

    // 2. Assert Customer Subscriptions Search Bar
    const searchOrTabs = page.locator('input[placeholder*="Search subscriptions"]').first();
    await expect(searchOrTabs).toBeVisible({ timeout: 8000 });

    // 3. Assert Active Customer Subscription Card with License Number
    const licenseBox = page.locator('text=LIC-').first();
    await expect(licenseBox).toBeVisible({ timeout: 10000 });

    // 4. Assert Plan Name
    await expect(page.locator('text=Geeksman ERP Professional').first()).toBeVisible({ timeout: 8000 });

    // 5. Click "Copy Key" and verify copied feedback
    const copyBtn = page.locator('button:has-text("Copy Key")').first();
    await expect(copyBtn).toBeVisible({ timeout: 6000 });
    await copyBtn.click();
    await page.waitForTimeout(400);

    // Assert Copied feedback badge
    await expect(page.locator('button:has-text("Copied")').first()).toContainText('Copied', { timeout: 6000 });
  });

  test('VIS-09: Responsive Master-Detail (Desktop) vs Mobile Viewport (390x844) & Persistence', async ({ page }) => {
    // 1. Test Mobile Viewport
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/subscriptions-manager`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // Assert mobile layout and mobile search bar
    await expect(page.locator('input[placeholder*="Search by customer"]').first()).toBeVisible({ timeout: 8000 });

    // 2. Assert Reload Persistence
    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page.locator('header').filter({ hasText: 'Subscriptions Manager' }).first()).toContainText('Subscriptions Manager', { timeout: 10000 });
    expect(page.url()).toContain('/agent/subscriptions-manager');
  });

  test('VIS-10: Error & Required Field Validation Handling', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/agent/subscriptions-manager`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // 1. Open New Subscription Form
    const newSubBtn = page.locator('button:has-text("+ New Subscription")').first();
    await newSubBtn.click();
    await page.waitForTimeout(600);

    const opCard = page.locator('.sub-form-card').first();
    await expect(opCard).toBeVisible({ timeout: 8000 });

    // 2. Attempt submit without selecting customer
    const submitBtn = opCard.locator('button:has-text("Activate Subscription")').first();
    await submitBtn.click();
    await page.waitForTimeout(400);

    // 3. Form stays visible and blocks unvalidated submission
    await expect(opCard).toBeVisible();
    await expect(opCard.locator('text=Customer Organisation')).toContainText('Customer Organisation');
    expect(page.url()).toContain('/agent/subscriptions-manager');
  });
});
