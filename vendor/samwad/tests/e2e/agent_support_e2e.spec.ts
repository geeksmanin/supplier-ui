import { test, expect } from '@playwright/test';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8089';
const ERP_UI_BASE = process.env.ERP_UI_URL || 'http://localhost:3000';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

test.describe('Ticketing Agent Support E2E Test Suite (Staff & Customer)', () => {
  let adminToken = '';
  let customerToken = '';
  let customerUserId = '';
  let staffUserId = '';

  test.beforeAll(async () => {
    // 1. Login as Admin to obtain access token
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
        adminToken = loginData?.data?.token || '';
      }
    } catch (err) {
      console.warn('Backend login note:', err);
    }

    // 2. Automated Script to Ensure Staff Member exists
    if (adminToken) {
      try {
        const staffRes = await fetch(`${BACKEND_BASE}/api/v1/tenant/users`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`,
            'X-Tenant-Code': 'platform',
          },
          body: JSON.stringify({
            name: 'Support Executive',
            email: 'support.agent@geeksman.co.in',
            phone: '+919876500001',
            password: 'admin@123',
            user_type: 'staff',
            roles: ['staff'],
          }),
        });
        const staffData = await staffRes.json();
        staffUserId = staffData?.data?.id || '';
      } catch (err) {
        console.warn('Create staff member note:', err);
      }

      // 3. Automated Script to Ensure Customer exists
      try {
        const custRes = await fetch(`${BACKEND_BASE}/api/v1/tenant/users`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`,
            'X-Tenant-Code': 'platform',
          },
          body: JSON.stringify({
            name: 'Acme Retail Customer',
            email: 'customer.acme@geeksman.co.in',
            phone: '+919876500002',
            password: 'admin@123',
            user_type: 'customer',
            roles: ['customer'],
          }),
        });
        const custData = await custRes.json();
        customerUserId = custData?.data?.id || '';
      } catch (err) {
        console.warn('Create customer note:', err);
      }
    }
  });

  test('1. Verify Agent Support in Samwad and End-to-End Ticket Lifecycle', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });

    await context.addInitScript(() => {
      localStorage.setItem('backend_port', '8089');
      localStorage.setItem('current_tenant_code', 'platform');
      localStorage.setItem('tenant_code', 'platform');
      localStorage.setItem('portal_override_backend_url', 'true');
      localStorage.setItem('portal_backend_url', 'http://localhost:8089/api/v1');
    });

    const page = await context.newPage();

    // 1. Login with Admin credentials
    await page.goto(`${ERP_UI_BASE}/#/login`);
    await page.waitForLoadState('networkidle');

    const emailInput = page.locator('input[placeholder*="admin@geeksman.com"], input[placeholder*="email" i], input[type="email"]').first();
    await expect(emailInput).toBeVisible({ timeout: 5000 });
    await emailInput.fill('admin@geeksman.co.in');
    await expect(emailInput).toHaveValue('admin@geeksman.co.in');
    await page.locator('input[type="password"]').first().fill('admin@123');
    const submitBtn = page.locator('button:has-text("Launch Console"), button[type="submit"]').first();
    await submitBtn.click();
    await page.waitForURL((url) => !url.hash.includes('/login'), { timeout: 15000 });

    // 2. Open Samwad Home and verify Agent Support chip
    await page.goto(`${ERP_UI_BASE}/#/samwad`);
    await page.waitForLoadState('networkidle');

    // 3. Navigate directly to Agent Support Room
    await page.goto(`${ERP_UI_BASE}/#/samwad/agent/support`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Verify Agent Header
    await expect(page.locator('text=Agent Support')).toContainText('Agent Support', { timeout: 10000 });

    // 4. Verify Tabs: SUPPORT ROOM and TICKETS & QUEUE
    const chatTabBtn = page.locator('button:has-text("SUPPORT ROOM"), button:has-text("CHAT")').first();
    const ticketsTabBtn = page.locator('button:has-text("TICKETS & QUEUE"), button:has-text("TICKETS & DIRECTORY")').first();

    await expect(chatTabBtn).toBeVisible();
    await expect(ticketsTabBtn).toBeVisible();

    // 5. Test Chat Tab Interaction: Ask Support Agent to create a ticket
    await chatTabBtn.click();
    await page.waitForTimeout(500);

    const chatInput = page.locator('input[placeholder*="Reply to"], input[placeholder*="Type a message"], input[placeholder*="Type your message"], input[type="text"]').first();
    await expect(chatInput).toBeVisible();

    const uniqueTicketSubject = `Dispatch Delay for Order #ORD-${Date.now()}`;
    await chatInput.fill(`I have a critical issue with my delivery: ${uniqueTicketSubject}`);
    await expect(chatInput).toHaveValue(`I have a critical issue with my delivery: ${uniqueTicketSubject}`);

    const sendBtn = page.locator('button[type="submit"], button:has-text("Send")').first();
    await sendBtn.click();
    await page.waitForTimeout(1500);

    // Verify user message appears in DOM
    await expect(page.locator(`text=${uniqueTicketSubject}`).first()).toContainText(uniqueTicketSubject, { timeout: 10000 });

    // 6. Test Tickets & Directory Tab
    await ticketsTabBtn.click();
    await page.waitForTimeout(1000);

    // Verify Search Bar and Create Ticket button
    const searchBar = page.locator('input[placeholder*="Search by ticket"]').first();
    await expect(searchBar).toBeVisible();

    const createBtn = page.locator('button:has-text("+ New Ticket"), button:has-text("+ Create Ticket")').first();
    await expect(createBtn).toBeVisible({ timeout: 5000 });
    await createBtn.click();
    await page.waitForTimeout(500);

    // Fill Subject
    const modalSubjectInput = page.locator('input[placeholder*="Missing delivery tracking"], input[required]').first();
    const portalTicketTitle = `Portal Test Ticket ${Date.now()}`;
    await modalSubjectInput.fill(portalTicketTitle);
    await expect(modalSubjectInput).toHaveValue(portalTicketTitle);

    const submitModalBtn = page.locator('button[type="submit"]:has-text("Submit Ticket")').first();
    await submitModalBtn.click();
    await page.waitForTimeout(1000);

    await context.close();
  });
});
