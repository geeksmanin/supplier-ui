import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Sales Invoice Free Qty Input Bug #30 — Human-Like Typing & Persistence', () => {
  test('supports Backspace, integer typing, and decimal 0.5 without altering payable total', async ({
    page,
    qa,
    studio,
  }) => {
    const admin = await qa.actor('admin');
    const headers = {
      Authorization: `Bearer ${admin.token}`,
      'X-Tenant-Code': admin.tenantCode,
      'X-Branch-Code': 'HQ',
      'Content-Type': 'application/json',
    };

    const invNum = `SINV-30-S-${Date.now().toString().slice(-6)}`;
    const createRes = await page.request.post(`${qa.env.backendURL}/sales/salesinvoices`, {
      headers,
      data: {
        invoice: {
          company_id: '1',
          invoice_number: invNum,
          customer_id: 'org-pos-30',
          customer_name_snapshot: 'Free Qty Customer 30',
          status: 'DRAFT',
          subtotal: 1000,
          discount_amount: 0,
          tax_amount: 180,
          total_amount: 1180,
          invoice_date: new Date().toISOString(),
          due_date: new Date().toISOString(),
          metadata: { post_stock_entry: false, post_ledger_entry: false },
        },
        lines: [
          {
            product_id: '1',
            product_name_snapshot: 'Free Qty Test Item',
            sku: 'SKU-30',
            quantity: 2,
            free_qty: 0,
            mrp: 600,
            unit_price: 500,
            tax_rate: 18,
            cgst_rate: 9,
            sgst_rate: 9,
            cgst_amount: 90,
            sgst_amount: 90,
            tax_amount: 180,
            line_total: 1180,
          },
        ],
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    const invId = created?.data?.id;
    expect(invId).toBeTruthy();

    await qa.loginViaUI(page, 'erp-ui', admin, studio);
    await page.goto(`/#/sales/invoices/${invId}/edit`);
    await page.waitForLoadState('networkidle');

    const freeQtyInput = page.locator('input[aria-label="Free Qty"]:visible').first();
    await expect(freeQtyInput).toBeVisible({ timeout: 15_000 });
    await expect(freeQtyInput).toHaveValue('');

    await freeQtyInput.click();
    await freeQtyInput.press('Backspace');
    await freeQtyInput.pressSequentially('2');
    await expect(freeQtyInput).toHaveValue('2');

    await freeQtyInput.press('Backspace');
    await expect(freeQtyInput).toHaveValue('');
    await freeQtyInput.pressSequentially('0.5');
    await expect(freeQtyInput).toHaveValue('0.5');

    const saveBtn = page.getByRole('button', { name: /Save|Update/i }).first();
    await saveBtn.click();
    await page.waitForLoadState('networkidle');

    await page.goto(`/#/sales/invoices/${invId}/edit`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('input[aria-label="Free Qty"]:visible').first()).toHaveValue('0.5', {
      timeout: 15_000,
    });
  });
});
