import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  getCachedThreadCountFromIDB,
  getOutboxMessagesFromIDB,
  openSamwadActor,
  sendComposerMessage,
} from '../fixtures/samwad.fixture';

test.describe('Samwad Offline Outbox Reconciliation & Cache-First Navigation', () => {
  test('04. Offline outbox flushes & reconciles missed chats on reconnect; Home <-> Chat stays flicker-free', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-actor spec runs once across explicit contexts');
    const runId = `${Date.now()}`;
    const groupName = `QA Offline Group ${runId}`;
    const missedGroupName = `QA Missed Group ${runId}`;

    const sessionA = await openSamwadActor(qa, 'admin', 'desktop');
    const sessionB = await openSamwadActor(qa, 'staffA', 'desktop');

    try {
      const threadId = await createGroupViaDesktopUI(
        sessionA.page,
        groupName,
        [sessionB.actor.displayName],
        sessionA.studio
      );

      await sessionA.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();
      await sessionB.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();

      await sessionB.studio.step('Staff A goes offline and queues message into IndexedDB outbox');
      await qa.setOffline(sessionB, true);
      await expect(sessionB.page.locator('div[role="status"]')).toContainText('Waiting for network', {
        timeout: 10_000,
      });

      const offlineMsg = `Offline Outbox ${runId}`;
      await sendComposerMessage(sessionB.page, offlineMsg, sessionB.studio);
      await expect
        .poll(async () => {
          const outbox = await getOutboxMessagesFromIDB(sessionB.page);
          return outbox.filter((m: any) =>
            String(m?.payload?.content || m?.messageProps?.content || m?.content || '').includes(offlineMsg)
          ).length;
        }, { timeout: 10_000 })
        .toBeGreaterThanOrEqual(1);

      const missedMsg = `Missed While Offline ${runId}`;
      await sendComposerMessage(sessionA.page, missedMsg, sessionA.studio);
      const missedGroupId = await createGroupViaDesktopUI(
        sessionA.page,
        missedGroupName,
        [sessionB.actor.displayName],
        sessionA.studio
      );

      await sessionB.studio.step('Staff A reconnects: outbox flushes and missed group reconciles live');
      await qa.setOffline(sessionB, false);
      await expect
        .poll(async () => {
          const outbox = await getOutboxMessagesFromIDB(sessionB.page);
          return outbox.filter((m: any) =>
            String(m?.payload?.content || m?.messageProps?.content || m?.content || '').includes(offlineMsg)
          ).length;
        }, { timeout: 20_000 })
        .toBe(0);

      await sessionA.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();
      await expect(
        sessionA.page.locator('.wa-message-bubble', { hasText: offlineMsg })
      ).toContainText(offlineMsg, { timeout: 15_000 });
      await expect(
        sessionB.page.locator('.wa-message-bubble', { hasText: missedMsg })
      ).toContainText(missedMsg, { timeout: 20_000 });
      await expect(
        sessionB.page.locator(`.channel-row-item[data-channel-id="${missedGroupId}"]`)
      ).toContainText(missedGroupName, { timeout: 20_000 });

      await sessionB.studio.step('Verify IndexedDB cache hydration & zero blocking shimmer on navigation');
      await expect.poll(() => getCachedThreadCountFromIDB(sessionB.page), { timeout: 10_000 }).toBeGreaterThan(0);
      await sessionB.page.locator('.channel-row-item', { hasText: missedGroupName }).first().click();
      expect(await sessionB.page.locator('.skeleton-shimmer').count()).toBe(0);
    } finally {
      await sessionA.close();
      await sessionB.close();
    }
  });
});
