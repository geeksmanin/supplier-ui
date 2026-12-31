import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { openSamwadActor } from './fixtures/samwad.fixture';

test.describe('Agent Stock Mobile Common Chat Single Tap', () => {
  test('1. Opening Common Chat in Agent Stock mobile succeeds on the first tap even while search input is focused', async ({
    qa,
  }, testInfo) => {
    test.skip(!testInfo.project.name.includes('mobile'), 'Mobile-only tap verification');
    const session = await openSamwadActor(qa, 'admin', 'mobile');
    const { page, studio } = session;

    try {
      await studio.step('Open Agent Stock on mobile');
      const agentRow = page.getByText('Agent Stock', { exact: false }).first();
      await expect(agentRow).toBeVisible({ timeout: 20_000 });
      await agentRow.tap();

      const searchInput = page.locator('input[placeholder*="Search catalogue items" i]').first();
      await expect(searchInput).toBeVisible({ timeout: 20_000 });

      await studio.step('Focus search input and tap Common Chat row once');
      await searchInput.tap();
      await expect(searchInput).toBeFocused();

      const pinnedRow = page.locator('.stock-pinned-row').first();
      await expect(pinnedRow).toBeVisible({ timeout: 10_000 });
      await pinnedRow.tap();

      const drilldown = page.locator('.stock-drilldown-slide');
      await expect(drilldown).toHaveCount(1, { timeout: 10_000 });
      await expect(drilldown.first()).toContainText('Stock Operations & Common Activity Chat', {
        timeout: 10_000,
      });
    } finally {
      await session.close();
    }
  });
});
