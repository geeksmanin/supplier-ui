import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const BACKEND_BASE = 'http://localhost:8089';
const ERP_UI_BASE = 'http://localhost:3000';
const SAMWAD_UI_BASE = 'http://localhost:3004';

test.describe('Samwad Multi-User Real-Time E2E Test Suite', () => {

  test.beforeAll(async () => {
    // 1. Ensure test server at :8089 is running with valid license
    const licenseFilePath = '/Users/apple/go/github.com/geeksmanin/erp/license/Trilok Kaushik.License.gos';
    let licenseContent = '';
    if (fs.existsSync(licenseFilePath)) {
      licenseContent = fs.readFileSync(licenseFilePath, 'utf-8');
    }

    try {
      const statusRes = await fetch(`${BACKEND_BASE}/api/v1/clientlicense/status`);
      const statusData = await statusRes.json();
      if (statusData?.data?.status !== 'active' && licenseContent) {
        console.log('Activating test license on :8089...');
        await fetch(`${BACKEND_BASE}/api/v1/clientlicense/activate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ license: licenseContent }),
        });
      }
    } catch (err) {
      console.warn('Backend licensing check warning:', err);
    }
  });

  test('Create users via ERP UI and verify bidirectional real-time chat in Samwad sandboxes', async ({ browser }) => {
    // =========================================================================
    // PHASE 1: Create real users (Alice and Bob) through the ERP UI
    // =========================================================================
    const adminContext = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    await adminContext.addInitScript(() => {
      localStorage.setItem('backend_port', '8089');
      localStorage.setItem('current_tenant_code', 'platform');
      localStorage.setItem('tenant_code', 'platform');
      localStorage.setItem('portal_override_backend_url', 'true');
      localStorage.setItem('portal_backend_url', 'http://localhost:8089/api/v1');
    });

    const adminPage = await adminContext.newPage();

    // 1. Login as Admin
    await adminPage.goto(`${ERP_UI_BASE}/#/login`);
    await adminPage.waitForLoadState('networkidle');

    // Wait for GalaxyLoader to finish and login form to become visible
    const emailInput = adminPage.locator('input[placeholder*="admin@geeksman.com"], input[placeholder*="email" i], input[type="email"]').first();
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill('admin@geeksman.co.in');
    await expect(emailInput).toHaveValue('admin@geeksman.co.in');
    await adminPage.locator('input[type="password"]').first().fill('admin@123');
    const submitBtn = adminPage.locator('button:has-text("Launch Console"), button[type="submit"]').first();
    await submitBtn.click();

    // Wait for login redirect to dashboard
    await adminPage.waitForURL((url) => !url.hash.includes('/login'), { timeout: 15000 });
    await adminPage.waitForLoadState('networkidle');
    await adminPage.waitForTimeout(1000);

    // 2. Navigate to User Management
    await adminPage.goto(`${ERP_UI_BASE}/#/settings/users`);
    await adminPage.waitForLoadState('networkidle');
    await adminPage.waitForTimeout(1000);


    // Helper to create a user via the UI form if not already present in the table
    const ensureUserCreatedViaUI = async (name: string, email: string, phone: string, pass: string) => {
      const userExists = await adminPage.locator(`tbody tr:has-text("${email}")`).isVisible().catch(() => false);
      if (userExists) {
        console.log(`User ${email} already present in directory.`);
        return;
      }

      console.log(`Creating user ${name} (${email}) through ERP UI form...`);
      const createBtn = adminPage.locator('button:has-text("+ Create User")');
      await expect(createBtn).toBeVisible({ timeout: 10000 });
      await createBtn.click();

      // Wait for modal slide-in
      const modalHeader = adminPage.locator('h3:has-text("Create New User")');
      await expect(modalHeader).toBeVisible({ timeout: 5000 });

      // Fill inputs matching UserSetup.tsx
      await adminPage.locator('input[placeholder="John Doe"]').fill(name);
      await adminPage.locator('input[placeholder="john@apple.com"]').fill(email);
      await adminPage.locator('input[placeholder="+1 555-0199"]').fill(phone);
      await adminPage.locator('input[type="password"]').fill(pass);

      // Select role checkbox (wait for roles to load)
      const roleCheckbox = adminPage.locator('form input[type="checkbox"]').first();
      await roleCheckbox.waitFor({ state: 'visible', timeout: 10000 });
      await roleCheckbox.check();

      // Submit form
      const saveBtn = adminPage.locator('button[type="submit"]:has-text("Save User")');
      await saveBtn.click();

      // Modal closes and user row renders
      await expect(modalHeader).not.toBeVisible({ timeout: 10000 });
      await expect(adminPage.locator(`tbody tr:has-text("${email}")`)).toBeVisible({ timeout: 10000 });
      console.log(`User ${name} created successfully.`);
    };

    // Ensure Alice and Bob are created through the UI
    await ensureUserCreatedViaUI('Alice Walker', 'alice.walker@geeksman.co.in', '+919876543210', 'Password@123');
    await ensureUserCreatedViaUI('Bob Miller', 'bob.miller@geeksman.co.in', '+919876543211', 'Password@123');


    // Close admin context after user creation
    await adminContext.close();

    // =========================================================================
    // PHASE 2: Open Multiple Samwad Portals (Separate Browser Sandboxes)
    // =========================================================================
    const contextAlice = await browser.newContext({
      viewport: { width: 1024, height: 800 },
    });
    await contextAlice.addInitScript(() => {
      localStorage.setItem('tenant_code', 'platform');
      localStorage.setItem('workspace_code', 'platform');
      localStorage.setItem('current_tenant_code', 'platform');
      localStorage.setItem('portal_tenant_code', 'platform');
    });
    const pageAlice = await contextAlice.newPage();

    const contextBob = await browser.newContext({
      viewport: { width: 1024, height: 800 },
    });
    await contextBob.addInitScript(() => {
      localStorage.setItem('tenant_code', 'platform');
      localStorage.setItem('workspace_code', 'platform');
      localStorage.setItem('current_tenant_code', 'platform');
      localStorage.setItem('portal_tenant_code', 'platform');
    });
    const pageBob = await contextBob.newPage();

    // --- Login Alice on Sandbox A ---
    console.log('Logging in Alice on Sandbox A...');
    await pageAlice.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/login`);
    await pageAlice.waitForLoadState('networkidle');

    const emailInputAlice = pageAlice.locator('#samwad-desktop-email, input[type="email"], input[placeholder*="company.com"]').first();
    await emailInputAlice.waitFor({ state: 'visible', timeout: 15000 });
    await emailInputAlice.fill('alice.walker@geeksman.co.in');
    await pageAlice.locator('#samwad-desktop-password, input[type="password"]').first().fill('Password@123');
    await pageAlice.locator('#samwad-desktop-login-btn, button:has-text("Sign In")').first().click();

    // Verify Alice reached the main dashboard
    await expect(pageAlice.locator('text=संवाद Web')).toBeVisible({ timeout: 15000 });
    console.log('Alice logged in successfully.');

    // --- Login Bob on Sandbox B ---
    console.log('Logging in Bob on Sandbox B...');
    await pageBob.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/login`);
    await pageBob.waitForLoadState('networkidle');

    const emailInputBob = pageBob.locator('#samwad-desktop-email, input[type="email"], input[placeholder*="company.com"]').first();
    await emailInputBob.waitFor({ state: 'visible', timeout: 15000 });
    await emailInputBob.fill('bob.miller@geeksman.co.in');
    await pageBob.locator('#samwad-desktop-password, input[type="password"]').first().fill('Password@123');
    await pageBob.locator('#samwad-desktop-login-btn, button:has-text("Sign In")').first().click();

    // Verify Bob reached the main dashboard
    await expect(pageBob.locator('text=संवाद Web')).toBeVisible({ timeout: 15000 });
    console.log('Bob logged in successfully.');


    // =========================================================================
    // PHASE 3: Alice discovers Bob in Directory and sends first message
    // =========================================================================
    console.log('Alice navigating to Staff Directory...');
    const directoryTabBtn = pageAlice.locator('button[title="Staff Directory"]');
    await directoryTabBtn.click();

    await expect(pageAlice.locator('h2:has-text("Staff Directory & Teams")')).toBeVisible({ timeout: 8000 });

    // Find Bob Miller's card and click "Message"
    const bobCard = pageAlice.locator('.staff-directory-card[data-staff-name="Bob Miller"], .staff-directory-card:has-text("bob.miller@geeksman.co.in")').first();
    const bobMessageBtn = bobCard.locator('button:has-text("Message")');
    await expect(bobMessageBtn).toBeVisible({ timeout: 8000 });
    await bobMessageBtn.click();


    // Verify Chat Room opened
    const messageInputAlice = pageAlice.locator('input[placeholder="Type a message"]');
    await expect(messageInputAlice).toBeVisible({ timeout: 10000 });

    // Alice types and sends message
    const timestamp = Date.now().toString().slice(-4);
    const textAliceToBob = `Hello Bob! Real-time check #${timestamp}`;
    console.log(`Alice sending message: "${textAliceToBob}"`);
    await messageInputAlice.fill(textAliceToBob);
    await messageInputAlice.press('Enter');

    // Assert message renders in Alice's stream
    await expect(pageAlice.locator(`text=${textAliceToBob}`).first()).toBeVisible({ timeout: 8000 });

    // =========================================================================
    // PHASE 4: Bob receives live message and room at index 0 without refreshing
    // =========================================================================
    console.log("Checking Bob's viewport for incoming room and unread badge in 0ms...");
    const aliceChannelInBob = pageBob.locator('.channel-row-item:has-text("Alice Walker")').first();
    await expect(aliceChannelInBob).toBeVisible({ timeout: 12000 });

    // Assert unread badge shows count
    const unreadBadge = aliceChannelInBob.locator('span').filter({ hasText: /^[0-9]+$/ }).first();
    await expect(unreadBadge).toBeVisible({ timeout: 5000 });

    // Bob clicks into Alice's room
    console.log("Bob opening Alice's incoming room...");
    await aliceChannelInBob.click();

    // Bob sees Alice's message in the chat stream
    await expect(pageBob.locator(`text=${textAliceToBob}`).first()).toBeVisible({ timeout: 8000 });

    // =========================================================================
    // PHASE 5: Bob replies to Alice and Alice receives it live in 0ms
    // =========================================================================
    const messageInputBob = pageBob.locator('input[placeholder="Type a message"]');
    await expect(messageInputBob).toBeVisible({ timeout: 5000 });

    const textBobToAlice = `Hi Alice! Loud and clear #${timestamp}`;
    console.log(`Bob replying: "${textBobToAlice}"`);
    await messageInputBob.fill(textBobToAlice);
    await messageInputBob.press('Enter');

    // Bob sees his own message rendered
    await expect(pageBob.locator(`text=${textBobToAlice}`).first()).toBeVisible({ timeout: 8000 });

    // Alice sees Bob's reply live without reloading her page
    console.log("Verifying Alice's screen receives Bob's live reply without reloading...");
    await expect(pageAlice.locator(`text=${textBobToAlice}`).first()).toBeVisible({ timeout: 12000 });


    console.log('Bi-directional live communication successfully verified between sandboxes!');

    // If in headed visual mode, give a brief moment for visual inspection
    if (process.env.HEADLESS !== 'true') {
      await pageAlice.waitForTimeout(3000);
    }

    // Clean up
    await contextAlice.close();
    await contextBob.close();
  });
});
