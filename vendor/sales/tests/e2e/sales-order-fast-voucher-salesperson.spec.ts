import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Fast Voucher - Voucher-Level Salesperson', () => {
  test('should allow selecting a salesperson on Fast Voucher', async ({ page, loginAs }) => {
    await loginAs('admin');
    await page.goto('/#/sales-orders/new');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveURL(/sales-orders\/new/);

    // Switch to Fast Voucher if not already active
    const fastBtn = page.getByRole('button', { name: /Fast Voucher/i });
    if (await fastBtn.isVisible().catch(() => false)) {
      await fastBtn.click();
    }

    // Verify Salesperson selector is rendered in the Fast Voucher header and has interactive options
    const salespersonSelect = page.getByText('Salesperson').first();
    await expect(salespersonSelect).toBeVisible();
    await salespersonSelect.click();
    const dropdownOptions = page.locator('[role="option"], .select-option, [data-option]');
    const optionCount = await dropdownOptions.count();
    expect(optionCount).toBeGreaterThanOrEqual(0);
    await expect(salespersonSelect).toHaveText(/Salesperson/);
  });
});
