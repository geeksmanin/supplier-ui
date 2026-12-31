import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  getNumericBadgeInRow,
  openSamwadActor,
  sendComposerMessage,
} from '../fixtures/samwad.fixture';

test.describe('Samwad Group Creation & Multi-Participant Live Sync', () => {
  test('02. Create group with User B, then add User C and verify live notification & messaging without reload', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-actor spec runs once across explicit viewports');
    const runId = `${Date.now()}`;
    const groupName = `QA Ops Group ${runId}`;

    const sessionA = await openSamwadActor(qa, 'admin', 'desktop');
    const sessionB = await openSamwadActor(qa, 'staffA', 'desktop');
    const sessionC = await openSamwadActor(qa, 'staffB', 'desktop');

    try {
      await sessionA.studio.step('User A creates operational group with Staff A');
      const threadId = await createGroupViaDesktopUI(
        sessionA.page,
        groupName,
        [sessionB.actor.displayName],
        sessionA.studio
      );

      // Staff B (User C) must NOT see the group before being added
      await expect(
        sessionC.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`)
      ).toHaveCount(0);

      // User A opens group and sends welcome message
      await sessionA.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();
      const welcomeMsg = `Welcome Staff A ${runId}`;
      await sendComposerMessage(sessionA.page, welcomeMsg, sessionA.studio);
      await expect(
        sessionA.page.locator('.wa-message-bubble', { hasText: welcomeMsg })
      ).toContainText(welcomeMsg);

      // Staff A sees the group live without reload with unread badge >= 1
      await sessionB.studio.step('Staff A sees new group live without reload');
      const rowB = sessionB.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`);
      await expect(rowB).toContainText(groupName, { timeout: 15_000 });
      await expect
        .poll(() => getNumericBadgeInRow(sessionB.page, `.channel-row-item[data-channel-id="${threadId}"]`), {
          timeout: 15_000,
        })
        .toBeGreaterThanOrEqual(1);

      // User A adds Staff B (User C) via Group Info -> Add participants
      await sessionA.studio.step('User A adds Staff B to group via Group Info');
      await sessionA.page.locator('button[title="Menu"]').click();
      await sessionA.page.locator('button:has-text("Group info")').click();
      await sessionA.page.getByText('Add participants').first().click();

      const addSearch = sessionA.page.locator('input[placeholder="Search staff to add..."]').first();
      await addSearch.fill(sessionC.actor.displayName);
      await sessionA.page.getByText(sessionC.actor.displayName).first().click();
      const addSelectedBtn = sessionA.page.locator('button:has-text("Add Selected")').first();
      await expect(addSelectedBtn).toBeEnabled({ timeout: 5_000 });
      await addSelectedBtn.click();

      // Staff B receives live group & SSE notification toast without reload or polling
      await sessionC.studio.step('Staff B receives participant_added SSE toast & group appears live');
      const rowC = sessionC.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`);
      await Promise.all([
        expect(rowC).toContainText(groupName, { timeout: 15_000 }),
        expect(sessionC.page.getByText('Added to Conversation').first()).toContainText('Added to Conversation', {
          timeout: 15_000,
        }),
      ]);

      // Staff B sends a live message immediately
      await rowC.click();
      const replyMsg = `Staff B joined live ${runId}`;
      await sendComposerMessage(sessionC.page, replyMsg, sessionC.studio);
      await expect(
        sessionA.page.locator('.wa-message-bubble', { hasText: replyMsg })
      ).toContainText(replyMsg, { timeout: 15_000 });
    } finally {
      await sessionA.close();
      await sessionB.close();
      await sessionC.close();
    }
  });
});
