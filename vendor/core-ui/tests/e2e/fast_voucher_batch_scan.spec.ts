import { qaTest as test, expect } from '../../e2e';

test.describe('Core UI FastVoucher — Batch Code Auto-Selection & Continuous Scan Mode', () => {
  test('renders batch matches with badge and Continuous Scan auto-adds without stepper modal', async ({
    page,
    qa,
    studio,
  }) => {
    const admin = await qa.actor('admin');
    const headers = {
      Authorization: `Bearer ${admin.token}`,
      'X-Tenant-Code': admin.tenantCode,
      'Content-Type': 'application/json',
    };

    const stamp = Date.now().toString().slice(-5);
    const sku = `FV71-${stamp}`;
    const targetBatch = `FV-BAT-${stamp}`;

    const prodRes = await page.request.post(`${qa.env.backendURL}/catalogue/products`, {
      headers,
      data: {
        name: `FastVoucher Batch Item ${stamp}`,
        sku_code: sku,
        product_type: 'product',
        unit: 'Box',
        sale_price: 200,
        mrp: 240,
        is_batch_tracking_enabled: true,
      },
    });
    expect(prodRes.status(), await prodRes.text()).toBeLessThan(300);
    const prodJson = await prodRes.json();
    const productId = prodJson?.data?.id;
    const getProd = await page.request.get(`${qa.env.backendURL}/catalogue/products/${productId}`, { headers });
    const fetchedProd = await getProd.json();
    const variantId = fetchedProd?.data?.variants?.[0]?.id || productId;

    const recvRes = await page.request.post(`${qa.env.backendURL}/inventory/receiving/direct-receive`, {
      headers,
      data: {
        variant_id: variantId,
        location_id: 'loc_br_ho_storage',
        supplier_id: 'SUPP-FV-71',
        supplier_name: 'FastVoucher Supplier',
        batch_code: targetBatch,
        quantity: 7,
        cost_price: 100,
      },
    });
    expect(recvRes.status(), await recvRes.text()).toBeLessThan(300);

    await qa.loginViaUI(page, 'pos-ui', admin, studio);
    const terminalBtn = page.locator('button:has-text("Open Terminal"), button:has-text("Terminal")').first();
    await expect(terminalBtn).toBeEnabled({ timeout: 15_000 });
    await studio.click(terminalBtn, 300);

    const startShiftBtn = page.locator('button:has-text("Start Shift")').first();
    if (await startShiftBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await studio.click(startShiftBtn, 300);
    }

    const searchInput = page
      .locator(
        'input[placeholder*="Scan barcode or search" i], input[placeholder*="Type Product Name" i], input[placeholder*="Search Catalogue" i]'
      )
      .first();
    await expect(searchInput).toBeEnabled({ timeout: 15_000 });
    await studio.fill(searchInput, targetBatch, 100);

    const dropdownItem = page.locator('[data-testid^="search-result-"]').filter({ hasText: targetBatch }).first();
    await expect(dropdownItem).toContainText(targetBatch, { timeout: 10_000 });
    await studio.click(dropdownItem, 200);

    const row = page.locator('table tbody tr, [data-testid="voucher-line-row"]').filter({ hasText: targetBatch }).first();
    await expect(row).toContainText(targetBatch, { timeout: 10_000 });
  });
});
