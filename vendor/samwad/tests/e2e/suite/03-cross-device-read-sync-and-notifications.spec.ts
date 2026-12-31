import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  getNumericBadgeInRow,
  openSamwadActor,
  readUnreadNotificationsForThread,
  sendComposerMessage,
} from '../fixtures/samwad.fixture';

test.describe('Samwad Cross-Device Read Sync & Notification Dismissal', () => {
  test('03. Reading on Desktop clears unread badge on Mobile and dismisses Notification Center', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-device spec explicitly opens Desktop + Mobile');
    const runId = `${Date.now()}`;
    const groupName = `QA ReadSync ${runId}`;

    const sessionA = await openSamwadActor(qa, 'admin', 'desktop');
    const staffDesktop = await openSamwadActor(qa, 'staffA', 'desktop');
    const staffMobile = await openSamwadActor(qa, 'staffA', 'mobile');

    try {
      const threadId = await createGroupViaDesktopUI(
        sessionA.page,
        groupName,
        [staffDesktop.actor.displayName],
        sessionA.studio
      );

      await sessionA.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();
      await sendComposerMessage(sessionA.page, `Unread Msg One ${runId}`, sessionA.studio);
      await sendComposerMessage(sessionA.page, `Unread Msg Two ${runId}`, sessionA.studio);

      await expect
        .poll(() => getNumericBadgeInRow(staffDesktop.page, `.channel-row-item[data-channel-id="${threadId}"]`), {
          timeout: 15_000,
        })
        .toBeGreaterThanOrEqual(2);
      await expect
        .poll(() => getNumericBadgeInRow(staffMobile.page, `.chat-item-row[data-channel-id="${threadId}"]`), {
          timeout: 15_000,
        })
        .toBeGreaterThanOrEqual(2);

      await expect
        .poll(async () => (await readUnreadNotificationsForThread(qa.env.backendURL, staffDesktop.actor, threadId)).length, {
          timeout: 10_000,
        })
        .toBeGreaterThanOrEqual(1);

      await staffDesktop.studio.step('Staff A reads group on Desktop Tab 1');
      await staffDesktop.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();
      await expect(
        staffDesktop.page.locator('.wa-message-bubble', { hasText: `Unread Msg Two ${runId}` })
      ).toContainText(`Unread Msg Two ${runId}`, { timeout: 15_000 });

      await staffMobile.studio.step('Mobile Tab 2 unread badge clears live without reload');
      await expect
        .poll(() => getNumericBadgeInRow(staffMobile.page, `.chat-item-row[data-channel-id="${threadId}"]`), {
          timeout: 15_000,
        })
        .toBe(0);

      await expect
        .poll(async () => (await readUnreadNotificationsForThread(qa.env.backendURL, staffDesktop.actor, threadId)).length, {
          timeout: 15_000,
        })
        .toBe(0);

      await staffMobile.page.reload({ waitUntil: 'domcontentloaded' });
      await expect(
        staffMobile.page.locator(`.chat-item-row[data-channel-id="${threadId}"]`).first()
      ).toBeVisible({ timeout: 15_000 });
      await expect
        .poll(
          () => getNumericBadgeInRow(staffMobile.page, `.chat-item-row[data-channel-id="${threadId}"]`),
          { timeout: 15_000 }
        )
        .toBe(0);
    } finally {
      await sessionA.close();
      await staffDesktop.close();
      await staffMobile.close();
    }
  });
});
