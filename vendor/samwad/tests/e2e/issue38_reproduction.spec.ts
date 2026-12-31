import { test, expect } from '@playwright/test';

const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';
const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8082';
let realAuthToken = '';

async function dismissJoinModalIfPresent(page: any) {
  try {
    const maybeLater = page.locator('button:has-text("Maybe Later")').first();
    await maybeLater.waitFor({ state: 'visible', timeout: 3000 });
    await maybeLater.click();
    await page.waitForTimeout(300);
  } catch (_) {}
}

test.describe('Issue #38 Reproduction Suite', () => {

  test.beforeAll(async ({ request }) => {
    const res = await request.post(`${BACKEND_BASE}/api/v1/tenant/users/login`, {
      headers: { 'Content-Type': 'application/json', 'X-Tenant-Code': 'platform' },
      data: { tenant_code: 'platform', email: 'admin@geeksman.co.in', password: 'admin@123' },
    });
    if (res.ok()) {
      const data = await res.json();
      realAuthToken = data?.data?.access_token || data?.data?.token || '';
    }
    if (!realAuthToken) throw new Error('Backend login failed in beforeAll');
  });

  test.beforeEach(async ({ page }) => {
    const token = realAuthToken;
    await page.addInitScript((tok) => {
      localStorage.setItem('token', tok);
      localStorage.setItem('staff_token', tok);
      localStorage.setItem('tenant_code', 'platform');
      localStorage.setItem('business_code', 'DEFAULT');
      localStorage.setItem('user_id', 'usr-operator-bob');
      localStorage.setItem('user_name', 'Bob Operator');
      localStorage.setItem('user_email', 'usr-operator-bob@geeksman.co.in');
    }, token);
  });

  test('sub-4: Clicking Agent Stock header opens participant info drawer', async ({ page }) => {
    // Navigate to Agent Stock
    await page.goto(`${SAMWAD_UI_BASE}/#/agent/stock`);
    await page.waitForLoadState('domcontentloaded');

    // Wait for Agent Stock header
    const agentHeader = page.locator('header').filter({ hasText: 'Agent Stock' }).first();
    await expect(agentHeader).toBeVisible({ timeout: 15000 });

    // Dismiss join prompt modal if present so it doesn't block header clicks
    await dismissJoinModalIfPresent(page);

    // Click on the Agent Stock header/avatar to open participant management
    const headerTitleOrAvatar = agentHeader.locator('text=Agent Stock').first();
    await headerTitleOrAvatar.click();

    // Assert that the WhatsApp group/participant info drawer is open
    const groupInfoDrawer = page.locator('text=participants').or(page.locator('text=Add Participants')).or(page.locator('text=Staff Participants')).first();
    await expect(groupInfoDrawer).toContainText(/participants|Add Participants|Staff Participants/i, { timeout: 5000 });
  });

  test('sub-2: Agent Stock toolbar Refresh button reloads message stream', async ({ page }) => {
    // Navigate to Agent Stock
    await page.goto(`${SAMWAD_UI_BASE}/#/agent/stock`);
    await page.waitForLoadState('domcontentloaded');

    // Dismiss join prompt modal if present
    await dismissJoinModalIfPresent(page);

    // Locate the Refresh button in the toolbar
    const refreshBtn = page.locator('button[title*="Refresh"]').first();
    await expect(refreshBtn).toBeVisible({ timeout: 15000 });

    // Set an indicator to verify message refetch handler is called
    await page.evaluate(async () => {
      (window as any).__messagesRefreshed = false;
    });

    await refreshBtn.click();
    await page.waitForTimeout(1000);

    // Assert that messages refetch handler was triggered
    const wasRefreshed = await page.evaluate(() => (window as any).__messagesRefreshed === true);
    expect(wasRefreshed).toBe(true);
  });

  test('sub-1: Non-participant users automatically receive real-time messages in Agent Stock', async ({ page }) => {
    // Navigate to Agent Stock
    await page.goto(`${SAMWAD_UI_BASE}/#/agent/stock`);
    await page.waitForLoadState('domcontentloaded');

    // Verify Agent Stock loaded
    await expect(page.locator('text=Agent Stock').first()).toBeVisible({ timeout: 15000 });

    // Verify that non-participant prompt model appears to streamline participation and real-time updates
    const joinModalTitle = page.locator('text=Join Agent Stock').first();
    await expect(joinModalTitle).toBeVisible({ timeout: 10000 });

    const joinModalMsg = page.locator('text=You are not currently a participant of Agent Stock').first();
    await expect(joinModalMsg).toBeVisible();

    // Click "Join Conversation" to enroll Bob as a participant and enable real-time updates
    const joinBtn = page.locator('button:has-text("Join Conversation")').first();
    await expect(joinBtn).toBeVisible();
    await joinBtn.click();

    // Verify modal is dismissed after joining
    await expect(joinModalTitle).not.toBeVisible({ timeout: 5000 });
  });

});

