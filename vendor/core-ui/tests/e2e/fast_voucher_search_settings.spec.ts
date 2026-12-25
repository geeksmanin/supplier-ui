import { qaTest as test, expect } from '../../e2e';

test.describe('Core UI FastVoucher — Products-First & Hide Zero-Quantity Search Settings', () => {
  test('orders parent products first when enabled and hides zero-stock items when hideZeroStock is enabled', async ({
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
    const parentName = `CoreFVParent ${stamp}`;
    const zeroName = `CoreFVZero ${stamp}`;
    const counterCode = `CFV-${stamp}`;

    const prodRes = await page.request.post(`${qa.env.backendURL}/catalogue/products`, {
      headers,
      data: {
        name: parentName,
        sku_code: `CFVP-${stamp}`,
        product_type: 'product',
        unit: 'Pcs',
        sale_price: 120,
        mrp: 150,
        has_variants: true,
        variants: [
          { variant_name: `${parentName} V1`, sku_code: `CFVP-${stamp}-1`, sale_price: 120, mrp: 150 },
          { variant_name: `${parentName} V2`, sku_code: `CFVP-${stamp}-2`, sale_price: 130, mrp: 160 },
        ],
      },
    });
    expect(prodRes.status(), await prodRes.text()).toBeLessThan(300);
    const prodJson = await prodRes.json();
    const getProd = await page.request.get(`${qa.env.backendURL}/catalogue/products/${prodJson?.data?.id}`, { headers });
    const fetchedProd = await getProd.json();
    for (const v of fetchedProd?.data?.variants || []) {
      const recvRes = await page.request.post(`${qa.env.backendURL}/inventory/receiving/direct-receive`, {
        headers,
        data: {
          variant_id: v.id,
          location_id: 'loc_br_ho_storage',
          supplier_id: 'SUPP-CFV-64',
          supplier_name: 'CoreFV Supplier',
          quantity: 5,
          cost_price: 70,
        },
      });
      expect(recvRes.status(), await recvRes.text()).toBeLessThan(300);
    }

    const zeroRes = await page.request.post(`${qa.env.backendURL}/catalogue/products`, {
      headers,
      data: {
        name: zeroName,
        sku_code: `CFVZ-${stamp}`,
        product_type: 'product',
        unit: 'Pcs',
        sale_price: 80,
        mrp: 100,
      },
    });
    expect(zeroRes.status(), await zeroRes.text()).toBeLessThan(300);

    const cntRes = await page.request.post(`${qa.env.backendURL}/pos/counters`, {
      headers,
      data: {
        code: counterCode,
        name: `CoreFV Counter ${stamp}`,
        business_code: 'HQ',
        warehouse_id: 'loc_br_ho_storage',
        search_products_first: true,
        hide_zero_stock_in_search: true,
      },
    });
    expect(cntRes.status(), await cntRes.text()).toBeLessThan(300);

    await qa.loginViaUI(page, 'pos-ui', admin, studio);
    const launchBtn = page
      .locator(`[data-testid="pos-counter-card-${counterCode}"] button:has-text("Open Terminal"), button:has-text("Open Terminal"), button:has-text("Terminal")`)
      .first();
    await expect(launchBtn).toBeEnabled({ timeout: 15_000 });
    await studio.click(launchBtn, 300);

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

    await studio.fill(searchInput, parentName, 150);
    const firstResult = page.locator('[data-testid="search-result-0"]').first();
    await expect(firstResult).toContainText(parentName, { timeout: 10_000 });
    await expect(firstResult).toContainText('Matrix Multi-Select', { timeout: 10_000 });

    await studio.fill(searchInput, zeroName, 150);
    await page.waitForTimeout(800);
    await expect(page.locator('[data-testid^="search-result-"]').filter({ hasText: zeroName })).toHaveCount(0);
  });
});
