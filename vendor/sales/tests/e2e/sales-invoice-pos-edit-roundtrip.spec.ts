import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Sales Invoice Edit - POS Pricing & Discount Round-Trip (Issue #87)', () => {
  test('should restore MRP, Selling Price, and Item Discount when editing POS-generated invoice', async ({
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

    const invNum = `SINV-87-${Date.now().toString().slice(-6)}`;
    const createRes = await page.request.post(`${qa.env.backendURL}/sales/salesinvoices`, {
      headers,
      data: {
        invoice: {
          company_id: '1',
          invoice_number: invNum,
          customer_id: 'org-pos-87',
          customer_name_snapshot: 'Apollo Pharmacy POS 87',
          customer_snapshot_json: {
            id: 'org-pos-87',
            name: 'Apollo Pharmacy POS 87',
          },
          status: 'PAID',
          subtotal: 2200,
          discount_amount: 0,
          tax_amount: 396,
          total_amount: 2596,
          invoice_date: new Date().toISOString(),
          due_date: new Date().toISOString(),
          metadata: { post_stock_entry: false, post_ledger_entry: false },
        },
        lines: [
          {
            product_id: '1',
            product_name_snapshot: 'POS Item 87',
            sku: 'SKU-87',
            quantity: 1,
            free_qty: 2,
            mrp: 3000,
            unit_price: 2600,
            discount_amount: 400,
            discount_percent: 15.38,
            tax_rate: 18,
            cgst_rate: 9,
            sgst_rate: 9,
            cgst_amount: 198,
            sgst_amount: 198,
            tax_amount: 396,
            line_total: 2596,
          },
        ],
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    const invId = created?.data?.id;
    expect(invId).toBeTruthy();

    await qa.loginViaUI(page, 'erp-ui', admin, studio);

    await studio.step('Open POS-generated Sales Invoice in Edit mode');
    await page.goto(`/#/sales/invoices/${invId}/edit`);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(new RegExp(`#/sales/invoices/${invId}/edit`));

    await studio.step('Verify MRP, Unit Price, Item Discount, Free Qty, and Customer Name are restored in the DOM');
    await expect(
      page.getByText('Apollo Pharmacy POS 87').or(page.locator('input[value="Apollo Pharmacy POS 87"]')).first()
    ).toBeVisible();
    await expect(page.getByText('MRP (₹)').first()).toContainText('MRP (₹)');
    await expect(page.getByText('Disc (₹)').first()).toContainText('Disc (₹)');
    await expect(page.getByText('Free Qty').first()).toContainText('Free Qty');
    await expect(page.locator('input[value="3000"]').first()).toHaveValue('3000');
    await expect(page.locator('input[value="2600"]').first()).toHaveValue('2600');
    await expect(page.locator('input[value="400"]').first()).toHaveValue('400');
    await expect(page.locator('input[aria-label="Free Qty"]').first()).toHaveValue('2');
  });

  test('should display Walk-in / snapshot customer name when POS invoice has no customer_id', async ({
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

    const invNum = `SINV-87-WALKIN-${Date.now().toString().slice(-6)}`;
    const createRes = await page.request.post(`${qa.env.backendURL}/sales/salesinvoices`, {
      headers,
      data: {
        invoice: {
          company_id: '1',
          invoice_number: invNum,
          customer_id: '',
          customer_name_snapshot: 'Walk-in Retail Customer',
          status: 'PAID',
          subtotal: 2200,
          discount_amount: 0,
          tax_amount: 396,
          total_amount: 2596,
          invoice_date: new Date().toISOString(),
          due_date: new Date().toISOString(),
          metadata: { post_stock_entry: false, post_ledger_entry: false },
        },
        lines: [
          {
            product_id: '1',
            product_name_snapshot: 'POS Walk-in Item',
            sku: 'SKU-87-W',
            quantity: 1,
            mrp: 3000,
            unit_price: 2600,
            discount_amount: 400,
            discount_percent: 15.38,
            tax_rate: 18,
            cgst_rate: 9,
            sgst_rate: 9,
            cgst_amount: 198,
            sgst_amount: 198,
            tax_amount: 396,
            line_total: 2596,
          },
        ],
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    const invId = created?.data?.id;
    expect(invId).toBeTruthy();

    await qa.loginViaUI(page, 'erp-ui', admin, studio);

    await studio.step('Open Walk-in POS Sales Invoice in Edit mode');
    await page.goto(`/#/sales/invoices/${invId}/edit`);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(new RegExp(`#/sales/invoices/${invId}/edit`));

    await studio.step('Verify Walk-in Retail Customer name is visible in Customer Account card');
    await expect(page.getByText('Walk-in Retail Customer').first()).toBeVisible();
  });
});
