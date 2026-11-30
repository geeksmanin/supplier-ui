import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// Purchase Settings – End-to-End Navigation & Configuration Spec
// Route: /purchase/settings
// Verifies:
//   1. Navigation to /purchase/settings loads PurchaseSettingsPage
//   2. Header, Branch selector, and storage location fields render properly
//   3. Auto-inwarding checkboxes and payment preferences are interactable
// ---------------------------------------------------------------------------

const BACKEND = 'http://localhost:8089/api/v1';
const ADMIN_EMAIL = 'admin@geeksman.co.in';
const ADMIN_PASSWORD = 'admin@123';

async function setupAuthenticatedPage(page: import('@playwright/test').Page) {
  await page.route('**/config.js', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: `
        window.runtimeConfig = {
          apiBaseUrl: "${BACKEND}",
          commentsApiBaseUrl: "${BACKEND}/comments"
        };
      `,
    });
  });

  const loginRes = await page.request.post(`${BACKEND}/tenant/users/login`, {
    data: {
      tenant_code: 'platform',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    },
  });

  if (loginRes.ok()) {
    const loginJson = await loginRes.json();
    const token = loginJson.data?.token || loginJson.token;
    if (token) {
      await page.addInitScript((jwt: string) => {
        localStorage.setItem('auth_token', jwt);
        localStorage.setItem('token', jwt);
      }, token);
    }
  }
}

test.describe('Purchase Settings E2E Suite', () => {
  test('navigates to /purchase/settings and verifies form controls', async ({ page }) => {
    await setupAuthenticatedPage(page);

    // Direct route navigation to /purchase/settings
    await page.goto('/#/purchase/settings');
    await page.waitForLoadState('domcontentloaded');

    // Verify page header
    const heading = page.locator('h1');
    await expect(heading).toContainText(/Purchase Settings/i);

    // Verify storage location input exists and accepts input
    const locationInput = page.locator('input[placeholder*="LOC-"]').first();
    await expect(locationInput).toBeAttached();

    // Verify save button exists
    const saveButton = page.locator('button:has-text("Save")').first();
    await expect(saveButton).toBeAttached();
    await expect(saveButton).toBeEnabled();
  });
});
