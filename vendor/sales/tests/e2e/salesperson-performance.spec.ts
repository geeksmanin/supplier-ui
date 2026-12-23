import { qaTest, expect } from '@geeksman/core-ui/e2e';

qaTest.describe('Salesperson Performance E2E', () => {
  qaTest('navigates from dashboard to Salesperson Performance & Profitability and links to HR Damages', async ({ page, studio }) => {
    await page.goto('/#/dashboard');
    await page.waitForLoadState('networkidle');

    // Navigate via UI sidebar to Sales -> Salesperson Performance
    const salesNav = page.getByText('Sales', { exact: true }).first();
    if (await salesNav.isVisible()) {
      await salesNav.click();
    }
    const perfNav = page.getByText('Salesperson Performance', { exact: true }).first();
    await expect(perfNav).toBeVisible({ timeout: 10000 });
    await perfNav.click();

    await expect(page.getByText('Salesperson Performance & Profitability')).toBeVisible({ timeout: 10000 });

    // Click Manage Damages (HR) button and verify navigation to HR Salesperson Damages
    const manageDamagesBtn = page.getByRole('button', { name: 'Manage Damages (HR)' });
    await expect(manageDamagesBtn).toBeVisible({ timeout: 10000 });
    await manageDamagesBtn.click();
    await expect(page.getByText('Salesperson Product Damage Tracking')).toBeVisible({ timeout: 10000 });

    if (studio) {
      await studio.caption('Salesperson Performance linked to HR Damages');
    }
  });
});
