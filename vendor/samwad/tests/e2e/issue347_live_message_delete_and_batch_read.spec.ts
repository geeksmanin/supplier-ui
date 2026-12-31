import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  getNumericBadgeInRow,
  openSamwadActor,
  readUnreadNotificationsForThread,
  sendComposerMessage,
} from './fixtures/samwad.fixture';

test.describe('Issue #347: Full Thread & Message CRUD Live Sync + Batched Read Receipts', () => {
  test('05. Full E2E: Thread Create/Update/Delete & Message Create/Discard-Restore/Delete live across sessions + /read-batch', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-user desktop suite explicitly coordinates two sessions');

    const runId = `${Date.now()}`;
    const groupName = `QA Live CRUD ${runId}`;
    const renamedGroupName = `QA Renamed CRUD ${runId}`;
    const msgKeep = `01 Keep message #${runId}`;
    const msgDiscard = `02 Discard-toggle message #${runId}`;
    const msgDelete = `03 Delete-live message #${runId}`;

    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');
    const sessionStaff = await openSamwadActor(qa, 'staffA', 'desktop');

    // Passive network observer (zero page.route mocking) to verify /read-batch coalescing
    const staffReadRequests: string[] = [];
    sessionStaff.page.on('request', (req) => {
      if (req.method() !== 'POST') return;
      const url = req.url();
      if (url.includes('/notification/') && url.includes('read')) {
        staffReadRequests.push(url);
      }
    });

    try {
      // =========================================================================
      // 1. THREAD CREATE + MESSAGE CREATE
      // =========================================================================
      await sessionAdmin.studio.caption('1. Admin creates group & sends 3 real messages');
      const threadId = await createGroupViaDesktopUI(
        sessionAdmin.page,
        groupName,
        [sessionStaff.actor.displayName],
        sessionAdmin.studio
      );

      const adminRow = sessionAdmin.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first();
      await sessionAdmin.studio.click(adminRow, 200);
      await sendComposerMessage(sessionAdmin.page, msgKeep, sessionAdmin.studio);
      await sendComposerMessage(sessionAdmin.page, msgDiscard, sessionAdmin.studio);
      await sendComposerMessage(sessionAdmin.page, msgDelete, sessionAdmin.studio);

      await expect(sessionAdmin.page.locator('.wa-message-bubble', { hasText: msgDelete })).toContainText(msgDelete, {
        timeout: 10_000,
      });

      // =========================================================================
      // 2. RECIPIENT LIVE ARRIVAL + BATCHED READ RECEIPT
      // =========================================================================
      await sessionStaff.studio.caption('2. Staff A receives unread badge & opens chat -> /read-batch');
      const staffRow = sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first();
      await expect(staffRow).toContainText(msgDelete, { timeout: 15_000 });
      await expect
        .poll(() => getNumericBadgeInRow(sessionStaff.page, `.channel-row-item[data-channel-id="${threadId}"]`), {
          timeout: 15_000,
        })
        .toBeGreaterThanOrEqual(3);

      staffReadRequests.length = 0;
      await sessionStaff.studio.click(staffRow, 250);
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgKeep })).toContainText(msgKeep, {
        timeout: 15_000,
      });
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDiscard })).toContainText(msgDiscard, {
        timeout: 15_000,
      });
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDelete })).toContainText(msgDelete, {
        timeout: 15_000,
      });

      await expect
        .poll(() => staffReadRequests.some((u) => u.includes('/read-batch')), { timeout: 10_000 })
        .toBe(true);
      expect(staffReadRequests.filter((u) => u.includes('/entity/') && u.includes('/read')).length).toBe(0);

      await expect
        .poll(async () => (await readUnreadNotificationsForThread(qa.env.backendURL, sessionStaff.actor, threadId)).length, {
          timeout: 10_000,
        })
        .toBe(0);

      const readWindowEvents: any[] = await sessionStaff.page.evaluate(
        () => (window as any).__samwadReadEvents || []
      );
      expect(readWindowEvents.some((e) => e.event === 'samwad_channel_read')).toBe(true);
      expect(readWindowEvents.filter((e) => e.event === 'entity_notifications_read').length).toBe(0);

      // =========================================================================
      // 3. MESSAGE UPDATE (DISCARD -> LIVE VOID BADGE -> RESTORE)
      // =========================================================================
      await sessionAdmin.studio.caption('3. Admin discards & restores a message -> Staff A updates live');
      const discardBubbleAdmin = sessionAdmin.page.locator('.wa-message-bubble', { hasText: msgDiscard }).first();
      await discardBubbleAdmin.hover();
      await sessionAdmin.studio.click(discardBubbleAdmin.locator('button[aria-label="Message options"]').first(), 150);
      await sessionAdmin.studio.click(discardBubbleAdmin.locator('button:has-text("Discard message")').first(), 200);

      await expect(discardBubbleAdmin).toContainText('VOID / DISCARDED', { timeout: 8_000 });
      const discardBubbleStaff = sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDiscard }).first();
      await expect(discardBubbleStaff).toContainText('VOID / DISCARDED', { timeout: 15_000 });

      await discardBubbleAdmin.hover();
      await sessionAdmin.studio.click(discardBubbleAdmin.locator('button[aria-label="Message options"]').first(), 150);
      await sessionAdmin.studio.click(discardBubbleAdmin.locator('button:has-text("Restore message")').first(), 200);

      await expect(discardBubbleAdmin).not.toContainText('VOID / DISCARDED', { timeout: 8_000 });
      await expect(discardBubbleStaff).not.toContainText('VOID / DISCARDED', { timeout: 15_000 });

      // =========================================================================
      // 4. MESSAGE DELETE (OPTIMISTIC + LIVE RECIPIENT REMOVAL + SNIPPET ROLLBACK)
      // =========================================================================
      await sessionAdmin.studio.caption('4. Admin deletes latest message -> disappears live & snippet recalculates');
      const deleteBubbleAdmin = sessionAdmin.page.locator('.wa-message-bubble', { hasText: msgDelete }).first();
      await deleteBubbleAdmin.hover();
      await sessionAdmin.studio.click(deleteBubbleAdmin.locator('button[aria-label="Message options"]').first(), 150);
      await sessionAdmin.studio.click(deleteBubbleAdmin.locator('button:has-text("Delete message")').first(), 150);

      await expect(sessionAdmin.page.locator('text=Delete message?').first()).toBeVisible({ timeout: 5_000 });
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button:has-text("Delete")').last(), 250);

      await expect(sessionAdmin.page.locator('.wa-message-bubble', { hasText: msgDelete })).toHaveCount(0, {
        timeout: 8_000,
      });
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDelete })).toHaveCount(0, {
        timeout: 15_000,
      });
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDiscard })).toHaveCount(1);

      await expect(staffRow).toContainText(msgDiscard, { timeout: 10_000 });
      await expect
        .poll(() => getNumericBadgeInRow(sessionStaff.page, `.channel-row-item[data-channel-id="${threadId}"]`), {
          timeout: 8_000,
        })
        .toBe(0);

      await sessionStaff.studio.caption('5. Reload Staff A -> deleted message stays gone');
      await sessionStaff.page.reload({ waitUntil: 'domcontentloaded' });
      const reloadedRow = sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first();
      await expect(reloadedRow).toContainText(msgDiscard, { timeout: 15_000 });
      await sessionStaff.studio.click(reloadedRow, 200);
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDiscard })).toContainText(msgDiscard, {
        timeout: 15_000,
      });
      await expect(sessionStaff.page.locator('.wa-message-bubble', { hasText: msgDelete })).toHaveCount(0);

      // =========================================================================
      // 5. THREAD UPDATE (RENAME GROUP -> LIVE HOME UPDATE FOR RECIPIENT)
      // =========================================================================
      await sessionAdmin.studio.caption('6. Admin renames group -> Staff A sees updated name live');
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button[title="Menu"]').first(), 150);
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button:has-text("Group info")').first(), 200);

      const editTitleBtn = sessionAdmin.page.locator('button[title="Edit group name"]').first();
      await expect(editTitleBtn).toBeVisible({ timeout: 8_000 });
      await sessionAdmin.studio.click(editTitleBtn, 150);

      const titleInput = sessionAdmin.page.locator('button[title="Save title"]').locator('..').locator('input[type="text"]').first();
      await sessionAdmin.studio.fill(titleInput, renamedGroupName, 150);
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button[title="Save title"]').first(), 250);
      await sessionAdmin.studio.click(sessionAdmin.page.locator('button[aria-label="Close"]').first(), 300);
      await expect(sessionAdmin.page.locator('button[aria-label="Close"]')).toHaveCount(0, { timeout: 5_000 });

      await expect(adminRow).toContainText(renamedGroupName, { timeout: 10_000 });
      await expect(reloadedRow).toContainText(renamedGroupName, { timeout: 15_000 });
      await expect(sessionAdmin.page.getByRole('banner').first()).toContainText(renamedGroupName, { timeout: 10_000 });
      await expect(sessionStaff.page.getByRole('banner').first()).toContainText(renamedGroupName, { timeout: 15_000 });

      // =========================================================================
      // 6. THREAD DELETE (DELETE GROUP -> VANISHES LIVE FOR BOTH SESSIONS)
      // =========================================================================
      await sessionAdmin.studio.caption('7. Admin deletes group -> disappears live from Staff A');
      const adminHeaderMenuBtn = sessionAdmin.page.locator('header button[title="Menu"]').first();
      await sessionAdmin.studio.moveTo(adminHeaderMenuBtn);
      await adminHeaderMenuBtn.click();
      const deleteGroupMenuBtn = sessionAdmin.page.locator('header button:has-text("Delete group")').first();
      await expect(deleteGroupMenuBtn).toBeVisible({ timeout: 8_000 });
      await sessionAdmin.studio.click(deleteGroupMenuBtn, 300);

      await expect(sessionAdmin.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`)).toHaveCount(0, {
        timeout: 10_000,
      });
      await expect(sessionStaff.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`)).toHaveCount(0, {
        timeout: 15_000,
      });
      await sessionStaff.studio.caption(null);
      await sessionAdmin.studio.caption(null);
    } finally {
      await sessionAdmin.close();
      await sessionStaff.close();
    }
  });
});
