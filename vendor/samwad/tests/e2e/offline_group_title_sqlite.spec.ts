import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { createGroupViaDesktopUI, openSamwadActor } from './fixtures/samwad.fixture';

test.describe('Samwad Offline Group Title from Local SQLite', () => {
  test('1. Opening a cached group chat offline shows local SQLite group name instead of Chat Conversation', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop fixture creates group via desktop UI');
    const suffix = Date.now().toString().slice(-5);
    const groupTitle = `Offline SQLite Group ${suffix}`;

    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');
    const sessionStaff = await openSamwadActor(qa, 'staffA', 'desktop');
    const { page, studio } = sessionAdmin;

    try {
      await studio.step('Create group via UI so local SQLite caches it');
      const threadId = await createGroupViaDesktopUI(
        page,
        groupTitle,
        [sessionStaff.actor.displayName],
        studio
      );
      const groupRow = page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).first();
      await expect(groupRow).toContainText(groupTitle, { timeout: 15_000 });

      await studio.step('Go offline and open the group chat directly');
      await page.context().setOffline(true);
      await page.goto(`${qa.env.portalURL}/#/?channel=${encodeURIComponent(String(threadId))}`, {
        waitUntil: 'domcontentloaded',
      });

      await expect(page.getByText(groupTitle).first()).toBeVisible({ timeout: 15_000 });
      await expect(page.locator('#root')).not.toContainText('Chat Conversation');
    } finally {
      await page.context().setOffline(false).catch(() => {});
      await sessionAdmin.close();
      await sessionStaff.close();
    }
  });
});
