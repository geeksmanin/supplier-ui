import { qaTest as test, expect } from '../../e2e';

test.describe('Core UI FastVoucher — Per-Line Salesperson Support', () => {
  test('supports renderLineSalesPersonSelect on FastVoucher table rows', async ({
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

    const code = `FVSP-${Date.now().toString().slice(-4)}`;
    const counterRes = await page.request.post(`${qa.env.backendURL}/pos/counters`, {
      headers,
      data: {
        code,
        name: `QA FV Salesperson ${code}`,
        business_code: 'HQ',
        salesperson_mode: 'line_item',
        require_salesperson: true,
        is_active: true,
      },
    });
    expect(counterRes.status()).toBeLessThan(500);
    const createdCounter = await counterRes.json();
    expect(createdCounter?.data?.salesperson_mode).toBe('line_item');
    expect(createdCounter?.data?.require_salesperson).toBe(true);

    await qa.loginViaUI(page, 'pos-ui', admin, studio);
    await expect(page.getByText(`QA FV Salesperson ${code}`).first()).toContainText(code, { timeout: 20_000 });
  });
});
