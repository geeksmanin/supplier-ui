import fs from 'node:fs';
import path from 'node:path';
import { studioTest as test, expect } from './studioFixture.e2e';

const API_BASE =
  process.env.E2E_API_BASE ||
  `${process.env.E2E_API_PROTOCOL || 'http'}://${process.env.E2E_API_HOST || '127.0.0.1'}:${process.env.E2E_API_PORT || '8089'}/api/v1`;

function loadStaffCredentials() {
  const credPath = path.resolve(process.cwd(), '.e2e-creds.json');
  if (fs.existsSync(credPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(credPath, 'utf8'));
      const admin = data.actors?.admin;
      if (admin?.token) {
        return {
          token: admin.token,
          email: admin.email,
          tenantCode: admin.tenantCode || data.tenantCode,
        };
      }
    } catch (_e) {}
  }
  return {
    token: process.env.E2E_STAFF_TOKEN || '',
    email: process.env.E2E_STAFF_EMAIL || 'admin@geeksman.test',
    tenantCode: process.env.E2E_TENANT_CODE || 'platform',
  };
}

test.describe('Samwad Studio Walkthrough: Business Profile Agent', () => {
  test.setTimeout(180000);

  const creds = loadStaffCredentials();

  test.beforeEach(async ({ page }) => {
    page.on('console', (msg) => {
      console.log(`[PAGE ${msg.type()}] ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      console.log(`[PAGE ERROR] ${err.message}`);
    });

    await page.addInitScript(
      ({ tok, email, tenant, apiBase }) => {
        try {
          Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
        } catch (_e) {}
        (window as any).wails = {};

        if (tok) {
          localStorage.setItem('token', tok);
          localStorage.setItem('auth_token', tok);
        }
        localStorage.setItem('user_email', email);
        localStorage.setItem('active_tenant_code', tenant);
        localStorage.setItem('tenant_code', tenant);
        localStorage.setItem('workspace_code', tenant);
        localStorage.setItem('current_tenant_code', tenant);
        localStorage.setItem('last_used_workspace', tenant);
        localStorage.setItem('portal_override_backend_url', 'true');
        localStorage.setItem('portal_backend_url', apiBase);
        (window as any).runtimeConfig = { apiBaseUrl: apiBase };
      },
      { tok: creds.token, email: creds.email, tenant: creds.tenantCode, apiBase: API_BASE }
    );
  });

  test('Studio Video: Business Profile Manager Complete Lifecycle (Multiple Entities Creation & Updation)', async ({
    page,
    studio,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Scene 1: Workspace Discovery
    await studio.caption('Samwad Staff Portal: Business Profile Manager Agent');
    await page.goto('/#/?channel=agent-business-profile-manager');
    await page.waitForLoadState('domcontentloaded');

    const header = page.locator('text=Business Profile Manager').first();
    await expect(header).toBeVisible({ timeout: 30000 });
    await studio.pause(600);

    // Scene 2: Staff Creation of Business #1
    await studio.caption('Onboarding Entity #1: Bharat Logistics Solutions Pvt Ltd');
    const onboardBtn = page
      .locator('#pinned-onboard-business-btn, button:has-text("Onboard New Business")')
      .first();
    await expect(onboardBtn).toContainText('Onboard New Business');
    await studio.click(onboardBtn, 500);

    const manualCard = page.locator('#tax-mode-manual-card');
    await expect(manualCard).toBeVisible({ timeout: 10000 });
    await studio.click(manualCard, 400);

    await studio.caption('Entering Legal Identity for Bharat Logistics');
    const form = page.locator('#quick-gst-onboarding-form');
    await expect(form).toBeVisible();

    const stamp1 = Date.now().toString().slice(-4);
    const org1Name = `Bharat Logistics ${stamp1} Pvt Ltd`;
    const nameInput = form.locator('input[placeholder*="Swastik Associates"]').first();
    await expect(nameInput).toBeVisible();
    await studio.fill(nameInput, org1Name, 300);
    await expect(nameInput).toHaveValue(org1Name);

    const addrInput = page.locator('input[placeholder*="General Managers Office"]').first();
    await expect(addrInput).toBeVisible();
    await studio.fill(addrInput, 'Freight Terminal 3, Port Area', 200);

    const pinInput = page.locator('input[placeholder="e.g. 400001"]').first();
    await expect(pinInput).toBeVisible();
    await studio.fill(pinInput, '400001', 200);

    const cityInput = page.locator('input[placeholder="e.g. Mumbai"]').first();
    await expect(cityInput).toBeVisible();
    await studio.fill(cityInput, 'Mumbai', 200);

    const contactInput = page.locator('input[placeholder="e.g. Priya Sharma"]').first();
    await expect(contactInput).toBeVisible();
    await studio.fill(contactInput, 'Rajesh Verma', 200);

    await studio.caption('Submitting Entity via Staff-Scoped API Adapter');
    const submitBtn = page.locator('#quick-gst-submit-btn');
    await expect(submitBtn).toBeEnabled();
    await studio.click(submitBtn, 1200);

    await expect(page.locator('body')).toContainText(org1Name, { timeout: 15000 });
    await studio.pause(700);

    // Scene 3: Staff Creation of Business #2 (Multiple Entities)
    await studio.caption('Onboarding Entity #2: Shiv Shakti Pharma Distributors');
    const onboardBtn2 = page
      .locator('#pinned-onboard-business-btn, button:has-text("Onboard New Business")')
      .first();
    await studio.click(onboardBtn2, 500);

    const manualCard2 = page.locator('#tax-mode-manual-card');
    await expect(manualCard2).toBeVisible({ timeout: 10000 });
    await studio.click(manualCard2, 400);

    const stamp2 = (Date.now() + 1).toString().slice(-4);
    const org2Name = `Shiv Shakti Pharma ${stamp2}`;
    await studio.caption('Entering Identity Details for Shiv Shakti Pharma');
    const nameInput2 = page.locator('#quick-gst-onboarding-form input[placeholder*="Swastik Associates"]').first();
    await expect(nameInput2).toBeVisible();
    await studio.fill(nameInput2, org2Name, 300);
    await expect(nameInput2).toHaveValue(org2Name);

    const submitBtn2 = page.locator('#quick-gst-submit-btn');
    await expect(submitBtn2).toBeEnabled();
    await studio.click(submitBtn2, 1200);

    await studio.caption('Asserting Multiple Entities Registered in Staff Directory');
    await expect(page.locator('body')).toContainText(org1Name, { timeout: 15000 });
    await expect(page.locator('body')).toContainText(org2Name, { timeout: 15000 });
    await studio.pause(800);

    // Scene 4: Concierge Stream Inspection & Switching
    await studio.caption('Inspecting Business Profile Stream & Enterprise Cards');
    const org1Item = page.locator('.profile-list-item', { hasText: org1Name }).first();
    await studio.click(org1Item, 600);
    await expect(page.locator('body')).toContainText(org1Name);

    const org2Item = page.locator('.profile-list-item', { hasText: org2Name }).first();
    await studio.click(org2Item, 600);
    await expect(page.locator('body')).toContainText(org2Name);

    // Scene 5: Staff Updation of Business #1
    await studio.caption('Updation Flow: Modifying Bharat Logistics via Staff Adapter');
    await studio.click(org1Item, 500);
    await org1Item.dispatchEvent('click').catch(() => {});
    await expect(page.locator('body')).toContainText(org1Name);

    const editBtn = page.locator('#btn-update-organisation, button:has-text("Edit")').first();
    await expect(editBtn).toBeVisible({ timeout: 10000 });
    await studio.click(editBtn, 400);

    const editHeading = page.locator('h2:has-text("Edit Business Profile"), .onboarding-title').filter({ hasText: 'Edit Business Profile' }).first();
    await expect(editHeading).toBeVisible({ timeout: 10000 });

    const editNameInput = page.locator('#quick-gst-onboarding-form input[placeholder*="Swastik Associates"]').first();
    await expect(editNameInput).toBeVisible({ timeout: 10000 });
    await expect(editNameInput).toHaveValue(org1Name);

    const updatedOrg1Name = `${org1Name} Global`;
    await studio.caption('Saving Updated Organization Details via Staff PUT Endpoint');
    await studio.fill(editNameInput, updatedOrg1Name, 300);
    await expect(editNameInput).toHaveValue(updatedOrg1Name);

    const saveEditBtn = page.locator('#quick-gst-submit-btn, button:has-text("Save Changes")').first();
    await studio.click(saveEditBtn, 1200);

    await expect(page.locator('body')).toContainText(updatedOrg1Name, { timeout: 15000 });
    await studio.pause(700);

    // Scene 6: Reload Persistence
    await studio.caption('Verifying Real-Backend Persistence Across Reload');
    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('body')).toContainText(updatedOrg1Name);
    await expect(page.locator('body')).toContainText(org2Name);
    await studio.pause(800);

    // Scene 7: Mobile Viewport Walkthrough (390x844)
    await studio.caption('Mobile Staff Experience: Directory, Badges & Drill-down');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#/samwad/agent/business-profile-manager');
    await page.waitForLoadState('domcontentloaded');

    const mobileSearch = page.locator('input[placeholder*="Search"]').first();
    await studio.fill(mobileSearch, 'Global', 250);
    await expect(page.locator('body')).toContainText(updatedOrg1Name);
    await mobileSearch.clear();

    const mobileFirstOrg = page.locator('.profile-list-item, .business-card-item, .profile-directory-item, [role="button"]:has-text("Global")').first();
    await expect(mobileFirstOrg).toBeVisible({ timeout: 10000 });
    await studio.click(mobileFirstOrg, 600);

    await studio.caption('Samwad Business Profile Manager Walkthrough Complete: 100% Verified');
    await studio.pause(1000);
  });
});
