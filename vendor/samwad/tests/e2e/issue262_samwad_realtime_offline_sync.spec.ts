import { test, expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import {
  resolveBackendURL,
  resolveAdminActor,
  provisionStaffActor,
  seedAuthContext,
  type TestActor,
} from '../../vendor/core-ui/e2e/auth.e2e';

const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';
const BACKEND_URL = resolveBackendURL(process.env.BACKEND_URL);

async function provisionGroupCreatorActor(
  backendURL: string,
  adminActor: TestActor,
  displayName: string
): Promise<TestActor> {
  const rolesRes = await fetch(`${backendURL}/tenant/roles`, {
    headers: {
      Authorization: `Bearer ${adminActor.token}`,
      'X-Tenant-Code': adminActor.tenantCode,
    },
  });
  let roleId = '';
  if (rolesRes.ok) {
    const rolesJson = await rolesRes.json();
    const rolesList: any[] = Array.isArray(rolesJson?.data?.roles)
      ? rolesJson.data.roles
      : Array.isArray(rolesJson?.data)
        ? rolesJson.data
        : [];
    const adminRole = rolesList.find((r: any) =>
      /^(admin|tenant_admin|tenant-admin|platform-admin)$/i.test(String(r?.name || ''))
    );
    if (adminRole) {
      roleId = String(adminRole.id || adminRole.ID || '');
    }
  }

  if (!roleId) {
    const createRoleRes = await fetch(`${backendURL}/tenant/roles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminActor.token}`,
        'X-Tenant-Code': adminActor.tenantCode,
      },
      body: JSON.stringify({
        name: `SamwadLead_${Date.now()}`,
        description: 'Samwad group creator role',
        permissions: [
          { permission_id: 'perm-samwad-0001', scope: 'all' },
          { permission_id: 'perm-samwad-0002', scope: 'all' },
        ],
      }),
    });
    const createdRole = await createRoleRes.json();
    roleId = String(createdRole?.data?.id || createdRole?.data?.ID || '');
  }

  if (!roleId) {
    return adminActor;
  }

  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const email = `lead_${suffix}@geeksman.test`;
  const password = 'E2eStaff@123';
  const phone = `+919${String(Math.floor(100000000 + Math.random() * 899999999))}`;
  const createUserRes = await fetch(`${backendURL}/tenant/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminActor.token}`,
      'X-Tenant-Code': adminActor.tenantCode,
    },
    body: JSON.stringify({
      name: displayName,
      email,
      phone,
      password,
      role_ids: [roleId],
      user_type: 'staff',
      is_all_subscriptions: true,
    }),
  });
  expect(createUserRes.ok).toBe(true);

  const loginRes = await fetch(`${backendURL}/tenant/users/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-Code': adminActor.tenantCode,
    },
    body: JSON.stringify({
      tenant_code: adminActor.tenantCode,
      email,
      password,
    }),
  });
  expect(loginRes.ok).toBe(true);
  const loginJson = await loginRes.json();
  const data = loginJson?.data || {};
  return {
    role: 'admin',
    tenantCode: adminActor.tenantCode,
    email,
    password,
    token: String(data.access_token || data.token || ''),
    userId: String(data.user_id || data.user?.id || ''),
    displayName,
  };
}

interface UserSession {
  context: BrowserContext;
  page: Page;
}

async function openSamwadSession(
  browser: Browser,
  actor: TestActor,
  viewport: { width: number; height: number }
): Promise<UserSession> {
  const context = await browser.newContext({ viewport });
  await seedAuthContext(context, actor, {
    backendURL: BACKEND_URL,
    app: 'samwad-ui',
  });

  await context.addInitScript(() => {
    try {
      Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
    } catch (_e) {}
    (window as any).__samwadNotifications = [];
    (window as any).__samwadReadEvents = [];
    window.addEventListener('notification_received', (ev: any) => {
      (window as any).__samwadNotifications.push(ev.detail || {});
    });
    window.addEventListener('samwad_channel_read', (ev: any) => {
      (window as any).__samwadReadEvents.push({ event: 'samwad_channel_read', detail: ev.detail });
    });
    window.addEventListener('entity_notifications_read', (ev: any) => {
      (window as any).__samwadReadEvents.push({ event: 'entity_notifications_read', detail: ev.detail });
    });
  });

  const page = await context.newPage();
  await page.goto(`${SAMWAD_UI_BASE}/#/`);
  await page.waitForLoadState('domcontentloaded');
  return { context, page };
}

async function sendComposerMessage(page: Page, text: string): Promise<void> {
  const composer = page.locator('[contenteditable="true"][role="textbox"]').first();
  await expect(composer).toBeVisible({ timeout: 15000 });
  await composer.click();
  await composer.fill(text);
  const sendBtn = page.locator('button[aria-label="Send"]').first();
  await expect(sendBtn).toBeVisible({ timeout: 5000 });
  await sendBtn.click();
  await expect(composer).toHaveText('', { timeout: 5000 });
  // Match WhatsAppChatRoom 600ms double-submit guard before next sequential send
  await page.waitForTimeout(700);
}

async function createGroupViaDesktopUI(
  page: Page,
  groupName: string,
  memberNames: string[]
): Promise<string> {
  const createGroupBtn = page.locator('button[title="Create Operational Group"]').first();
  await expect(createGroupBtn).toBeVisible({ timeout: 15000 });
  await createGroupBtn.click();

  const subjectInput = page.locator('input[placeholder="Group Subject (e.g. Packing Station B)"]').first();
  await expect(subjectInput).toBeVisible({ timeout: 10000 });
  await subjectInput.fill(groupName);

  const memberFilter = page.locator('input[placeholder="Filter staff by name or branch..."]').first();
  await expect(memberFilter).toBeVisible({ timeout: 5000 });

  for (const name of memberNames) {
    await memberFilter.fill(name);
    const staffItem = page.locator('[role="button"]', { hasText: name }).first();
    await expect(staffItem).toBeVisible({ timeout: 10000 });
    await staffItem.click();
  }

  const createBtn = page.locator('button:has-text("Create Group")').first();
  await expect(createBtn).toBeEnabled({ timeout: 5000 });
  await createBtn.click();

  const row = page.locator('.channel-row-item', { hasText: groupName }).first();
  await expect(row).toBeVisible({ timeout: 15000 });
  const threadId = await row.getAttribute('data-channel-id');
  expect(threadId).toBeTruthy();
  return threadId || '';
}

async function readUnreadNotificationsForThread(
  actor: TestActor,
  threadId: string
): Promise<any[]> {
  const res = await fetch(`${BACKEND_URL}/notification?limit=50`, {
    headers: {
      Authorization: `Bearer ${actor.token}`,
      'X-Tenant-Code': actor.tenantCode,
    },
  });
  expect(res.ok).toBe(true);
  const body = await res.json();
  const list: any[] = Array.isArray(body?.data?.notifications)
    ? body.data.notifications
    : Array.isArray(body?.data?.items)
      ? body.data.items
      : Array.isArray(body?.data)
        ? body.data
        : [];

  return list.filter((n: any) => {
    const isUnread = n.is_read === false || (!n.read_at && n.is_read !== true);
    if (!isUnread) return false;
    const link = String(n.link || '');
    let metaThreadId = '';
    try {
      const meta = typeof n.metadata === 'string' ? JSON.parse(n.metadata) : n.metadata;
      metaThreadId = String(meta?.thread_id || meta?.channel_id || '');
    } catch {
      metaThreadId = '';
    }
    return link.includes(threadId) || metaThreadId === threadId;
  });
}

async function getOutboxMessagesFromIDB(page: Page): Promise<any[]> {
  return page.evaluate(async () => {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open('SamwadThreadsStore');
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('outbox')) {
            resolve([]);
            return;
          }
          const tx = db.transaction('outbox', 'readonly');
          const store = tx.objectStore('outbox');
          const allReq = store.getAll();
          allReq.onsuccess = () => resolve(allReq.result || []);
          allReq.onerror = () => resolve([]);
        };
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  });
}

async function getCachedThreadCountFromIDB(page: Page): Promise<number> {
  return page.evaluate(async () => {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open('SamwadThreadsStore');
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('threads')) {
            resolve(0);
            return;
          }
          const tx = db.transaction('threads', 'readonly');
          const countReq = tx.objectStore('threads').count();
          countReq.onsuccess = () => resolve(Number(countReq.result || 0));
          countReq.onerror = () => resolve(0);
        };
        req.onerror = () => resolve(0);
      } catch {
        resolve(0);
      }
    });
  });
}

async function getNumericBadgeInRow(page: Page, selector: string): Promise<number> {
  return page.evaluate((sel) => {
    const row = document.querySelector(sel);
    if (!row) return -1;
    const spans = Array.from(row.querySelectorAll('span'));
    for (const sp of spans) {
      const txt = (sp.textContent || '').trim();
      if (/^\d+$/.test(txt)) {
        return Number(txt);
      }
    }
    return 0;
  }, selector);
}

test.describe.serial('Issue #262: Samwad Real-Time Group Chat, Multi-Tab Read Sync & Offline Outbox E2E', () => {
  test.setTimeout(180000);

  const runId = `${Date.now()}`;
  const groupName = `Ops Live Group ${runId}`;
  const offlineGroupName = `Offline Missed Group ${runId}`;

  let adminActor: TestActor;
  let userA: TestActor;
  let userB: TestActor;
  let userC: TestActor;
  let groupThreadId = '';

  test.beforeAll(async () => {
    adminActor = await resolveAdminActor(BACKEND_URL);
    userA = await provisionGroupCreatorActor(BACKEND_URL, adminActor, `Alice Lead ${runId}`);
    userB = await provisionStaffActor(BACKEND_URL, adminActor, {
      displayName: `Bob Operator ${runId}`,
      restricted: false,
    });
    userC = await provisionStaffActor(BACKEND_URL, adminActor, {
      displayName: `Charlie Inspector ${runId}`,
      restricted: false,
    });
  });

  test('1. Multi-User Group Creation & Immediate Live Appearance for User B without reload', async ({ browser }) => {
    const sessionA = await openSamwadSession(browser, userA, { width: 1280, height: 800 });
    const sessionB = await openSamwadSession(browser, userB, { width: 1280, height: 800 });

    try {
      await expect(sessionA.page.locator('button[title="Create Operational Group"]')).toBeVisible({ timeout: 15000 });
      await expect(sessionB.page.locator('button[title="Create Operational Group"]')).toBeVisible({ timeout: 15000 });
      // Allow SSE EventSource streams on both clients to establish
      await sessionB.page.waitForTimeout(1500);

      groupThreadId = await createGroupViaDesktopUI(sessionA.page, groupName, [userB.displayName]);

      // Open the newly created group on User A and post a welcome message
      const rowA = sessionA.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`);
      await rowA.click();
      await expect(sessionA.page.locator(`text=${groupName}`).first()).toContainText(groupName);

      const welcomeMsg = `Welcome Bob to Ops Group ${runId}`;
      await sendComposerMessage(sessionA.page, welcomeMsg);
      await expect(sessionA.page.locator('.wa-message-bubble', { hasText: welcomeMsg })).toContainText(welcomeMsg, {
        timeout: 10000,
      });

      // Verify User B receives the group live WITHOUT reload and sees unread count >= 1
      const rowB = sessionB.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`);
      await expect(rowB).toBeVisible({ timeout: 15000 });
      await expect(rowB).toContainText(groupName);

      await expect
        .poll(async () => {
          return getNumericBadgeInRow(sessionB.page, `.channel-row-item[data-channel-id="${groupThreadId}"]`);
        }, { timeout: 15000 })
        .toBeGreaterThanOrEqual(1);

      const notifEventsB = await sessionB.page.evaluate(() => (window as any).__samwadNotifications || []);
      expect(notifEventsB.length).toBeGreaterThanOrEqual(1);
    } finally {
      await sessionA.context.close();
      await sessionB.context.close();
    }
  });

  test('2. Post-Creation Participant Addition & Permission Sync for User C without reload', async ({ browser }) => {
    expect(groupThreadId).not.toBe('');
    const sessionA = await openSamwadSession(browser, userA, { width: 1280, height: 800 });
    const sessionC = await openSamwadSession(browser, userC, { width: 1280, height: 800 });

    try {
      // Confirm User C cannot see the group before being added
      await expect(sessionC.page.locator('button[title="Create Operational Group"]')).toBeVisible({ timeout: 15000 });
      await sessionC.page.waitForTimeout(1500);
      await expect(sessionC.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`)).toHaveCount(0);

      // User A navigates into the group and adds User C via Group Info panel
      const rowA = sessionA.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`);
      await expect(rowA).toBeVisible({ timeout: 15000 });
      await rowA.click();

      await sessionA.page.locator('button[title="Menu"]').click();
      await sessionA.page.locator('button:has-text("Group info")').click();
      await sessionA.page.getByText('Add participants').first().click();

      const addSearch = sessionA.page.locator('input[placeholder="Search staff to add..."]').first();
      await expect(addSearch).toBeVisible({ timeout: 10000 });
      await addSearch.fill(userC.displayName);

      await sessionA.page.getByText(userC.displayName).first().click();
      const addSelectedBtn = sessionA.page.locator('button:has-text("Add Selected")').first();
      await expect(addSelectedBtn).toBeEnabled({ timeout: 5000 });
      await addSelectedBtn.click();

      // User C sees the new group live in Home list without refresh and receives participant_added notification
      const rowC = sessionC.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`);
      await expect(rowC).toBeVisible({ timeout: 15000 });
      await expect(rowC).toContainText(groupName);

      await expect
        .poll(async () => {
          const events: any[] = await sessionC.page.evaluate(() => (window as any).__samwadNotifications || []);
          return events.filter((e) => {
            const typeStr = String(e?.type || '');
            return typeStr === 'participant_added' || typeStr === 'samwad_participant_added';
          }).length;
        }, { timeout: 15000 })
        .toBeGreaterThanOrEqual(1);

      // User C opens the chat and sends a message immediately (permission sync verified live on User A)
      await rowC.click();
      const charlieMsg = `Charlie live after invite ${runId}`;
      await sendComposerMessage(sessionC.page, charlieMsg);

      await expect(sessionC.page.locator('.wa-message-bubble', { hasText: charlieMsg })).toContainText(charlieMsg, {
        timeout: 10000,
      });
      await expect(sessionA.page.locator('.wa-message-bubble', { hasText: charlieMsg })).toContainText(charlieMsg, {
        timeout: 15000,
      });
    } finally {
      await sessionA.context.close();
      await sessionC.context.close();
    }
  });

  test('3. Same-User Multi-Tab Read Sync & Core Notification Center Dismissal', async ({ browser }) => {
    expect(groupThreadId).not.toBe('');
    const sessionA = await openSamwadSession(browser, userA, { width: 1280, height: 800 });
    // User B holds two simultaneous tabs/viewports open at Home: Tab 1 Desktop + Tab 2 Mobile
    const userBTab1Desktop = await openSamwadSession(browser, userB, { width: 1280, height: 800 });
    const userBTab2Mobile = await openSamwadSession(browser, userB, { width: 390, height: 844 });

    try {
      await expect(sessionA.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`)).toBeVisible({ timeout: 15000 });
      await expect(userBTab1Desktop.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`)).toBeVisible({ timeout: 15000 });
      await expect(userBTab2Mobile.page.locator(`.chat-item-row[data-channel-id="${groupThreadId}"]`)).toBeVisible({ timeout: 15000 });
      await userBTab1Desktop.page.waitForTimeout(1500);
      await userBTab2Mobile.page.waitForTimeout(1500);

      // User A opens the group and sends two unread messages for User B
      await sessionA.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`).click();
      await sendComposerMessage(sessionA.page, `MultiTab Unread One ${runId}`);
      await expect(sessionA.page.locator('.wa-message-bubble', { hasText: `MultiTab Unread One ${runId}` })).toContainText(
        `MultiTab Unread One ${runId}`,
        { timeout: 10000 }
      );
      await sendComposerMessage(sessionA.page, `MultiTab Unread Two ${runId}`);
      await expect(sessionA.page.locator('.wa-message-bubble', { hasText: `MultiTab Unread Two ${runId}` })).toContainText(
        `MultiTab Unread Two ${runId}`,
        { timeout: 10000 }
      );

      // Assert BOTH Tab 1 (Desktop) and Tab 2 (Mobile) display unread badges >= 2
      await expect
        .poll(async () => {
          return getNumericBadgeInRow(userBTab1Desktop.page, `.channel-row-item[data-channel-id="${groupThreadId}"]`);
        }, { timeout: 15000 })
        .toBeGreaterThanOrEqual(2);

      await expect
        .poll(async () => {
          return getNumericBadgeInRow(userBTab2Mobile.page, `.chat-item-row[data-channel-id="${groupThreadId}"]`);
        }, { timeout: 15000 })
        .toBeGreaterThanOrEqual(2);

      // Confirm Core Notification Center has unread notification(s) for this thread before reading
      await expect
        .poll(async () => {
          const unread = await readUnreadNotificationsForThread(userB, groupThreadId);
          return unread.length;
        }, { timeout: 10000 })
        .toBeGreaterThanOrEqual(1);

      // Tab 1 (Desktop) reads the conversation
      await userBTab1Desktop.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`).click();
      await expect(userBTab1Desktop.page.locator('.wa-message-bubble', { hasText: `MultiTab Unread Two ${runId}` })).toContainText(
        `MultiTab Unread Two ${runId}`,
        { timeout: 15000 }
      );

      // Tab 2 (Mobile) unread badge clears live WITHOUT page reload
      await expect
        .poll(async () => {
          return getNumericBadgeInRow(userBTab2Mobile.page, `.chat-item-row[data-channel-id="${groupThreadId}"]`);
        }, { timeout: 15000 })
        .toBe(0);

      // Core Notification Center unread count for this thread drops to 0
      await expect
        .poll(async () => {
          const unread = await readUnreadNotificationsForThread(userB, groupThreadId);
          return unread.length;
        }, { timeout: 15000 })
        .toBe(0);

      // Reload Tab 2 and verify unread state and Core notifications stay permanently cleared
      await userBTab2Mobile.page.reload();
      await userBTab2Mobile.page.waitForLoadState('domcontentloaded');
      await expect(userBTab2Mobile.page.locator(`.chat-item-row[data-channel-id="${groupThreadId}"]`)).toBeVisible({ timeout: 15000 });
      const badgeAfterReload = await getNumericBadgeInRow(
        userBTab2Mobile.page,
        `.chat-item-row[data-channel-id="${groupThreadId}"]`
      );
      expect(badgeAfterReload).toBe(0);
    } finally {
      await sessionA.context.close();
      await userBTab1Desktop.context.close();
      await userBTab2Mobile.context.close();
    }
  });

  test('4. Offline-to-Online Outbox Flush & Missed Chat Reconciliation without reload', async ({ browser }) => {
    expect(groupThreadId).not.toBe('');
    const sessionA = await openSamwadSession(browser, userA, { width: 1280, height: 800 });
    const sessionB = await openSamwadSession(browser, userB, { width: 1280, height: 800 });

    try {
      await sessionA.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`).click();
      await sessionB.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`).click();
      await expect(sessionB.page.locator('[contenteditable="true"][role="textbox"]').first()).toBeVisible({ timeout: 15000 });

      // Simulate User B going offline
      await sessionB.context.setOffline(true);
      await expect(sessionB.page.locator('div[role="status"]')).toContainText('Waiting for network', { timeout: 10000 });

      // While offline, User B sends a message -> must be stored in IndexedDB outbox
      const offlineMsg = `Bob Offline Outbox ${runId}`;
      await sendComposerMessage(sessionB.page, offlineMsg);

      await expect
        .poll(async () => {
          const outbox = await getOutboxMessagesFromIDB(sessionB.page);
          return outbox.filter((m: any) =>
            String(m?.payload?.content || m?.messageProps?.content || m?.content || '').includes(offlineMsg)
          ).length;
        }, { timeout: 10000 })
        .toBeGreaterThanOrEqual(1);

      // Meanwhile, User A creates a missed group adding User B AND sends a missed message in original group
      const missedMsg = `Missed While Offline ${runId}`;
      await sendComposerMessage(sessionA.page, missedMsg);
      const missedGroupId = await createGroupViaDesktopUI(sessionA.page, offlineGroupName, [userB.displayName]);
      expect(missedGroupId).not.toBe('');

      // Bring User B back online -> outbox flushes & delta reconciliation catches missed chat/messages
      await sessionB.context.setOffline(false);

      // Queued message must flush out of IndexedDB outbox and reach User A live
      await expect
        .poll(async () => {
          const outbox = await getOutboxMessagesFromIDB(sessionB.page);
          return outbox.filter((m: any) =>
            String(m?.payload?.content || m?.messageProps?.content || m?.content || '').includes(offlineMsg)
          ).length;
        }, { timeout: 20000 })
        .toBe(0);

      await sessionA.page.waitForTimeout(500);
      await sessionA.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`).click();
      await expect(sessionA.page.locator('header').first()).toContainText(groupName, { timeout: 10000 });
      await expect(sessionA.page.locator('.wa-message-bubble', { hasText: offlineMsg })).toContainText(offlineMsg, {
        timeout: 15000,
      });

      // Missed message and newly created missed group must appear on User B WITHOUT page reload
      await expect(sessionB.page.locator('.wa-message-bubble', { hasText: missedMsg })).toContainText(missedMsg, {
        timeout: 20000,
      });
      await expect(sessionB.page.locator(`.channel-row-item[data-channel-id="${missedGroupId}"]`)).toContainText(
        offlineGroupName,
        { timeout: 20000 }
      );
    } finally {
      await sessionA.context.close();
      await sessionB.context.close();
    }
  });

  test('5. Cache-First Zero-Flicker Navigation across Desktop & Mobile viewports', async ({ browser }) => {
    expect(groupThreadId).not.toBe('');

    // Desktop cache hydration & zero blocking shimmer navigation checks
    const desktopA = await openSamwadSession(browser, userA, { width: 1280, height: 800 });
    try {
      await expect(desktopA.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`)).toBeVisible({ timeout: 15000 });
      await desktopA.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`).click();
      await expect(desktopA.page.locator('.wa-message-bubble').first()).toBeVisible({ timeout: 15000 });

      await expect
        .poll(async () => getCachedThreadCountFromIDB(desktopA.page), { timeout: 10000 })
        .toBeGreaterThan(0);

      // Navigate between chats/Home repeatedly and assert zero .skeleton-shimmer blockers
      for (const targetName of [offlineGroupName, groupName, offlineGroupName]) {
        await desktopA.page.locator('.channel-row-item', { hasText: targetName }).first().click();
        expect(await desktopA.page.locator('.skeleton-shimmer').count()).toBe(0);
        await expect(desktopA.page.locator('.channel-row-item', { hasText: targetName }).first()).toContainText(targetName);
      }
    } finally {
      await desktopA.context.close();
    }

    // Mobile cache hydration & zero blocking shimmer back-and-forth navigation checks
    const mobileA = await openSamwadSession(browser, userA, { width: 390, height: 844 });
    try {
      const mobileRow = mobileA.page.locator(`.chat-item-row[data-channel-id="${groupThreadId}"]`);
      await expect(mobileRow).toBeVisible({ timeout: 15000 });
      await mobileRow.click();
      await expect(mobileA.page.locator('.wa-message-bubble').first()).toBeVisible({ timeout: 15000 });

      await expect
        .poll(async () => getCachedThreadCountFromIDB(mobileA.page), { timeout: 10000 })
        .toBeGreaterThan(0);

      for (let i = 0; i < 2; i++) {
        await mobileA.page.locator('button[aria-label="Back"]').first().click();
        expect(await mobileA.page.locator('.skeleton-shimmer').count()).toBe(0);
        await expect(mobileRow).toContainText(groupName, { timeout: 3000 });
        await mobileRow.click();
        expect(await mobileA.page.locator('.skeleton-shimmer').count()).toBe(0);
        await expect
          .poll(async () => mobileA.page.locator('.wa-message-bubble').count(), { timeout: 3000 })
          .toBeGreaterThan(0);
        expect(await mobileA.page.locator('.skeleton-shimmer').count()).toBe(0);
      }
    } finally {
      await mobileA.context.close();
    }
  });

  test('6. Desktop & Mobile Shared Controller Parity (Messaging & Participant Info)', async ({ browser }) => {
    expect(groupThreadId).not.toBe('');
    const mobileUserA = await openSamwadSession(browser, userA, { width: 390, height: 844 });
    const desktopUserB = await openSamwadSession(browser, userB, { width: 1280, height: 800 });

    try {
      const mobileRow = mobileUserA.page.locator(`.chat-item-row[data-channel-id="${groupThreadId}"]`);
      const desktopRow = desktopUserB.page.locator(`.channel-row-item[data-channel-id="${groupThreadId}"]`);
      await expect(mobileRow).toBeVisible({ timeout: 15000 });
      await expect(desktopRow).toBeVisible({ timeout: 15000 });

      await mobileRow.click();
      await desktopRow.click();

      // Send via shared controller on Mobile and assert live delivery on Desktop
      const parityMsg = `Mobile-Desktop Parity ${runId}`;
      await sendComposerMessage(mobileUserA.page, parityMsg);

      await expect(mobileUserA.page.locator('.wa-message-bubble', { hasText: parityMsg })).toContainText(parityMsg, {
        timeout: 10000,
      });
      await expect(desktopUserB.page.locator('.wa-message-bubble', { hasText: parityMsg })).toContainText(parityMsg, {
        timeout: 15000,
      });

      // Open Group Info on Mobile via More menu -> verify both Bob and Charlie appear in participants
      await mobileUserA.page.locator('button[aria-label="More"]').first().click();
      await mobileUserA.page.locator('button:has-text("Group info")').first().click();

      await expect(mobileUserA.page.getByText(userB.displayName).first()).toContainText(userB.displayName, {
        timeout: 10000,
      });
      await expect(mobileUserA.page.getByText(userC.displayName).first()).toContainText(userC.displayName, {
        timeout: 10000,
      });
    } finally {
      await mobileUserA.context.close();
      await desktopUserB.context.close();
    }
  });
});

