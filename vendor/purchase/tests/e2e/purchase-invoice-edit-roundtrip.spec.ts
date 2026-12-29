import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Purchase Invoice Edit - Full Field Restoration Round-Trip (Issue #88)', () => {
  test('should restore all product, pricing, discount, GST, batch, and tax-inclusive fields and preserve totals on save', async ({
    page,
    qa,
    studio,
  }, testInfo) => {
    const isMobile = testInfo.project.name.includes('mobile');
    const admin = await qa.actor('admin');
    const headers = {
      Authorization: `Bearer ${admin.token}`,
      'X-Tenant-Code': admin.tenantCode,
      'X-Branch-Code': 'HQ',
      'Content-Type': 'application/json',
    };

    const vendorInvNum = `VINV-88-${Date.now().toString().slice(-6)}`;
    const createRes = await page.request.post(`${qa.env.backendURL}/purchase/purchaseinvoices`, {
      headers,
      data: {
        vendor_invoice_number: vendorInvNum,
        supplier_id: '1',
        supplier_name: 'Realme Distributor',
        invoice_date: new Date().toISOString(),
        document_date: new Date().toISOString(),
        metadata: { post_stock_entry: false, post_ledger_entry: false },
        items: [
          {
            product_id: '1',
            item_code: 'SKU-REALME-18W',
            item_name: 'ADAPTER - REALME 18 WATT',
            hsn_code: '85044090',
            uom: 'Box',
            packaging_size: 10,
            quantity: 19,
            free_qty: 2,
            unit_price: 999,
            discount_type: 'PERCENTAGE',
            discount_value: 2,
            discount_amount: 379.62,
            tax_rate: 18,
            taxable_amount: 18601.38,
            tax_amount: 3348.25,
            tax_inclusive: false,
            mrp: 2500,
            sales_price: 800,
            batch_number: 'BATCH-88',
            notes: 'Adapter remarks',
          },
          {
            product_id: '2',
            item_code: 'SKU-INCL-88',
            item_name: 'Inclusive GST Cable',
            hsn_code: '85444290',
            uom: 'Unit',
            packaging_size: 1,
            quantity: 2,
            free_qty: 0,
            unit_price: 1180,
            tax_rate: 18,
            tax_amount: 360,
            tax_inclusive: true,
            mrp: 1500,
            sales_price: 1300,
            notes: 'Inclusive line remarks',
          },
        ],
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    const invId = created?.data?.id;
    expect(invId).toBeTruthy();

    await qa.loginViaUI(page, 'erp-ui', admin, studio);

    await studio.step('Open Purchase Invoice in Edit mode');
    await page.goto(`/#/purchase-invoices/${invId}/edit`);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(new RegExp(`#/purchase-invoices/${invId}/edit`));

    await studio.step('Verify all restored product, pricing, discount, GST, batch, Free Qty, and remark fields in DOM');
    await expect(page.getByText('ADAPTER - REALME 18 WATT').first()).toContainText('ADAPTER - REALME 18 WATT', {
      timeout: 15_000,
    });
    await expect(page.getByText('Inclusive GST Cable').first()).toContainText('Inclusive GST Cable');

    if (isMobile) {
      await expect(page.getByText('₹999').first()).toContainText('999');
      await expect(page.getByText('Tax: 18%').first()).toContainText('18%');
      await expect(page.getByText('Batch: BATCH-88').first()).toContainText('BATCH-88');
    } else {
      await expect(page.getByText('HSN: 85044090').first()).toContainText('85044090');
      await expect(page.getByText('MRP: ₹2500.00').first()).toContainText('2500.00');
      await expect(page.getByText('Sale: ₹800.00').first()).toContainText('800.00');
      await expect(page.getByText('Batch: BATCH-88').first()).toContainText('BATCH-88');
      await expect(page.getByText('GST: 18%').first()).toContainText('18%');
      await expect(page.getByText('Disc: 2%').first()).toContainText('2%');
      await expect(page.getByText('Adapter remarks').first()).toContainText('Adapter remarks');
      await expect(page.getByTestId('fast-voucher-row-qty-0').first()).toContainText('19');
      await expect(page.getByText('Free Qty').first()).toContainText('Free Qty');
      await expect(page.locator('td', { hasText: /^2$/ }).first()).toContainText('2');
      await expect(page.getByText('₹999.00').first()).toContainText('999.00');
      await expect(page.getByText('MRP: ₹1500.00').first()).toContainText('1500.00');
      await expect(page.getByText('Sale: ₹1300.00').first()).toContainText('1300.00');
      await expect(page.getByText('₹2360.00').first()).toContainText('2360.00');
    }

    await studio.step('Save Purchase Invoice without modifying lines and verify totals & fields persist');
    const saveBtn = page.getByRole('button', { name: /Save|Update/i }).first();
    await expect(saveBtn).toBeEnabled({ timeout: 10_000 });
    await saveBtn.click();
    await page.waitForLoadState('networkidle');

    // Re-fetch from backend API to verify zero drift in stored line fields & totals
    const getAfterRes = await page.request.get(`${qa.env.backendURL}/purchase/purchaseinvoices/${invId}`, {
      headers,
    });
    expect(getAfterRes.status()).toBe(200);
    const getAfter = await getAfterRes.json();
    const lines = getAfter?.data?.lines || [];
    expect(lines.length).toBe(2);

    const line0 = lines[0];
    expect(line0.item_name).toBe('ADAPTER - REALME 18 WATT');
    expect(Number(line0.quantity)).toBe(19);
    expect(Number(line0.free_qty)).toBe(2);
    expect(Number(line0.unit_price)).toBe(999);
    expect(Number(line0.mrp)).toBe(2500);
    expect(Number(line0.sales_price)).toBe(800);
    expect(line0.discount_type).toBe('PERCENTAGE');
    expect(Number(line0.discount_value)).toBe(2);
    expect(Number(line0.discount_amount)).toBeCloseTo(379.62, 2);
    expect(Number(line0.tax_rate)).toBe(18);
    expect(line0.batch_number).toBe('BATCH-88');
    expect(line0.remarks).toBe('Adapter remarks');

    const line1 = lines[1];
    expect(line1.item_name).toBe('Inclusive GST Cable');
    expect(line1.tax_inclusive).toBe(true);
    expect(Number(line1.line_total)).toBeCloseTo(2360, 2);
  });
});
