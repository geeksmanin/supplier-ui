import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Subscription Provisioning Notes — Edit & View Persistence', () => {
  test('1. Provisioning Notes persist across Edit reload, Update, and Desktop + Mobile View', async ({ qa }) => {
    test.setTimeout(90000);
    const admin = await qa.actor('admin');
    const backendURL = qa.env.backendURL;
    const portalURL = qa.portalURL('erp-staff-ui');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${admin.token}`,
      'X-Tenant-Code': admin.tenantCode,
    };

    const uniqueSuffix = `${Date.now().toString().slice(-6)}_${Math.floor(Math.random() * 10000)}`;
    const initialNote = `Initial SLA Note ${uniqueSuffix}`;
    const updatedNote = `Updated SLA 24x7 Contract #${uniqueSuffix}`;

    const orgRes = await fetch(`${backendURL}/contacts/organisations`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: `ProvNote Org ${uniqueSuffix}`,
        code: `PNO-${uniqueSuffix}`,
        organisation_type: 'customer',
        email: `provnote_${uniqueSuffix}@example.com`,
        phone: '+919876543210',
      }),
    });
    expect(orgRes.ok).toBeTruthy();
    const orgJson = await orgRes.json();
    const customerId = orgJson?.data?.id || orgJson?.id;
    expect(customerId).toBeTruthy();

    const startDate = new Date().toISOString();
    const endDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

    const subRes = await fetch(`${backendURL}/sales/subscriptions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        customer_id: customerId,
        product_id: '00000000-0000-0000-0000-000000000001',
        product_variant_id: '00000000-0000-0000-0000-000000000002',
        subscription_name: `ProvNote License ${uniqueSuffix}`,
        license_number: `LIC-PN-${uniqueSuffix}`,
        start_date: startDate,
        end_date: endDate,
        quantity: 2,
        unit_price: 5000,
        renewal_price: 4500,
        metadata: {
          brand: 'MargERP',
          group: 'Default Group',
          remarks: initialNote,
        },
      }),
    });
    expect(subRes.ok).toBeTruthy();
    const subJson = await subRes.json();
    const subId = subJson?.data?.id || subJson?.id;
    expect(subId).toBeTruthy();

    const desktop = await qa.openPortalAs('erp-staff-ui', admin, { viewport: 'desktop' });
    await qa.step('Verify initial Provisioning Notes on Desktop Subscription View Page');
    await desktop.page.goto(`${portalURL}/#/subscriptions/${subId}`, { waitUntil: 'domcontentloaded' });
    await expect(desktop.page.getByText(initialNote)).toBeVisible({ timeout: 20000 });

    await qa.step('Verify Provisioning Notes reloads in Edit form');
    await desktop.page.goto(`${portalURL}/#/subscriptions/${subId}/edit`, { waitUntil: 'domcontentloaded' });

    const notesInput = desktop.page.locator('input[placeholder="Contract refs, SLA notes..."]');
    if (!(await notesInput.isVisible())) {
      const advToggle = desktop.page.getByText(/Advanced|Additional Details|Provisioning/i).first();
      await advToggle.waitFor({ state: 'visible', timeout: 15000 });
      await advToggle.click({ force: true });
    }
    await expect(notesInput).toBeVisible({ timeout: 10000 });
    await expect(notesInput).toHaveValue(initialNote);

    await qa.step('Update Provisioning Notes and save');
    await notesInput.fill(updatedNote);
    const saveBtn = desktop.page.getByRole('button', { name: /Update Subscription|Save/i }).first();
    await saveBtn.click();
    await desktop.page.waitForURL(/#\/subscriptions(\?|$)/, { timeout: 15000 });

    await qa.step('Verify updated Provisioning Notes on Desktop View Page');
    await desktop.page.goto(`${portalURL}/#/subscriptions/${subId}`, { waitUntil: 'domcontentloaded' });
    await expect(desktop.page.getByText(updatedNote)).toBeVisible({ timeout: 20000 });

    await qa.step('Verify updated Provisioning Notes persists after Edit Page reload');
    await desktop.page.goto(`${portalURL}/#/subscriptions/${subId}/edit`, { waitUntil: 'domcontentloaded' });
    if (!(await notesInput.isVisible())) {
      const advToggle = desktop.page.getByText(/Advanced|Additional Details|Provisioning/i).first();
      await advToggle.waitFor({ state: 'visible', timeout: 15000 });
      await advToggle.click({ force: true });
    }
    await expect(notesInput).toHaveValue(updatedNote);
    await desktop.context.close();

    const mobile = await qa.openPortalAs('erp-staff-ui', admin, { viewport: 'mobile' });
    await qa.step('Verify updated Provisioning Notes on Mobile View Page');
    await mobile.page.goto(`${portalURL}/#/subscriptions/${subId}`, { waitUntil: 'domcontentloaded' });
    await expect(mobile.page.getByText(updatedNote)).toBeVisible({ timeout: 20000 });
    await mobile.context.close();
  });
});
