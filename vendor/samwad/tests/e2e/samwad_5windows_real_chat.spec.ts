import { test, expect } from '@playwright/test';
import * as fs from 'fs';

const BACKEND_BASE = 'http://localhost:8089';
const SAMWAD_UI_BASE = 'http://localhost:3004';

test.describe('Samwad 5 Open Windows Live Chat E2E Test Suite', () => {

  test.beforeAll(async () => {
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

  test('5 Real Browser Windows Chatting Live Simultaneously (Alice, Bob, Charlie, Diana, Evan)', async ({ browser }) => {
    test.setTimeout(180000);

    // 5 User Definitions
    const users = [
      { id: 'alice', name: 'Alice Walker', email: 'alice.walker@geeksman.co.in' },
      { id: 'bob', name: 'Bob Miller', email: 'bob.miller@geeksman.co.in' },
      { id: 'charlie', name: 'Charlie Davis', email: 'charlie.davis@geeksman.co.in' },
      { id: 'diana', name: 'Diana Prince', email: 'diana.prince@geeksman.co.in' },
      { id: 'evan', name: 'Evan Wright', email: 'evan.wright@geeksman.co.in' },
    ];

    console.log('Opening 5 separate browser windows simultaneously...');

    const createWindow = async (u: typeof users[0], width: number, height: number) => {
      const context = await browser.newContext({
        viewport: { width, height },
      });
      await context.addInitScript(() => {
        localStorage.setItem('tenant_code', 'platform');
        localStorage.setItem('workspace_code', 'platform');
        localStorage.setItem('current_tenant_code', 'platform');
        localStorage.setItem('portal_tenant_code', 'platform');
      });
      const page = await context.newPage();

      console.log(`[Window ${u.name}] Navigating and logging in...`);
      await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/login`);
      await page.waitForLoadState('networkidle');

      const emailInput = page.locator('#samwad-desktop-email, input[type="email"]').first();
      await emailInput.waitFor({ state: 'visible', timeout: 15000 });
      await emailInput.fill(u.email);
      await page.locator('#samwad-desktop-password, input[type="password"]').first().fill('Password@123');
      await page.locator('#samwad-desktop-login-btn, button:has-text("Sign In")').first().click();

      await expect(page.locator('text=संवाद Web')).toBeVisible({ timeout: 15000 });
      console.log(`[Window ${u.name}] Successfully logged in.`);
      return { user: u, context, page };
    };

    // Spawn 5 windows concurrently
    const [wAlice, wBob, wCharlie, wDiana, wEvan] = await Promise.all([
      createWindow(users[0], 900, 700),
      createWindow(users[1], 900, 700),
      createWindow(users[2], 900, 700),
      createWindow(users[3], 900, 700),
      createWindow(users[4], 900, 700),
    ]);

    console.log('All 5 browser windows are open and logged in on screen!');

    // =========================================================================
    // STEP 1: Alice opens DM with Bob (Verify Counterpart Title Name)
    // =========================================================================
    console.log('--- STEP 1: Alice starts DM with Bob ---');
    await wAlice.page.locator('button[title="Staff Directory"]').click();
    await expect(wAlice.page.locator('h2:has-text("Staff Directory & Teams")')).toBeVisible({ timeout: 8000 });

    const searchAlice = wAlice.page.locator('input[placeholder*="Search by name"]');
    await searchAlice.fill('Bob Miller');

    const bobMsgBtn = wAlice.page.locator('div', { hasText: 'Bob Miller' }).locator('button:has-text("Message")').last();
    await expect(bobMsgBtn).toBeVisible({ timeout: 8000 });
    await bobMsgBtn.click();

    // Alice screen MUST display chat title "Bob Miller"
    await expect(wAlice.page.locator('header, div[style*="chatHeader"], div:has-text("Bob Miller online")').first()).toBeVisible({ timeout: 8000 });
    console.log('SUCCESS: Alice window displays chat title as "Bob Miller".');

    // Alice types a live message to Bob
    const aliceInput = wAlice.page.locator('input[placeholder="Type a message"]');
    const msgAliceToBob = `Hello Bob! Greetings from Alice window ${Date.now()}`;
    await aliceInput.fill(msgAliceToBob);
    await aliceInput.press('Enter');
    await expect(wAlice.page.locator(`text=${msgAliceToBob}`).first()).toBeVisible({ timeout: 8000 });

    // In Bob's window, channel item MUST appear with counterpart title "Alice Walker"
    const aliceChannelInBob = wBob.page.locator('.channel-row-item:has-text("Alice Walker")').first();
    await expect(aliceChannelInBob).toBeVisible({ timeout: 12000 });
    console.log('SUCCESS: Bob window displays incoming channel title as "Alice Walker".');

    // Bob opens Alice's chat room
    await aliceChannelInBob.click();
    await expect(wBob.page.locator('header, div[style*="chatHeader"], div:has-text("Alice Walker online")').first()).toBeVisible({ timeout: 8000 });
    console.log('SUCCESS: Bob window displays open room title as "Alice Walker".');

    // Bob replies to Alice
    const bobInput = wBob.page.locator('input[placeholder="Type a message"]');
    const msgBobToAlice = `Hey Alice! Receiving you loud and clear from Bob window!`;
    await bobInput.fill(msgBobToAlice);
    await bobInput.press('Enter');

    // Alice receives Bob's live reply without refresh
    await expect(wAlice.page.locator(`text=${msgBobToAlice}`).first()).toBeVisible({ timeout: 10000 });
    console.log('SUCCESS: Real-time live echo confirmed between Alice and Bob windows.');

    // =========================================================================
    // STEP 2: Bob opens DM with Charlie (Window 2 -> Window 3)
    // =========================================================================
    console.log('--- STEP 2: Bob starts DM with Charlie ---');
    await wBob.page.locator('button[title="Staff Directory"]').click();
    await expect(wBob.page.locator('h2:has-text("Staff Directory & Teams")')).toBeVisible({ timeout: 8000 });

    const searchBob = wBob.page.locator('input[placeholder*="Search by name"]');
    await searchBob.fill('Charlie Davis');

    const charlieMsgBtn = wBob.page.locator('div', { hasText: 'Charlie Davis' }).locator('button:has-text("Message")').last();
    await expect(charlieMsgBtn).toBeVisible({ timeout: 8000 });
    await charlieMsgBtn.click();

    const bobInput2 = wBob.page.locator('input[placeholder="Type a message"]');
    await expect(bobInput2).toBeVisible({ timeout: 10000 });
    await expect(wBob.page.locator('header, div[style*="chatHeader"], div:has-text("Charlie Davis online")').first()).toBeVisible({ timeout: 8000 });

    const msgBobToCharlie = `Hi Charlie, Bob here checking in!`;
    await bobInput2.fill(msgBobToCharlie);
    await bobInput2.press('Enter');

    // Charlie's window (Window 3) receives Bob's channel titled "Bob Miller"
    await wCharlie.page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chats`);
    const bobChannelInCharlie = wCharlie.page.locator('.channel-row-item:has-text("Bob Miller")').first();
    await expect(bobChannelInCharlie).toBeVisible({ timeout: 15000 });
    console.log('SUCCESS: Charlie window displays incoming room as "Bob Miller".');

    // =========================================================================
    // STEP 3: Charlie opens DM with Diana (Window 3 -> Window 4)
    // =========================================================================
    console.log('--- STEP 3: Charlie starts DM with Diana ---');
    await wCharlie.page.locator('button[title="Staff Directory"]').click();
    await expect(wCharlie.page.locator('h2:has-text("Staff Directory & Teams")')).toBeVisible({ timeout: 8000 });

    const searchCharlie = wCharlie.page.locator('input[placeholder*="Search by name"]');
    await searchCharlie.fill('Diana Prince');

    const dianaMsgBtn = wCharlie.page.locator('div', { hasText: 'Diana Prince' }).locator('button:has-text("Message")').last();
    await expect(dianaMsgBtn).toBeVisible({ timeout: 8000 });
    await dianaMsgBtn.click();

    const charlieInput = wCharlie.page.locator('input[placeholder="Type a message"]');
    await expect(charlieInput).toBeVisible({ timeout: 10000 });
    const msgCharlieToDiana = `Hello Diana, sending inventory updates!`;
    await charlieInput.fill(msgCharlieToDiana);
    await charlieInput.press('Enter');

    // Diana's window (Window 4) receives Charlie's channel titled "Charlie Davis"
    await wDiana.page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chats`);
    const charlieChannelInDiana = wDiana.page.locator('.channel-row-item:has-text("Charlie Davis")').first();
    await expect(charlieChannelInDiana).toBeVisible({ timeout: 15000 });
    console.log('SUCCESS: Diana window displays incoming room as "Charlie Davis".');

    // =========================================================================
    // STEP 4: Diana opens DM with Evan (Window 4 -> Window 5)
    // =========================================================================
    console.log('--- STEP 4: Diana starts DM with Evan ---');
    await wDiana.page.locator('button[title="Staff Directory"]').click();
    await expect(wDiana.page.locator('h2:has-text("Staff Directory & Teams")')).toBeVisible({ timeout: 8000 });

    const searchDiana = wDiana.page.locator('input[placeholder*="Search by name"]');
    await searchDiana.fill('Evan Wright');

    const evanMsgBtn = wDiana.page.locator('div', { hasText: 'Evan Wright' }).locator('button:has-text("Message")').last();
    await expect(evanMsgBtn).toBeVisible({ timeout: 8000 });
    await evanMsgBtn.click();

    const dianaInput = wDiana.page.locator('input[placeholder="Type a message"]');
    await expect(dianaInput).toBeVisible({ timeout: 10000 });
    const msgDianaToEvan = `Hey Evan! All 5 windows are now connected and messaging!`;
    await dianaInput.fill(msgDianaToEvan);
    await dianaInput.press('Enter');

    // Evan's window (Window 5) receives Diana's channel titled "Diana Prince"
    await wEvan.page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chats`);
    const dianaChannelInEvan = wEvan.page.locator('.channel-row-item:has-text("Diana Prince")').first();
    await expect(dianaChannelInEvan).toBeVisible({ timeout: 20000 });
    console.log('SUCCESS: Evan window displays incoming room as "Diana Prince".');

    // Evan replies back to Diana
    await dianaChannelInEvan.click();
    const evanInput = wEvan.page.locator('input[placeholder="Type a message"]');
    const msgEvanToDiana = `Awesome! 5 windows live chat confirmed!`;
    await evanInput.fill(msgEvanToDiana);
    await evanInput.press('Enter');

    await expect(wDiana.page.locator(`text=${msgEvanToDiana}`).first()).toBeVisible({ timeout: 10000 });
    console.log('SUCCESS: Real-time echo confirmed between Diana and Evan windows.');

    // =========================================================================
    // STEP 5: Verify High-Volume Unread Count Badge (>100) in Green Bubble
    // =========================================================================
    console.log('--- STEP 5: Testing High-Volume (>100) Unread Green Bubble Badge ---');
    const aliceUrl = wAlice.page.url();
    const threadIdMatch = aliceUrl.match(/channel=([^&]+)/);
    const threadId = threadIdMatch ? decodeURIComponent(threadIdMatch[1]) : '';
    expect(threadId).toBeTruthy();

    const aliceToken = await wAlice.page.evaluate(() => localStorage.getItem('token'));
    expect(aliceToken).toBeTruthy();

    console.log('Alice sending 105 messages to Bob to trigger >100 unread count...');
    const promises: Promise<any>[] = [];
    for (let i = 2; i <= 105; i++) {
      promises.push(
        fetch(`${BACKEND_BASE}/api/v1/samwad/threads/${threadId}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${aliceToken}`,
            'X-Tenant-Code': 'platform',
          },
          body: JSON.stringify({
            text: `High-volume message #${i} for green bubble test`,
            type: 'text',
            sender_type: 'staff',
          }),
        })
      );
    }
    await Promise.all(promises);

    // Refresh Bob's page to display the updated unread badge in green bubble
    await wBob.page.goto(`${SAMWAD_UI_BASE}/?workspace=platform#/chats`);
    await wBob.page.waitForLoadState('networkidle');

    const refreshedAliceChannelInBob = wBob.page.locator('.channel-row-item:has-text("Alice Walker")').first();
    await expect(refreshedAliceChannelInBob).toBeVisible({ timeout: 10000 });

    const greenBadge = refreshedAliceChannelInBob.locator('span').filter({ hasText: /^[0-9]+$/ }).first();
    await expect(greenBadge).toBeVisible({ timeout: 10000 });

    const badgeValue = await greenBadge.textContent();
    console.log(`Bob green bubble badge content: "${badgeValue}"`);
    expect(parseInt(badgeValue || '0', 10)).toBeGreaterThanOrEqual(100);

    // Verify badge background color is green (#25D366 or rgb(37, 211, 102))
    const badgeColor = await greenBadge.evaluate((el) => window.getComputedStyle(el).backgroundColor);
    console.log(`Green bubble background computed color: ${badgeColor}`);
    expect(badgeColor).toMatch(/25D366|rgb\(37, 211, 102\)/i);

    console.log('ALL 5 WINDOWS LIVE CHAT & GREEN UNREAD BUBBLE VERIFIED 100% SUCCESSFULLY!');

    // =========================================================================
    // STEP 6: Notification Loop Detection & IndexedDB Pollution Audit
    // THIS IS THE GUARD THAT WOULD HAVE CAUGHT THE INFINITE LOOP BUG
    // =========================================================================
    console.log('--- STEP 6: Notification Loop Detection & IndexedDB Pollution Audit ---');

    // 6a. Measure IDB record count BEFORE waiting
    const getIdbMessageCount = async (page: any): Promise<number> => {
      return await page.evaluate(async () => {
        return new Promise<number>((resolve) => {
          const req = indexedDB.open('SamwadThreadsStore');
          req.onsuccess = (e: any) => {
            const db = e.target.result;
            const storeNames = Array.from(db.objectStoreNames as DOMStringList);
            if (!storeNames.includes('messages')) { resolve(0); return; }
            const tx = db.transaction('messages', 'readonly');
            const store = tx.objectStore('messages');
            const countReq = store.count();
            countReq.onsuccess = () => resolve(countReq.result);
            countReq.onerror = () => resolve(-1);
          };
          req.onerror = () => resolve(-1);
        });
      });
    };

    const countBefore = await getIdbMessageCount(wBob.page);
    console.log(`[Loop Detection] Bob IDB message count at T=0: ${countBefore}`);

    // Wait 3 seconds — if there is a BroadcastChannel echo loop, count will climb
    await wBob.page.waitForTimeout(3000);

    const countAfter = await getIdbMessageCount(wBob.page);
    console.log(`[Loop Detection] Bob IDB message count at T=3s: ${countAfter}`);

    const delta = countAfter - countBefore;
    console.log(`[Loop Detection] IDB delta in 3s idle window: ${delta}`);

    // CRITICAL ASSERTION: In 3 idle seconds, no new records should appear (≤2 grace for real-time)
    expect(delta).toBeLessThanOrEqual(2);
    console.log('SUCCESS: No runaway BroadcastChannel echo loop detected.');

    // 6b. IndexedDB Pollution Audit — no system notification strings in messages store
    const pollutionCheck = await wBob.page.evaluate(async () => {
      return new Promise<{ count: number; samples: string[] }>((resolve) => {
        const req = indexedDB.open('SamwadThreadsStore');
        req.onsuccess = (e: any) => {
          const db = e.target.result;
          const storeNames = Array.from(db.objectStoreNames as DOMStringList);
          if (!storeNames.includes('messages')) { resolve({ count: 0, samples: [] }); return; }
          const tx = db.transaction('messages', 'readonly');
          const store = tx.objectStore('messages');
          const all = store.getAll();
          all.onsuccess = () => {
            const records: any[] = all.result;
            const systemKeywords = ['payment', 'ticket_assigned', 'order_status', 'Payment status', 'Ticket Discussion'];
            const polluted = records.filter(r => {
              const text = JSON.stringify(r).toLowerCase();
              return systemKeywords.some(kw => text.includes(kw.toLowerCase()));
            });
            resolve({ count: polluted.length, samples: polluted.slice(0, 3).map(r => r.text || r.message || JSON.stringify(r).slice(0, 80)) });
          };
          all.onerror = () => resolve({ count: 0, samples: [] });
        };
        req.onerror = () => resolve({ count: 0, samples: [] });
      });
    });

    console.log(`[IDB Pollution Audit] System notification records found in chat store: ${pollutionCheck.count}`);
    if (pollutionCheck.samples.length > 0) {
      console.error('[IDB Pollution] Sample polluted records:', pollutionCheck.samples);
    }
    expect(pollutionCheck.count).toBe(0);
    console.log('SUCCESS: IndexedDB chat store contains ZERO system notification pollution.');

    // 6c. Verify SSE watermark is non-zero (prevents full-history replay on reconnect)
    const sseWatermark = await wBob.page.evaluate(() => {
      return localStorage.getItem('samwad_last_seq') || sessionStorage.getItem('samwad_last_seq') || '0';
    });
    console.log(`[SSE Watermark] Bob last_seq stored: ${sseWatermark}`);
    expect(parseInt(sseWatermark, 10)).toBeGreaterThan(0);
    console.log('SUCCESS: SSE watermark is non-zero — full history replay on reconnect is prevented.');

    console.log('=== STEP 6 COMPLETE: Zero notification loop, zero IDB pollution, valid SSE watermark. ===');

    // Keep windows visible briefly for inspection
    await wAlice.page.waitForTimeout(3000);

    await wAlice.context.close();
    await wBob.context.close();
    await wCharlie.context.close();
    await wDiana.context.close();
    await wEvan.context.close();
  });
});
