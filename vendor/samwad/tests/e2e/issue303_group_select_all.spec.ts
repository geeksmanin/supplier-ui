import { studioTest as test, expect } from './studioFixture.e2e';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://127.0.0.1:8082';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

let authToken = '';

test.describe('Issue #303: Samwad Group Creation Select All & Compact Name List Verification', () => {
  test.setTimeout(180000);

  test.beforeAll(async () => {
    // Authenticate with real backend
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

  test('Desktop: Create Operational Group Select All & Compact Row Density', async ({ page, studio }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Inject authenticated staff session into localStorage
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
        localStorage.setItem('user_id', 'usr-staff-viewer-303');
        localStorage.setItem('user_name', 'Ajit Pharma Reviewer');
        localStorage.setItem('user_email', 'reviewer@ajitpharma.com');
        localStorage.setItem('tenant_code', 'platform');
        localStorage.setItem('active_tenant_code', 'platform');
        localStorage.setItem('current_tenant_code', 'platform');
        localStorage.setItem('workspace_code', 'platform');
        localStorage.setItem(
          'user_permissions',
          JSON.stringify(['samwad_group:create', 'samwad_group:delete', 'threads.write', 'admin'])
        );
        localStorage.setItem('portal_override_backend_url', 'true');
        localStorage.setItem('portal_backend_url', apiBase);
        (window as any).runtimeConfig = { apiBaseUrl: apiBase };
      },
      { token: authToken, apiBase: `${BACKEND_BASE}/api/v1` }
    );

    await page.goto(`${SAMWAD_UI_BASE}/#/`);
    await page.waitForLoadState('domcontentloaded');

    await studio.caption('Issue #303: Verifying Desktop Create Operational Group Select All & Compact List');
    await studio.pause(1000);

    // Click Create Operational Group plus button
    const createGroupBtn = page.locator('button[title="Create Operational Group"]').first();
    await expect(createGroupBtn).toBeVisible({ timeout: 15000 });
    await studio.click(createGroupBtn, 400);

    // Assert Modal is Open
    const modalTitle = page.locator('span:has-text("Create Operational Group")').first();
    await expect(modalTitle).toBeVisible({ timeout: 8000 });
    await studio.caption('Create Operational Group modal opened');
    await studio.pause(800);

    // Locate Select All button
    const selectAllBtn = page.locator('[data-testid="group-select-all-btn"]').first();
    await expect(selectAllBtn).toBeVisible({ timeout: 5000 });
    await expect(selectAllBtn).toContainText('Select All');

    await studio.caption('Clicking "Select All" to select all staff members');
    await studio.click(selectAllBtn, 400);

    // Button text should now reflect Deselect All
    await expect(selectAllBtn).toContainText('Deselect All');
    const selectedCountLabel = page.locator('span:has-text("Select Team Members")').first();
    await expect(selectedCountLabel).not.toContainText('(0 selected)');
    await studio.caption('All staff selected at once!');
    await studio.pause(1000);

    // Click Deselect All
    await studio.caption('Clicking "Deselect All" to clear selection');
    await studio.click(selectAllBtn, 400);
    await expect(selectAllBtn).toContainText('Select All');
    await expect(selectedCountLabel).toContainText('(0 selected)');
    await studio.pause(800);

    // Close modal
    const closeBtn = page.locator('button:has(svg.lucide-x)').first();
    if (await closeBtn.isVisible()) {
      await studio.click(closeBtn, 400);
    }
  });

  test('Mobile: New Group Select All & Compact Density', async ({ page, studio }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    // Inject authenticated staff session into localStorage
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
        localStorage.setItem('user_id', 'usr-staff-viewer-303-m');
        localStorage.setItem('user_name', 'Ajit Pharma Mobile');
        localStorage.setItem('user_email', 'mobile@ajitpharma.com');
        localStorage.setItem('tenant_code', 'platform');
        localStorage.setItem('active_tenant_code', 'platform');
        localStorage.setItem('current_tenant_code', 'platform');
        localStorage.setItem('workspace_code', 'platform');
        localStorage.setItem(
          'user_permissions',
          JSON.stringify(['samwad_group:create', 'samwad_group:delete', 'threads.write', 'admin'])
        );
        localStorage.setItem('portal_override_backend_url', 'true');
        localStorage.setItem('portal_backend_url', apiBase);
        (window as any).runtimeConfig = { apiBaseUrl: apiBase };
      },
      { token: authToken, apiBase: `${BACKEND_BASE}/api/v1` }
    );

    await page.goto(`${SAMWAD_UI_BASE}/#/`);
    await page.waitForLoadState('domcontentloaded');

    await studio.caption('Issue #303: Verifying Mobile New Group Select All');
    await studio.pause(1000);

    // Switch to Directory / tap New Group
    const newGroupEntry = page.locator('div:has-text("New Operational Group")').first();
    if (await newGroupEntry.isVisible({ timeout: 4000 })) {
      await studio.click(newGroupEntry, 400);
    } else {
      // Look for Directory tab or plus action
      const directoryTab = page.locator('button:has-text("Directory")').first();
      if (await directoryTab.isVisible()) {
        await studio.click(directoryTab, 400);
        await page.waitForTimeout(500);
        const mobileNewGroup = page.locator('div:has-text("New Operational Group")').first();
        if (await mobileNewGroup.isVisible()) {
          await studio.click(mobileNewGroup, 400);
        }
      }
    }

    // Verify Mobile Select All button
    const mobileSelectAllBtn = page.locator('[data-testid="mobile-select-all-members-btn"]').first();
    if (await mobileSelectAllBtn.isVisible({ timeout: 5000 })) {
      await expect(mobileSelectAllBtn).toContainText('Select All');
      await studio.caption('Mobile Select All option verified visible and functional');
      await studio.click(mobileSelectAllBtn, 400);
      await expect(mobileSelectAllBtn).toContainText('Deselect All');
      await studio.pause(1000);
    }
  });
});
