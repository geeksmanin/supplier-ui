import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { openSamwadActor } from './fixtures/samwad.fixture';

test.describe('Samwad Issue #359: Samwad Assistant Auto-Scrolls to Target Card on Action Click', () => {
  test('Clicking Quick Actions automatically scrolls the stream to the newly opened card', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-step Quick Actions scroll test runs on desktop');
    const sessionAdmin = await openSamwadActor(qa, 'admin', 'desktop');

    try {
      await sessionAdmin.studio.step('Open Samwad Assistant from sidebar');
      const assistantRow = sessionAdmin.page
        .locator('.channel-row-item[data-channel-id="agent-system"]')
        .first();
      await assistantRow.waitFor({ state: 'visible', timeout: 15_000 });
      await sessionAdmin.studio.click(assistantRow, 200);

      const stream = sessionAdmin.page.getByTestId('system-agent-chat-stream');
      await stream.waitFor({ state: 'visible', timeout: 10_000 });

      // Click several actions so the stream overflows and requires scrolling to reach the latest card
      await sessionAdmin.studio.step('Click Switch Branch, Font & Theme, and My Profile actions');
      await sessionAdmin.studio.click(
        sessionAdmin.page.locator('[data-testid="system-assistant-action-list"] button:has-text("Switch Branch")').first(),
        150
      );
      await sessionAdmin.page.evaluate(() => {
        const scroller = document.querySelector('[data-testid="system-agent-scroll-body"]');
        if (scroller) scroller.scrollTop = 0;
      });

      await sessionAdmin.studio.click(
        sessionAdmin.page.locator('[data-testid="system-assistant-action-list"] button:has-text("Font & Theme")').first(),
        150
      );
      await sessionAdmin.page.evaluate(() => {
        const scroller = document.querySelector('[data-testid="system-agent-scroll-body"]');
        if (scroller) scroller.scrollTop = 0;
      });

      await sessionAdmin.studio.click(
        sessionAdmin.page.locator('[data-testid="system-assistant-action-list"] button:has-text("My Profile")').first(),
        250
      );

      const profileCard = sessionAdmin.page.locator('[data-testid="system-assistant-card-profile"]').last();
      await expect(profileCard).toBeVisible({ timeout: 10_000 });

      // Wait for smooth scrollIntoView to bring the latest card into the scroll container's visible viewport
      await expect
        .poll(
          async () =>
            sessionAdmin.page.evaluate(() => {
              const scroller = document.querySelector('[data-testid="system-agent-scroll-body"]');
              const cards = document.querySelectorAll('[data-testid="system-assistant-card-profile"]');
              const card = cards[cards.length - 1];
              if (!scroller || !card) return { scrolled: false, inView: false };
              const sRect = scroller.getBoundingClientRect();
              const cRect = card.getBoundingClientRect();
              return {
                scrolled: scroller.scrollTop > 0,
                inView: cRect.top >= sRect.top - 16 && cRect.top < sRect.bottom,
              };
            }),
          { timeout: 5_000 }
        )
        .toEqual({ scrolled: true, inView: true });
    } finally {
      await sessionAdmin.close();
    }
  });
});
