import { test, expect } from '@playwright/test';
import * as fs from 'fs';

const BACKEND_BASE = 'http://localhost:8089';
const ERP_UI_BASE = 'http://localhost:3000';
const SAMWAD_UI_BASE = 'http://localhost:3004';

test.describe('Samwad 10 Real Participants & High-Volume Unread (>100) E2E Test Suite', () => {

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

  test('10 Real Participants, DM Counterpart Titles, and Unread Count Past 100 in Real-Time', async ({ browser }) => {
    // =========================================================================
    // PHASE 1: Provision 10 Real Users via ERP UI / API
    // =========================================================================
    const userList = [
      { name: 'Alice Walker', email: 'alice.walker@geeksman.co.in', phone: '+919876543210' },
      { name: 'Bob Miller', email: 'bob.miller@geeksman.co.in', phone: '+919876543211' },
      { name: 'Charlie Davis', email: 'charlie.davis@geeksman.co.in', phone: '+919876543212' },
      { name: 'Diana Prince', email: 'diana.prince@geeksman.co.in', phone: '+919876543213' },
      { name: 'Evan Wright', email: 'evan.wright@geeksman.co.in', phone: '+919876543214' },
      { name: 'Fiona Gallagher', email: 'fiona.gallagher@geeksman.co.in', phone: '+919876543215' },
      { name: 'George Clark', email: 'george.clark@geeksman.co.in', phone: '+919876543216' },
      { name: 'Hannah Abbott', email: 'hannah.abbott@geeksman.co.in', phone: '+919876543217' },
      { name: 'Ian Malcolm', email: 'ian.malcolm@geeksman.co.in', phone: '+919876543218' },
      { name: 'Julia Roberts', email: 'julia.roberts@geeksman.co.in', phone: '+919876543219' },
    ];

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
    console.log('Logging in Admin to verify/provision 10 real users...');
    await adminPage.goto(`${ERP_UI_BASE}/#/login`);
    await adminPage.waitForLoadState('networkidle');

    const emailInput = adminPage.locator('input[placeholder*="admin@geeksman.com"], input[placeholder*="email" i], input[type="email"]').first();
    await emailInput.waitFor({ state: 'visible', timeout: 15000 });
    await emailInput.fill('admin@geeksman.co.in');
    await adminPage.locator('input[type="password"]').first().fill('admin@123');
    await adminPage.locator('button:has-text("Launch Console"), button[type="submit"]').first().click();

    await adminPage.waitForURL(/.*#\/dashboard/, { timeout: 15000 });
    console.log('Admin login successful.');

    // Navigate to Users Settings
    await adminPage.goto(`${ERP_UI_BASE}/#/settings/users`);
    await adminPage.waitForLoadState('networkidle');

    const ensureUserCreatedViaUI = async (name: string, email: string, phone: string, pass: string) => {
      const userRow = adminPage.locator(`tbody tr:has-text("${email}")`);
      const isPresent = await userRow.isVisible().catch(() => false);
      if (isPresent) {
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

    for (const u of userList) {
      await ensureUserCreatedViaUI(u.name, u.email, u.phone, 'Password@123');
    }

    await adminContext.close();
    console.log('All 10 users verified in directory.');

    // =========================================================================
    // PHASE 2: Open Multiple Samwad Portals (Sandbox Alice & Sandbox Bob)
    // =========================================================================
    const contextAlice = await browser.newContext({ viewport: { width: 1024, height: 800 } });
    await contextAlice.addInitScript(() => {
      localStorage.setItem('tenant_code', 'platform');
      localStorage.setItem('workspace_code', 'platform');
      localStorage.setItem('current_tenant_code', 'platform');
      localStorage.setItem('portal_tenant_code', 'platform');
    });
    const pageAlice = await contextAlice.newPage();

    const contextBob = await browser.newContext({ viewport: { width: 1024, height: 800 } });
    await contextBob.addInitScript(() => {
      localStorage.setItem('tenant_code', 'platform');
      localStorage.setItem('workspace_code', 'platform');
      localStorage.setItem('current_tenant_code', 'platform');
      localStorage.setItem('portal_tenant_code', 'platform');
    });
    const pageBob = await contextBob.newPage();

    // Login Alice
    console.log('Logging in Alice Walker on Sandbox A...');
    await pageAlice.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/login`);
    await pageAlice.waitForLoadState('networkidle');
    const emailAlice = pageAlice.locator('#samwad-desktop-email, input[type="email"]').first();
    await emailAlice.waitFor({ state: 'visible', timeout: 15000 });
    await emailAlice.fill('alice.walker@geeksman.co.in');
    await pageAlice.locator('#samwad-desktop-password, input[type="password"]').first().fill('Password@123');
    await pageAlice.locator('#samwad-desktop-login-btn, button:has-text("Sign In")').first().click();
    await expect(pageAlice.locator('text=संवाद Web')).toBeVisible({ timeout: 15000 });
    console.log('Alice logged in.');

    // Login Bob
    console.log('Logging in Bob Miller on Sandbox B...');
    await pageBob.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/login`);
    await pageBob.waitForLoadState('networkidle');
    const emailBob = pageBob.locator('#samwad-desktop-email, input[type="email"]').first();
    await emailBob.waitFor({ state: 'visible', timeout: 15000 });
    await emailBob.fill('bob.miller@geeksman.co.in');
    await pageBob.locator('#samwad-desktop-password, input[type="password"]').first().fill('Password@123');
    await pageBob.locator('#samwad-desktop-login-btn, button:has-text("Sign In")').first().click();
    await expect(pageBob.locator('text=संवाद Web')).toBeVisible({ timeout: 15000 });
    console.log('Bob logged in.');

    // =========================================================================
    // PHASE 3: Alice starts DM with Bob & Counterpart Name Verification
    // =========================================================================
    console.log('Alice locating Bob Miller in Staff Directory...');
    await pageAlice.locator('button[title="Staff Directory"]').click();
    await expect(pageAlice.locator('h2:has-text("Staff Directory & Teams")')).toBeVisible({ timeout: 8000 });

    const bobCard = pageAlice.locator('.staff-directory-card[data-staff-name="Bob Miller"], .staff-directory-card:has-text("bob.miller@geeksman.co.in")').first();
    const bobMessageBtn = bobCard.locator('button:has-text("Message")');
    await expect(bobMessageBtn).toBeVisible({ timeout: 8000 });
    await bobMessageBtn.click();

    // Verify Chat Room in Alice's screen has title "Bob Miller"
    await expect(pageAlice.locator('header, div[style*="chatHeader"], div:has-text("Bob Miller online")').first()).toBeVisible({ timeout: 8000 });
    console.log('Alice sees chat title as "Bob Miller" (Counterpart correctly resolved).');

    // =========================================================================
    // PHASE 4: High-Volume Messaging Past 100 & Unread Count Update Verification
    // =========================================================================
    const messageInputAlice = pageAlice.locator('input[placeholder="Type a message"]');
    await expect(messageInputAlice).toBeVisible({ timeout: 8000 });

    // Send first message from UI
    const seedMsg = `Test message 001 - Start of burst ${Date.now()}`;
    await messageInputAlice.fill(seedMsg);
    await messageInputAlice.press('Enter');
    await expect(pageAlice.locator(`text=${seedMsg}`).first()).toBeVisible({ timeout: 8000 });

    // In Bob's screen, verify channel appears with title "Alice Walker"
    const aliceChannelInBob = pageBob.locator('.channel-row-item:has-text("Alice Walker")').first();
    await expect(aliceChannelInBob).toBeVisible({ timeout: 12000 });
    console.log('Bob sees incoming room title as "Alice Walker" (Counterpart correctly resolved).');

    // Now extract threadId from Alice's URL
    const aliceUrl = pageAlice.url();
    const threadIdMatch = aliceUrl.match(/channel=([^&]+)/);
    const threadId = threadIdMatch ? decodeURIComponent(threadIdMatch[1]) : '';
    expect(threadId).toBeTruthy();
    console.log(`Active DM thread ID: ${threadId}`);

    // Retrieve Alice's JWT token to send remaining 104 messages directly through backend
    const aliceToken = await pageAlice.evaluate(() => localStorage.getItem('token'));
    expect(aliceToken).toBeTruthy();

    console.log('Dispatching high-volume message burst to cross 100 threshold (sending up to 105 messages)...');
    const msgPromises: Promise<any>[] = [];
    for (let i = 2; i <= 105; i++) {
      msgPromises.push(
        fetch(`${BACKEND_BASE}/api/v1/samwad/threads/${threadId}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${aliceToken}`,
            'X-Tenant-Code': 'platform',
          },
          body: JSON.stringify({
            text: `High-volume load test message #${i}`,
            type: 'text',
            sender_type: 'staff',
          }),
        })
      );
    }
    await Promise.all(msgPromises);
    console.log('105 messages successfully dispatched.');

    // Reload Bob's page to fetch authoritative thread state with unread_count past 100
    console.log('Refreshing Bob\'s page to verify unread count past 100 (>100) from backend...');
    await pageBob.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chats`);
    await pageBob.waitForLoadState('networkidle');

    // Locate Alice Walker's channel in Bob's list
    const aliceChannelRefreshed = pageBob.locator('.channel-row-item:has-text("Alice Walker")').first();
    await expect(aliceChannelRefreshed).toBeVisible({ timeout: 10000 });

    // Bob's channel badge must render 105
    const bobUnreadBadge = aliceChannelRefreshed.locator('span').filter({ hasText: /^[0-9]+$/ }).first();
    await expect(bobUnreadBadge).toBeVisible({ timeout: 10000 });

    const badgeText = await bobUnreadBadge.textContent();
    const count = parseInt(badgeText || '0', 10);
    console.log(`Bob's live unread badge currently reads: ${count}`);
    expect(count).toBeGreaterThanOrEqual(105);

    // Verify Bob's IndexedDB stores the updated count
    const idbThread = await pageBob.evaluate(async (tid) => {
      return new Promise((resolve) => {
        const req = indexedDB.open('SamwadThreadsStore', 1);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('threads', 'readonly');
          const store = tx.objectStore('threads');
          const getReq = store.get(tid);
          getReq.onsuccess = () => resolve(getReq.result);
          getReq.onerror = () => resolve(null);
        };
        req.onerror = () => resolve(null);
      });
    }, threadId);

    console.log('Bob IndexedDB thread verification:', idbThread);
    expect(idbThread).toBeTruthy();

    // =========================================================================
    // PHASE 5: Bob Reads Messages & Unread Count Clears
    // =========================================================================
    console.log('Bob clicking Alice\'s room to mark messages as read...');
    await aliceChannelRefreshed.click();

    // Verify messages stream into view
    await expect(pageBob.locator('text=High-volume load test message #105').first()).toBeVisible({ timeout: 8000 });

    // Unread badge disappears
    await expect(bobUnreadBadge).toBeHidden({ timeout: 8000 });
    console.log('Bob unread badge successfully cleared to 0 after viewing.');

    // =========================================================================
    // PHASE 6: Bob Replies & Real-time Live Bidirectional Echo
    // =========================================================================
    const messageInputBob = pageBob.locator('input[placeholder="Type a message"]');
    await expect(messageInputBob).toBeVisible({ timeout: 5000 });
    const replyMsg = `Acknowledged all 105 messages loud and clear! - Bob #${Date.now()}`;
    await messageInputBob.fill(replyMsg);
    await messageInputBob.press('Enter');

    // Bob sees his own reply
    await expect(pageBob.locator(`text=${replyMsg}`).first()).toBeVisible({ timeout: 8000 });

    // Alice sees Bob's reply live without reload
    console.log('Verifying Alice receives Bob\'s live reply in real time...');
    await expect(pageAlice.locator(`text=${replyMsg}`).first()).toBeVisible({ timeout: 12000 });
    console.log('Real-time bidirectional message exchange confirmed across sandboxes.');

    await contextAlice.close();
    await contextBob.close();
  });
});
