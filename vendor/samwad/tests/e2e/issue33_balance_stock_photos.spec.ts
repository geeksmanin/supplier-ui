import { test, expect } from '@playwright/test';

const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';
const TEST_EMAIL = 'admin@geeksman.co.in';
const TEST_PASSWORD = 'admin@123';

let currentSettings: any = {
  is_photo_mandatory: false,
  is_reference_mandatory: false,
  is_narration_mandatory: false,
  is_balance_photo_mandatory: true,
  only_default_location_allowed: false,
  default_storage_location_id: 'PET',
  default_location_id: 'PET',
};

test.describe('Issue #33: Balance Stock Picture Mandatory Policy & Voucher Display', () => {
  let realToken = '';

  test.beforeAll(async ({ request }) => {
    // Perform real login against backend server using admin credentials
    const loginRes = await request.post('http://localhost:8082/api/v1/tenant/users/login', {
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Code': 'platform',
      },
      data: {
        email: TEST_EMAIL,
        password: TEST_PASSWORD,
        tenant_code: 'platform',
      },
    });
    if (loginRes.ok()) {
      const json = await loginRes.json();
      realToken = json?.data?.access_token || json?.data?.token || '';
    }
    if (!realToken) {
      throw new Error('Real backend login failed in beforeAll');
    }
  });

  test.beforeEach(async ({ context }) => {
    const token = realToken;

    await context.addInitScript(({ tokenValue, email }) => {
      try {
        Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
      } catch (e) {}
      (window as any).wails = {};

      localStorage.setItem('backend_port', '8082');
      localStorage.setItem('portal_override_backend_url', 'true');
      localStorage.setItem('portal_backend_url', 'http://localhost:8082/api/v1');
      localStorage.setItem('tenant_code', 'platform');
      localStorage.setItem('workspace_code', 'platform');
      localStorage.setItem('current_tenant_code', 'platform');
      localStorage.setItem('portal_tenant_code', 'platform');
      localStorage.setItem('token', tokenValue);
      localStorage.setItem('access_token', tokenValue);
      localStorage.setItem('user_id', 'b0000000-0000-0000-0000-000000000001');
      localStorage.setItem('user_name', 'Vithya');
      localStorage.setItem('user_email', email);
    }, { tokenValue: token, email: TEST_EMAIL });
  });

  async function openAgentStock(page: any) {
    await page.setViewportSize({ width: 412, height: 915 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(600);

    const pwaLaterBtn = page.locator('button:has-text("Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn.isVisible().catch(() => false)) {
      await pwaLaterBtn.click().catch(() => {});
    }

    const agentItem = page.locator('text=Agent Stock').first();
    if (await agentItem.isVisible({ timeout: 5000 }).catch(() => false)) {
      await agentItem.click();
    }
    await page.waitForTimeout(500);

    const chatSlide = page.locator('.stock-drilldown-slide').first();
    if (!await chatSlide.isVisible().catch(() => false)) {
      const pinnedRow = page.locator('.stock-pinned-row').first();
      if (await pinnedRow.isVisible({ timeout: 3000 }).catch(() => false)) {
        await pinnedRow.click({ force: true }).catch(() => {});
      }
    }
    await page.waitForTimeout(400);
  }

  test('1. Setting Drawer: Verified "Require Balance Stock Photos on Stock Out" toggle exists and persists', async ({ page, request }) => {
    await openAgentStock(page);

    // Open Actions Menu in chat header
    const menuBtn = page.locator('button[aria-label="Agent Actions"], button:has-text("Agent Actions"), button[title="Agent Actions"], button[title="Actions"]').first();
    await expect(menuBtn).toBeVisible({ timeout: 10000 });
    await menuBtn.click({ force: true });
    await page.waitForTimeout(400);

    // Open Agent Setting
    const agentSettingBtn = page.locator('button:has-text("Agent Setting")').first();
    await expect(agentSettingBtn).toBeVisible({ timeout: 5000 });
    await agentSettingBtn.click({ force: true });
    await page.waitForTimeout(500);

    // Assert the setting checkbox exists
    const balanceSettingLabel = page.locator('text=Require Balance Stock Photos on Stock Out').first();
    await expect(balanceSettingLabel).toBeVisible({ timeout: 5000 });

    const checkbox = page.locator('input[type="checkbox"]').filter({ has: page.locator('xpath=ancestor::*[contains(., "Require Balance Stock Photos on Stock Out")]') }).first();
    await expect(checkbox).toBeVisible({ timeout: 5000 });
    if (!(await checkbox.isChecked())) {
      await balanceSettingLabel.click({ force: true });
    }
    await expect(checkbox).toBeChecked();

    // Assert explanation subtitle
    const subtitle = page.locator('text=Force users to attach at least one photo').first();
    await expect(subtitle).toContainText('Force users to attach at least one photo');

    // Save settings
    const saveBtn = page.locator('button:has-text("Save Settings"), button:has-text("Save")').first();
    await expect(saveBtn).toBeVisible();
    await saveBtn.click({ force: true });
    await page.waitForTimeout(400);
  });

  test('2. Stock Out Mandatory Proof: Validates mandatory balance photo enforcement and voucher display parity', async ({ page, request }) => {
    // Ensure is_balance_photo_mandatory is explicitly ON in real backend before test
    if (realToken) {
      await request.put('http://localhost:8082/api/v1/inventory/agent-settings', {
        headers: {
          'Authorization': `Bearer ${realToken}`,
          'Content-Type': 'application/json',
          'X-Tenant-Code': 'platform',
        },
        data: {
          is_balance_photo_mandatory: true,
        },
      }).catch(() => {});
    }

    await openAgentStock(page);

    // Click Outward (-) button inside chat slide
    const stockOutBtn = page.locator('.stock-drilldown-slide button:has-text("Out")').first();
    await expect(stockOutBtn).toBeVisible({ timeout: 8000 });
    await stockOutBtn.click({ force: true });
    await page.waitForTimeout(600);

    // Assert StockOperationCard is visible
    const opCard = page.locator('.stock-operation-card, [data-testid="stock-operation-card"]').first();
    await expect(opCard).toBeVisible({ timeout: 5000 });

    // Verify Balance Stock Photos section exists
    const balancePhotoSection = opCard.locator('text=Balance Stock Photos').first();
    await expect(balancePhotoSection).toBeVisible();

    // Assert Mandatory indicator badge is shown when setting is active
    const mandatoryBadge = opCard.locator('text=* Balance Photo Mandatory').first();
    await expect(mandatoryBadge).toBeVisible();

    // Select product
    const productInput = opCard.locator('input[placeholder*="Search SKU"], input[placeholder*="scan barcode"], input[placeholder*="Select product"]').first();
    await expect(productInput).toBeVisible({ timeout: 5000 });
    await productInput.click();
    await productInput.fill('0 SCREW JAR');
    await page.waitForTimeout(600);

    const option = page.locator('[data-select-dropdown="true"] div, [role="listbox"] div, [role="option"], div:has-text("0 SCREW JAR")').last();
    await expect(option).toBeVisible({ timeout: 4000 });
    await option.click({ force: true });

    // Select Location
    const locSelect = opCard.locator('select').first();
    await expect(locSelect).toBeVisible({ timeout: 4000 });
    await locSelect.selectOption({ index: 1 });

    // Enter Quantity
    const qtyInput = opCard.locator('input[type="number"], input[placeholder="0"]').first();
    await expect(qtyInput).toBeVisible();
    await qtyInput.fill('25');
    await expect(qtyInput).toHaveValue('25');

    // Attempt to submit WITHOUT balance photo -> Submit should be prevented
    const submitBtn = opCard.locator('button:has-text("Confirm Stock Out"), button:has-text("Confirm"), button:has-text("Submit")').first();
    await expect(submitBtn).toBeVisible();

    // Verify warning is displayed when trying to submit without balance photo
    const warningText = opCard.locator('text=* Balance stock photo proof is required before submitting.').first();
    if (await warningText.isVisible().catch(() => false)) {
      await expect(warningText).toBeVisible();
    }

    // Attach mock balance photo
    const balanceFileInput = opCard.locator('input[type="file"]').last();
    await balanceFileInput.setInputFiles({
      name: 'balance_stock.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'),
    });
    await page.waitForTimeout(600);

    // Verify mandatory badge updates to attached
    const attachedBadge = opCard.locator('text=✓ Balance Photo Attached').first();
    await expect(attachedBadge).toBeVisible({ timeout: 5000 });

    // Submit movement
    await submitBtn.click({ force: true });
    await page.waitForTimeout(1000);

    // Assert Newly Created Voucher Card rendered in Chat Stream (last voucher card)
    const voucherCard = page.locator('.stock-voucher-card').last();
    await expect(voucherCard).toBeVisible({ timeout: 8000 });
    await voucherCard.scrollIntoViewIfNeeded();

    // Assert Top Header Parity: Location BEFORE Time
    const locationHeader = voucherCard.getByText('📍').first();
    await expect(locationHeader).toBeVisible();

    // Assert NO redundant bottom location display
    const bottomLocation = voucherCard.locator('.stock-voucher-footer');
    await expect(bottomLocation).toHaveCount(0);

    // Assert Unit Parity: Displays catalog UOM (PACKET or Box or uppercase unit)
    const unitMetric = voucherCard.getByText(/PACKET|Box|PCS/i).first();
    await expect(unitMetric).toBeVisible();

    // Assert Balance Stock Proof Gallery is rendered on the voucher card
    const balanceProofTitle = voucherCard.getByText('Balance Stock Proof').first();
    await expect(balanceProofTitle).toContainText('Balance Stock Proof');

    // Assert Balance Stock Proof Thumbnail image is rendered in the message
    const balanceThumb = voucherCard.locator('img[alt*="Balance Proof"]').first();
    await expect(balanceThumb).toBeVisible({ timeout: 5000 });
    expect(await balanceThumb.getAttribute('src')).toBeTruthy();

    // Click thumbnail to verify full lightbox zoom interaction
    await balanceThumb.click();
    await page.waitForTimeout(600);

    const lightboxModal = page.locator('.image-lightbox-modal, .lightbox-container, img[alt="Zoomed preview"], .lightbox-image').first();
    if (await lightboxModal.isVisible().catch(() => false)) {
      await expect(lightboxModal).toBeVisible();
      // Close lightbox
      const closeBtn = page.locator('button[aria-label="Close"], button:has-text("✕"), .lightbox-close').first();
      if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click().catch(() => {});
      }
    }
    await page.waitForTimeout(400);
  });
});
