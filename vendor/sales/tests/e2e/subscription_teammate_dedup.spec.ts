import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Subscription Form - Teammate & Sales Person Deduplication (crmIssueTracker#144)', () => {
  test('should not render duplicate teammate names when merging HR staff and employee contacts', async ({ page, loginAs }) => {
    await loginAs('admin');
    await page.waitForLoadState('networkidle');

    // Navigate from Dashboard -> Sales -> Subscriptions -> New Subscription
    await page.getByRole('button', { name: /Sales/i }).first().click();
    await page.getByRole('link', { name: /Subscriptions/i }).first().click().catch(async () => {
      await page.getByRole('button', { name: /Subscriptions/i }).first().click();
    });
    await page.waitForLoadState('networkidle');

    const newSubBtn = page.getByRole('button', { name: /New Subscription/i }).first();
    await expect(newSubBtn).toBeVisible();
    await newSubBtn.click();
    await page.waitForLoadState('networkidle');

    // Open Teammate dropdown and verify no duplicate names exist
    const teammatePlaceholder = page.getByText('Select Teammate...').first();
    await expect(teammatePlaceholder).toBeVisible();
    await teammatePlaceholder.click();

    const optionItems = page.locator('[role="option"]');
    const optionCount = await optionItems.count();
    expect(optionCount).toBeGreaterThan(0);

    const rawLabels = (await optionItems.allTextContents())
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    // Strip optional " (Team Name)" suffix to detect same person appearing twice
    const baseNames = rawLabels.map((label) =>
      label.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase()
    );
    const uniqueBaseNames = new Set(baseNames);
    expect(uniqueBaseNames.size).toBe(baseNames.length);
  });
});
