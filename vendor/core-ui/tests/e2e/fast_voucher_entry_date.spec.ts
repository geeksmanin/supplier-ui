import { qaTest as test, expect } from '../../e2e';

test.describe('Core UI FastVoucher — Editable Entry Date Header Control', () => {
  test('renders editable Entry Date input in FastVoucherHeaderRibbon when onEntryDateChange is wired', async ({
    page,
    qa,
    studio,
  }) => {
    const admin = await qa.actor('admin');
    await qa.loginViaUI(page, 'erp-ui', admin, studio);

    await studio.step('Navigate to New Purchase Invoice and verify editable Entry Date input');
    await page.goto('/#/purchase-invoices/new');
    await page.waitForLoadState('networkidle');

    const entryDateInput = page.getByLabel('Entry Date').first();
    await expect(entryDateInput).toBeVisible({ timeout: 15_000 });
    await expect(entryDateInput).toBeEnabled();

    const todayStr = new Date().toISOString().slice(0, 10);
    await expect(entryDateInput).toHaveValue(todayStr);

    await entryDateInput.fill('2026-11-12');
    await expect(entryDateInput).toHaveValue('2026-11-12');
  });
});
