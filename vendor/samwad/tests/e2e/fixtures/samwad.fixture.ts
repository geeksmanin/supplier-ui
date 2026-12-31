import { expect, type Page } from '@playwright/test';
import type { QAHelper, PortalSession, StudioController, TestActor } from '@geeksman/core-ui/e2e';

export async function attachSamwadEventCollectors(session: PortalSession): Promise<void> {
  await session.page.evaluate(() => {
    if ((window as any).__samwadCollectorsAttached) return;
    (window as any).__samwadCollectorsAttached = true;
    (window as any).__samwadReadEvents = [];
    window.addEventListener('samwad_channel_read', (ev: any) => {
      (window as any).__samwadReadEvents.push({ event: 'samwad_channel_read', detail: ev.detail });
    });
    window.addEventListener('entity_notifications_read', (ev: any) => {
      (window as any).__samwadReadEvents.push({ event: 'entity_notifications_read', detail: ev.detail });
    });
  });
}

export async function openSamwadActor(
  qa: QAHelper,
  actorKey: 'admin' | 'staffA' | 'staffB' | 'restrictedStaff',
  viewport: 'desktop' | 'mobile' = 'desktop'
): Promise<PortalSession> {
  const session = await qa.openPortalAs('samwad-ui', actorKey, { viewport });
  await attachSamwadEventCollectors(session);
  const laterBtn = session.page.locator('div[role="dialog"] button:has-text("Later")').first();
  if (await laterBtn.isVisible({ timeout: 1200 }).catch(() => false)) {
    await laterBtn.click();
  }
  if (viewport === 'desktop') {
    await session.page
      .locator('button[title="Create Operational Group"], button[title="New Channel"]')
      .first()
      .waitFor({ state: 'visible', timeout: 15_000 })
      .catch(() => undefined);
  } else {
    await session.page
      .locator('.chat-item-row, [aria-label="Chats"], input[placeholder*="Search"]')
      .first()
      .waitFor({ state: 'visible', timeout: 15_000 })
      .catch(() => undefined);
  }
  await qa.waitForSSE(session.page, 10_000);
  return session;
}

export async function createGroupViaDesktopUI(
  page: Page,
  groupName: string,
  memberNames: string[],
  studio?: StudioController
): Promise<string> {
  const createGroupBtn = page.locator('button[title="Create Operational Group"]').first();
  await createGroupBtn.waitFor({ state: 'visible', timeout: 15_000 });
  if (studio) {
    await studio.click(createGroupBtn, 200);
  } else {
    await createGroupBtn.click();
  }

  const subjectInput = page.locator('input[placeholder="Group Subject (e.g. Packing Station B)"]').first();
  await subjectInput.waitFor({ state: 'visible', timeout: 10_000 });
  if (studio) {
    await studio.fill(subjectInput, groupName, 150);
  } else {
    await subjectInput.fill(groupName);
  }

  const memberFilter = page.locator('input[placeholder="Filter staff by name or branch..."]').first();
  await memberFilter.waitFor({ state: 'visible', timeout: 5_000 });

  for (const name of memberNames) {
    await memberFilter.fill(name);
    const staffItem = page.locator('[role="button"]', { hasText: name }).first();
    await staffItem.waitFor({ state: 'visible', timeout: 10_000 });
    await staffItem.click();
  }

  const createBtn = page.locator('button:has-text("Create Group")').first();
  await expect(createBtn).toBeEnabled({ timeout: 5_000 });
  if (studio) {
    await studio.click(createBtn, 300);
  } else {
    await createBtn.click();
  }

  const row = page.locator('.channel-row-item', { hasText: groupName }).first();
  await expect(row).toContainText(groupName, { timeout: 15_000 });
  const threadId = await row.getAttribute('data-channel-id');
  expect(threadId).toBeTruthy();
  return threadId || '';
}

export async function sendComposerMessage(
  page: Page,
  text: string,
  studio?: StudioController
): Promise<void> {
  const composer = page.locator('[contenteditable="true"][role="textbox"]').first();
  await composer.waitFor({ state: 'visible', timeout: 15_000 });
  await composer.click();
  await composer.fill(text);
  const sendBtn = page.locator('button[aria-label="Send"]').first();
  await sendBtn.waitFor({ state: 'visible', timeout: 5_000 });
  if (studio) {
    await studio.click(sendBtn, 150);
  } else {
    await sendBtn.click();
  }
  await expect(composer).toHaveText('', { timeout: 5_000 });
  await page.waitForTimeout(650);
}

export async function getNumericBadgeInRow(page: Page, selector: string): Promise<number> {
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

export async function readUnreadNotificationsForThread(
  backendURL: string,
  actor: TestActor,
  threadId: string
): Promise<any[]> {
  const res = await fetch(`${backendURL}/notification?limit=50`, {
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

export async function getOutboxMessagesFromIDB(page: Page): Promise<any[]> {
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
          const allReq = tx.objectStore('outbox').getAll();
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

export async function getCachedThreadCountFromIDB(page: Page): Promise<number> {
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
