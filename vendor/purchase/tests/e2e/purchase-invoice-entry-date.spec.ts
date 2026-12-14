import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Purchase Invoice - Editable Entry Date (posIssueTracker#26)', () => {
  test('should default Entry Date to today, allow backdated Entry Date independent of Inv Date & Due Date, and persist across 3-phase edit round-trip', async ({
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

    const todayStr = new Date().toISOString().slice(0, 10);
    const backdatedEntry = '2026-11-15';
    const updatedEntry = '2026-11-18';
    const invDateStr = '2026-11-10';
    const dueDateStr = '2026-12-20';
    const vendorInvNum = `VINV-ED-${Date.now().toString().slice(-6)}`;

    await qa.loginViaUI(page, 'erp-ui', admin, studio);

    await studio.step('Open New Purchase Invoice form and verify Entry Date defaults to today and is editable');
    await page.goto('/#/purchase-invoices/new');
    await page.waitForLoadState('networkidle');

    const entryDateInput = page.locator('input[aria-label="Entry Date"]:visible').first();
    await expect(entryDateInput).toBeVisible({ timeout: 15_000 });
    await expect(entryDateInput).toBeEnabled();
    await expect(entryDateInput).toHaveValue(todayStr);

    await studio.step('Edit Entry Date to backdated date and verify Inv Date and Due Date remain independent');
    await entryDateInput.fill(backdatedEntry);
    await expect(entryDateInput).toHaveValue(backdatedEntry);

    const invDateInput = page.getByLabel('Inv Date *').first();
    if (await invDateInput.isVisible()) {
      await expect(invDateInput).toHaveValue(todayStr);
      await invDateInput.fill(invDateStr);
    }

    await studio.step('Create draft invoice via API with backdated Entry Date and distinct Inv Date / Due Date for round-trip check');
    const createRes = await page.request.post(`${qa.env.backendURL}/purchase/purchaseinvoices`, {
      headers,
      data: {
        vendor_invoice_number: vendorInvNum,
        supplier_id: '1',
        supplier_name: 'Realme Distributor',
        document_date: `${backdatedEntry}T00:00:00.000Z`,
        invoice_date: `${invDateStr}T00:00:00.000Z`,
        due_date: `${dueDateStr}T00:00:00.000Z`,
        auto_confirm: false,
        metadata: { post_stock_entry: false, post_ledger_entry: false },
        items: [
          {
            product_id: '1',
            item_code: 'SKU-REALME-18W',
            item_name: 'ADAPTER - REALME 18 WATT',
            hsn_code: '85044090',
            uom: 'Box',
            packaging_size: 10,
            quantity: 2,
            unit_price: 500,
            tax_rate: 18,
            taxable_amount: 1000,
            tax_amount: 180,
            tax_inclusive: false,
          },
        ],
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    const invId = created?.data?.id;
    expect(invId).toBeTruthy();

    await studio.step('Phase 2: Open Edit Purchase Invoice and verify saved Entry Date, Inv Date, and Due Date restored');
    await page.goto(`/#/purchase-invoices/${invId}/edit`);
    await page.waitForLoadState('networkidle');

    const editEntryInput = page.locator('input[aria-label="Entry Date"]:visible').first();
    await expect(editEntryInput).toBeVisible({ timeout: 15_000 });
    await expect(editEntryInput).toBeEnabled();
    await expect(editEntryInput).toHaveValue(backdatedEntry);

    await studio.step('Phase 3: Update Entry Date, save via UI, reload Edit page and verify persistence');
    await editEntryInput.fill(updatedEntry);
    await expect(editEntryInput).toHaveValue(updatedEntry);

    const saveBtn = page.getByRole('button', { name: /Update Purchase Invoice|Save as Draft/i }).first();
    await saveBtn.click();
    await page.waitForURL(/#\/purchase-invoices\?highlightedId=/, { timeout: 15_000 });

    await page.goto(`/#/purchase-invoices/${invId}/edit`);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('input[aria-label="Entry Date"]:visible').first()).toHaveValue(updatedEntry, { timeout: 15_000 });

    // Verify Inv Date and Due Date remained unchanged on backend record
    const getRes = await page.request.get(`${qa.env.backendURL}/purchase/purchaseinvoices/${invId}`, { headers });
    expect(getRes.status()).toBe(200);
    const fetched = await getRes.json();
    expect(String(fetched?.data?.document_date || '').slice(0, 10)).toBe(updatedEntry);
    expect(String(fetched?.data?.invoice_date || '').slice(0, 10)).toBe(invDateStr);
    expect(String(fetched?.data?.due_date || '').slice(0, 10)).toBe(dueDateStr);
  });
});
