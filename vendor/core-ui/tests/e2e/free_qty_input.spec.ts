import { qaTest as test, expect } from '../../e2e';

test.describe('Core UI FastVoucher — Free Qty Human-Like Typing (Issue #30)', () => {
  test('supports Backspace, integer typing, and decimal 0.5 in VoucherQuickRowStepperQtySection', async ({
    page,
    qa,
    studio,
  }) => {
    const admin = await qa.actor('admin');
    await qa.loginViaUI(page, 'erp-ui', admin, studio);

    await studio.step('Navigate to New Purchase Invoice and test Free Qty input in Quick Row Stepper');
    await page.goto('/#/purchase-invoices/new');
    await page.waitForLoadState('networkidle');

    const freeQtyInput = page.locator('input[aria-label="Free Qty"]:visible').first();
    await expect(freeQtyInput).toBeVisible({ timeout: 15_000 });
    await expect(freeQtyInput).toHaveValue('');
    await expect(freeQtyInput).toHaveAttribute('placeholder', '0');

    await freeQtyInput.click();
    await freeQtyInput.press('Backspace');
    await freeQtyInput.pressSequentially('2');
    await expect(freeQtyInput).toHaveValue('2');

    await freeQtyInput.press('Backspace');
    await expect(freeQtyInput).toHaveValue('');
    await freeQtyInput.pressSequentially('0.5');
    await expect(freeQtyInput).toHaveValue('0.5');
  });
});
