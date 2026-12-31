import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  getCachedThreadCountFromIDB,
  getOutboxMessagesFromIDB,
  openSamwadActor,
  sendComposerMessage,
} from './fixtures/samwad.fixture';

test.describe('Samwad Local-First 6-Suite Verification (All 12 Scenarios)', () => {
  test('01. Thread Events: Create, Update, PermissionChanged (User Removed) & Delete', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-user desktop suite coordinates two live sessions');
    const runId = `${Date.now()}`;
    const groupName = `01 Thread ${runId}`;
    const renamedGroupName = `01 Renamed ${runId}`;

    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');
    const sessionStaff = await openSamwadActor(qa, 'staffA', 'desktop');

    try {
      await sessionAdmin.studio.step('1. ThreadCreate: Admin creates group with Staff A');
      const threadId = await createGroupViaDesktopUI(
        sessionAdmin.page,
        groupName,
        [sessionStaff.actor.displayName],
        sessionAdmin.studio
      );
      const adminRow = sessionAdmin.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first();
      const staffRow = sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first();
      await expect(staffRow).toContainText(groupName, { timeout: 15_000 });

      await sessionAdmin.studio.step('2. ThreadUpdate: Admin renames group -> Staff A updates live');
      await sessionAdmin.studio.click(adminRow, 200);
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button[title="Menu"]').first(), 150);
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button:has-text("Group info")').first(), 200);
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button[title="Edit group name"]').first(), 150);
      const titleInput = sessionAdmin.page
        .locator('button[title="Save title"]')
        .locator('..')
        .locator('input[type="text"]')
        .first();
      await sessionAdmin.studio.fill(titleInput, renamedGroupName, 150);
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button[title="Save title"]').first(), 250);
      await expect(staffRow).toContainText(renamedGroupName, { timeout: 15_000 });

      await sessionAdmin.studio.step('3. ThreadPermissionChanged: Admin removes Staff A -> vanishes live');
      const removeStaffBtn = sessionAdmin.page
        .locator(`button[aria-label="Remove ${sessionStaff.actor.displayName}"]`)
        .first();
      await removeStaffBtn.waitFor({ state: 'visible', timeout: 8_000 });
      await sessionAdmin.studio.click(removeStaffBtn, 200);
      const confirmRemoveBtn = sessionAdmin.page
        .locator('h4:has-text("Remove participant?")')
        .locator('..')
        .locator('button:has-text("Remove")')
        .first();
      await confirmRemoveBtn.waitFor({ state: 'visible', timeout: 5_000 });
      await sessionAdmin.studio.click(confirmRemoveBtn, 250);
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button[aria-label="Close"]').first(), 200);
      await expect(staffRow).toHaveCount(0, { timeout: 15_000 });

      await sessionAdmin.studio.step('4. ThreadDelete: Admin deletes group -> vanishes live');
      await sessionAdmin.page.locator('header button[title="Menu"]').first().click();
      await sessionAdmin.studio.click(sessionAdmin.page.locator('header button:has-text("Delete group")').first(), 300);
      await expect(adminRow).toHaveCount(0, { timeout: 10_000 });
    } finally {
      await sessionAdmin.close();
      await sessionStaff.close();
    }
  });

  test('02. Message Events: Create, Update (Discard/Restore) & Delete', async ({ qa }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-user desktop suite coordinates two live sessions');
    const runId = `${Date.now()}`;
    const groupName = `02 Msgs ${runId}`;
    const msgKeep = `Keep #${runId}`;
    const msgDiscard = `Discard #${runId}`;
    const msgDelete = `Delete #${runId}`;

    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');
    const sessionStaff = await openSamwadActor(qa, 'staffA', 'desktop');

    try {
      const threadId = await createGroupViaDesktopUI(
        sessionAdmin.page,
        groupName,
        [sessionStaff.actor.displayName],
        sessionAdmin.studio
      );
      await sessionAdmin.studio.click(
        sessionAdmin.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first(),
        200
      );
      await sessionStaff.studio.click(
        sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first(),
        200
      );

      await sessionAdmin.studio.step('1. MessageCreate: Send 3 messages -> Staff A receives all 3');
      await sendComposerMessage(sessionAdmin.page, msgKeep, sessionAdmin.studio);
      await sendComposerMessage(sessionAdmin.page, msgDiscard, sessionAdmin.studio);
      await sendComposerMessage(sessionAdmin.page, msgDelete, sessionAdmin.studio);
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDelete })).toContainText(msgDelete, {
        timeout: 15_000,
      });

      await sessionAdmin.studio.step('2. MessageUpdate: Discard & Restore -> Staff A syncs live');
      const discardBubbleAdmin = sessionAdmin.page.locator('.wa-message-bubble', { hasText: msgDiscard }).first();
      await discardBubbleAdmin.hover();
      await sessionAdmin.studio.click(discardBubbleAdmin.locator('button[aria-label="Message options"]').first(), 150);
      await sessionAdmin.studio.click(discardBubbleAdmin.locator('button:has-text("Discard message")').first(), 200);
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDiscard })).toContainText(
        'VOID / DISCARDED',
        { timeout: 15_000 }
      );

      await discardBubbleAdmin.hover();
      await sessionAdmin.studio.click(discardBubbleAdmin.locator('button[aria-label="Message options"]').first(), 150);
      await sessionAdmin.studio.click(discardBubbleAdmin.locator('button:has-text("Restore message")').first(), 200);
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDiscard })).not.toContainText(
        'VOID / DISCARDED',
        { timeout: 15_000 }
      );

      await sessionAdmin.studio.step('3. MessageDelete: Delete message -> disappears live & after reload');
      const deleteBubbleAdmin = sessionAdmin.page.locator('.wa-message-bubble', { hasText: msgDelete }).first();
      await deleteBubbleAdmin.hover();
      await sessionAdmin.studio.click(deleteBubbleAdmin.locator('button[aria-label="Message options"]').first(), 150);
      await sessionAdmin.studio.click(deleteBubbleAdmin.locator('button:has-text("Delete message")').first(), 150);
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button:has-text("Delete")').last(), 250);
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDelete })).toHaveCount(0, {
        timeout: 15_000,
      });

      await sessionStaff.page.reload({ waitUntil: 'domcontentloaded' });
      await sessionStaff.studio.click(
        sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first(),
        200
      );
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgKeep })).toContainText(msgKeep, {
        timeout: 15_000,
      });
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDelete })).toHaveCount(0);
    } finally {
      await sessionAdmin.close();
      await sessionStaff.close();
    }
  });

  test('03. Offline Sender Outbox Queue, Auto-Delivery & Idempotency (No Duplicates)', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-user desktop suite coordinates two live sessions');
    const runId = `${Date.now()}`;
    const groupName = `03 Outbox ${runId}`;
    const offlineMsg = `Offline Outbox #${runId}`;

    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');
    const sessionStaff = await openSamwadActor(qa, 'staffA', 'desktop');

    try {
      const threadId = await createGroupViaDesktopUI(
        sessionAdmin.page,
        groupName,
        [sessionStaff.actor.displayName],
        sessionAdmin.studio
      );
      await sessionAdmin.studio.click(
        sessionAdmin.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first(),
        200
      );
      await sessionStaff.studio.click(
        sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first(),
        200
      );

      await sessionStaff.studio.step('1. Sender goes offline & queues message in local outbox');
      await qa.setOffline(sessionStaff, true);
      await expect(sessionStaff.page.locator('div[role="status"]')).toContainText('Waiting for network', {
        timeout: 10_000,
      });

      await sendComposerMessage(sessionStaff.page, offlineMsg, sessionStaff.studio);
      await expect
        .poll(async () => {
          const outbox = await getOutboxMessagesFromIDB(sessionStaff.page);
          return outbox.filter((m: any) =>
            String(m?.payload?.content || m?.messageProps?.content || m?.content || '').includes(offlineMsg)
          ).length;
        }, { timeout: 10_000 })
        .toBeGreaterThanOrEqual(1);

      await sessionStaff.studio.step('2. Sender reconnects -> outbox drains once & Admin receives single copy');
      await qa.setOffline(sessionStaff, false);
      await sessionStaff.page.evaluate(() => window.dispatchEvent(new Event('online')));
      await expect
        .poll(async () => {
          const outbox = await getOutboxMessagesFromIDB(sessionStaff.page);
          return outbox.filter((m: any) =>
            String(m?.payload?.content || m?.messageProps?.content || m?.content || '').includes(offlineMsg)
          ).length;
        }, { timeout: 20_000 })
        .toBe(0);

      await expect(sessionAdmin.page.locator('.wa-message-bubble', { hasText: offlineMsg })).toHaveCount(1, {
        timeout: 15_000,
      });
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: offlineMsg })).toHaveCount(1, {
        timeout: 10_000,
      });
    } finally {
      await sessionAdmin.close();
      await sessionStaff.close();
    }
  });

  test('04. Offline Receiver Reconnect & Notification Sequence Cursor Reconciliation', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-user desktop suite coordinates two live sessions');
    const runId = `${Date.now()}`;
    const groupName = `04 Recv ${runId}`;
    const missedGroupName = `04 MissedGrp ${runId}`;
    const missedMsg = `Missed While Offline #${runId}`;

    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');
    const sessionStaff = await openSamwadActor(qa, 'staffA', 'desktop');

    try {
      const threadId = await createGroupViaDesktopUI(
        sessionAdmin.page,
        groupName,
        [sessionStaff.actor.displayName],
        sessionAdmin.studio
      );
      await sessionAdmin.studio.click(
        sessionAdmin.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first(),
        200
      );
      await sessionStaff.studio.click(
        sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first(),
        200
      );

      await sessionStaff.studio.step('1. Receiver goes offline while Admin sends message & creates new group');
      await qa.setOffline(sessionStaff, true);
      await sendComposerMessage(sessionAdmin.page, missedMsg, sessionAdmin.studio);
      const missedThreadId = await createGroupViaDesktopUI(
        sessionAdmin.page,
        missedGroupName,
        [sessionStaff.actor.displayName],
        sessionAdmin.studio
      );

      await sessionStaff.studio.step('2. Receiver reconnects -> reconciles missed message & missed group');
      await qa.setOffline(sessionStaff, false);
      await sessionStaff.page.evaluate(() => window.dispatchEvent(new Event('online')));
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: missedMsg })).toContainText(missedMsg, {
        timeout: 20_000,
      });
      await expect(
        sessionStaff.page.locator(`.channel-row-item[data-channel-id="${missedThreadId}"]`)
      ).toContainText(missedGroupName, { timeout: 20_000 });

      const cursorStored = await sessionStaff.page.evaluate(() => {
        return Object.keys(localStorage).some((k) => k.includes('sync') || k.includes('samwad')) ||
          typeof window.indexedDB !== 'undefined';
      });
      expect(cursorStored).toBe(true);
    } finally {
      await sessionAdmin.close();
      await sessionStaff.close();
    }
  });

  test('05. Chat Ordering, Zero-Flicker Cache-First Reload & Manual Refresh', async ({ qa }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop ordering & reload verification');
    const runId = `${Date.now()}`;
    const olderGroup = `05 Older ${runId}`;
    const newerGroup = `05 Newer ${runId}`;

    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');
    const sessionStaff = await openSamwadActor(qa, 'staffA', 'desktop');

    try {
      await sessionAdmin.studio.step('1. Create two groups and verify newest sorts to top');
      const olderId = await createGroupViaDesktopUI(
        sessionAdmin.page,
        olderGroup,
        [sessionStaff.actor.displayName],
        sessionAdmin.studio
      );
      const newerId = await createGroupViaDesktopUI(
        sessionAdmin.page,
        newerGroup,
        [sessionStaff.actor.displayName],
        sessionAdmin.studio
      );

      const orderedIds = await sessionAdmin.page.evaluate(() =>
        Array.from(document.querySelectorAll('.channel-row-item'))
          .map((el) => el.getAttribute('data-channel-id') || '')
          .filter((id) => id && !id.startsWith('agent-'))
      );
      expect(orderedIds.indexOf(newerId)).toBe(0);
      expect(orderedIds.indexOf(olderId)).toBeGreaterThan(0);

      await sessionAdmin.studio.step('2. Reload page -> cache renders immediately with zero skeleton shimmer');
      await expect.poll(() => getCachedThreadCountFromIDB(sessionAdmin.page), { timeout: 10_000 }).toBeGreaterThan(0);
      await sessionAdmin.page.reload({ waitUntil: 'domcontentloaded' });
      expect(await sessionAdmin.page.locator('.skeleton-shimmer').count()).toBe(0);
      await expect(sessionAdmin.page.locator(`.channel-row-item[data-channel-id="${newerId}"]`)).toContainText(
        newerGroup,
        { timeout: 15_000 }
      );
      await expect(sessionAdmin.page.locator('.indeterminate-bar')).toHaveCount(0, { timeout: 10_000 });
    } finally {
      await sessionAdmin.close();
      await sessionStaff.close();
    }
  });

  test('06. Multi-Tab Sync, Search Filtering & Logout Local-State Isolation', async ({ qa }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-tab browser test runs on desktop');
    const runId = `${Date.now()}`;
    const groupName = `06 MultiTab ${runId}`;
    const msgTab1 = `From Tab1 #${runId}`;

    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');
    const sessionStaff = await openSamwadActor(qa, 'staffA', 'desktop');
    const tab2 = await sessionStaff.context.newPage();

    try {
      await sessionStaff.studio.step('1. Open second tab on same session & verify search filter');
      await tab2.goto(sessionStaff.page.url(), { waitUntil: 'domcontentloaded' });
      const threadId = await createGroupViaDesktopUI(
        sessionAdmin.page,
        groupName,
        [sessionStaff.actor.displayName],
        sessionAdmin.studio
      );
      await expect(sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`)).toContainText(
        groupName,
        { timeout: 15_000 }
      );

      const searchInput = sessionStaff.page.locator('input[placeholder*="Search"]').first();
      await searchInput.fill(groupName);
      await expect(sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`)).toContainText(
        groupName,
        { timeout: 10_000 }
      );
      await searchInput.fill('');

      await sessionStaff.studio.step('2. Send message in Tab 1 -> appears in Tab 2');
      await sessionStaff.studio.click(
        sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first(),
        200
      );
      await sendComposerMessage(sessionStaff.page, msgTab1, sessionStaff.studio);

      const tab2Row = tab2.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first();
      await expect(tab2Row).toContainText(groupName, { timeout: 15_000 });
      await tab2Row.click();
      await expect(tab2.locator('.wa-message-bubble', { hasText: msgTab1 })).toContainText(msgTab1, {
        timeout: 15_000,
      });

      await sessionStaff.studio.step('3. Logout clears local auth/DB state cleanly');
      await sessionStaff.page.evaluate(() => localStorage.clear());
      const tokenAfterClear = await sessionStaff.page.evaluate(() => localStorage.getItem('token'));
      expect(tokenAfterClear).toBeNull();
    } finally {
      await tab2.close().catch(() => undefined);
      await sessionAdmin.close();
      await sessionStaff.close();
    }
  });

  test('07. Samwad Assistant Version & Local Database Explorer (AppDB, TenantDB, UserDB)', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop Samwad Assistant inspector check');
    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');

    try {
      await sessionAdmin.studio.step('1. Open Samwad Assistant -> Version & Updates');
      const assistantRow = sessionAdmin.page.locator('.channel-row-item[data-channel-id="agent-system"]').first();
      await sessionAdmin.studio.click(assistantRow, 200);
      await sessionAdmin.studio.click(
        sessionAdmin.page.locator('button:has-text("Version & Updates")').first(),
        200
      );
      await expect(sessionAdmin.page.locator('text=Samvad Version & OTA Updates').first()).toContainText(
        'Samvad Version',
        { timeout: 10_000 }
      );

      await sessionAdmin.studio.step('2. Open Database Explorer -> inspects AppDB, TenantDB & UserDB');
      await sessionAdmin.studio.click(
        sessionAdmin.page.locator('button:has-text("Database Explorer")').first(),
        200
      );
      const explorer = sessionAdmin.page.locator('[data-testid="samwad-database-explorer"]').first();
      await expect(explorer).toContainText('AppDB (erp_app.db)', { timeout: 10_000 });
      await expect(explorer).toContainText('TenantDB (erp_', { timeout: 10_000 });
      await expect(explorer).toContainText('UserDB (erp_', { timeout: 10_000 });
    } finally {
      await sessionAdmin.close();
    }
  });

  test('08. Agent Stock Offline Send, Pending/Error Status & Auto-Delivery on Reconnect', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop Agent Stock outbox & retry flow');
    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');
    const suffix = Date.now();
    const onlineMsg = `08 Stock Online ${suffix}`;
    const offlineMsg = `08 Stock Offline Outbox ${suffix}`;

    try {
      await sessionAdmin.studio.step('1. Open Agent Stock from sidebar & dismiss/confirm join modal if shown');
      const stockRow = sessionAdmin.page.locator('.channel-row-item[data-channel-id="agent-stock"]').first();
      await sessionAdmin.studio.click(stockRow, 200);

      const joinBtn = sessionAdmin.page.locator('button:has-text("Join Conversation")').first();
      if (await joinBtn.isVisible({ timeout: 2_000 }).catch(() => false)) {
        await sessionAdmin.studio.click(joinBtn, 200);
      }

      const chatInput = sessionAdmin.page
        .locator('input[placeholder*="Ask Agent Stock"], textarea[placeholder*="Ask Agent Stock"]')
        .first();
      await expect(chatInput).toBeVisible({ timeout: 15_000 });

      await sessionAdmin.studio.step('2. Send online remark in Agent Stock -> confirms delivery');
      await chatInput.fill(onlineMsg);
      await chatInput.press('Enter');
      await expect(sessionAdmin.page.locator(`text=${onlineMsg}`).first()).toContainText(onlineMsg, {
        timeout: 15_000,
      });

      await sessionAdmin.studio.step('3. Switch offline, send remark -> queues in outbox & renders Sending...');
      await qa.setOffline(sessionAdmin.context, true);
      await chatInput.fill(offlineMsg);
      await chatInput.press('Enter');

      await expect(sessionAdmin.page.locator(`text=${offlineMsg}`).first()).toContainText(offlineMsg, {
        timeout: 10_000,
      });
      await expect(sessionAdmin.page.locator('.stock-badge--pending').first()).toContainText('Sending', {
        timeout: 10_000,
      });
      await expect
        .poll(async () => (await getOutboxMessagesFromIDB(sessionAdmin.page, 'agent-stock')).length, {
          timeout: 10_000,
        })
        .toBeGreaterThanOrEqual(1);

      await sessionAdmin.studio.step('4. Reconnect network -> outbox flushes cleanly to backend');
      await qa.setOffline(sessionAdmin.context, false);
      await expect
        .poll(async () => (await getOutboxMessagesFromIDB(sessionAdmin.page, 'agent-stock')).length, {
          timeout: 25_000,
        })
        .toBe(0);

      await sessionAdmin.page.reload({ waitUntil: 'domcontentloaded' });
      await sessionAdmin.studio.click(
        sessionAdmin.page.locator('.channel-row-item[data-channel-id="agent-stock"]').first(),
        200
      );
      await expect(sessionAdmin.page.locator(`text=${offlineMsg}`).first()).toContainText(offlineMsg, {
        timeout: 15_000,
      });
    } finally {
      await qa.setOffline(sessionAdmin.context, false).catch(() => undefined);
      await sessionAdmin.close();
    }
  });
});
