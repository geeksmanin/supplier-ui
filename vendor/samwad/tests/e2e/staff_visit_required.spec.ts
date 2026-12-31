import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';
import type { TestActor } from '../../vendor/core-ui/e2e/auth.e2e';

async function provisionCustomerContactActor(
  backendURL: string,
  admin: TestActor
): Promise<TestActor> {
  const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const email = `visit_staff_cust_${stamp}@geeksman.test`;
  const password = `Qa${Math.random().toString(36).slice(2, 10)}!9A`;
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${admin.token}`,
    'X-Tenant-Code': admin.tenantCode,
  };

  const orgRes = await fetch(`${backendURL}/contacts/organisations`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: `Visit Staff Triage Org ${stamp}`,
      code: `VSORG-${Date.now().toString().slice(-6)}`,
      organisation_type: 'customer',
      email: `org_${email}`,
      phone: '+919876500022',
    }),
  });
  const orgJson = await orgRes.json();
  const orgId = orgJson?.data?.id || orgJson?.data?.ID;
  if (!orgRes.ok || !orgId) {
    throw new Error(`Failed to create customer org: ${orgRes.status} ${JSON.stringify(orgJson)}`);
  }

  const custRes = await fetch(`${backendURL}/contacts/customers`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      contact: {
        code: `VSCUST-${Date.now().toString().slice(-6)}`,
        auto_generate_code: true,
        contact_type: 'CUSTOMER',
        display_name: `Visit Triage Customer ${stamp.slice(-4)}`,
        email,
        phone: `+9198765${Math.floor(10000 + Math.random() * 89999)}`,
        organisation_id: orgId,
        linked_organisations: [{ organisation_id: orgId, is_primary: true, is_poc: true }],
      },
    }),
  });
  const custJson = await custRes.json();
  const contactId = custJson?.data?.contact_id || custJson?.data?.id || custJson?.data?.ID;
  if (!custRes.ok || !contactId) {
    throw new Error(`Failed to create customer contact: ${custRes.status} ${JSON.stringify(custJson)}`);
  }

  const credRes = await fetch(`${backendURL}/contacts/persons/${contactId}/credentials`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ password }),
  });
  if (!credRes.ok) {
    throw new Error(`Failed to set customer credentials: ${credRes.status} ${await credRes.text()}`);
  }

  const loginRes = await fetch(`${backendURL}/contacts/customer/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-Code': admin.tenantCode,
    },
    body: JSON.stringify({ email, password }),
  });
  const loginJson = await loginRes.json();
  const token = loginJson?.data?.token;
  if (!loginRes.ok || !token) {
    throw new Error(`Failed customer portal login: ${loginRes.status} ${JSON.stringify(loginJson)}`);
  }

  return {
    role: 'customer',
    tenantCode: admin.tenantCode,
    email,
    password,
    token,
    userId: String(loginJson?.data?.user?.id || contactId),
    displayName: `Visit Triage Customer ${stamp.slice(-4)}`,
    organisationId: String(orgId),
  };
}

test.describe('Staff Inbox & Detail Drawer Visit Required E2E (crmIssueTracker#103)', () => {
  test('staff filters visit_required tickets, sees inbox badge, and toggles persistence in drawer', async ({ qa }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop staff queue scenario');
    const uniqueSuffix = Date.now();
    const visitSubject = `Staff Triage Visit Ticket ${uniqueSuffix}`;

    // 1. Seed a real customer support ticket with visit_required=true via Customer API
    const admin = await qa.actor('admin');
    const customerActor = await provisionCustomerContactActor(qa.env.backendURL, admin);
    const createRes = await fetch(`${qa.env.backendURL}/ticketing/customer/tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerActor.token}`,
        'X-Tenant-Code': customerActor.tenantCode,
      },
      body: JSON.stringify({
        title: visitSubject,
        description: 'On-site inspection requested by customer.',
        ticket_type: 'support_ticket',
        reference_type: 'general',
        visit_required: true,
      }),
    });
    expect(createRes.status).toBe(201);
    const createJson = await createRes.json();
    const ticketId = createJson?.data?.id;
    expect(ticketId).toBeTruthy();
    expect(createJson?.data?.visit_required).toBe(true);

    // 2. Open Samwad Staff Portal from Home and navigate to Customer Care Support Agent
    const staff = await qa.openPortalAs('samwad-ui', admin, {
      viewport: 'desktop',
    });
    await qa.step('Staff navigates to Customer Care agent from AI Agents tab');

    const agentsTabBtn = staff.page.locator('button[title="AI Agents"]').first();
    await expect(agentsTabBtn).toBeVisible({ timeout: 15000 });
    await agentsTabBtn.click();

    await expect(staff.page.getByText('Customer Care').first()).toBeVisible({ timeout: 15000 });
    await staff.page.getByText('Customer Care').first().click();

    const queueTabBtn = staff.page.getByRole('button', { name: /TICKETS & QUEUE/i }).first();
    if (await queueTabBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await queueTabBtn.click();
    }

    // 3. Click Visit Required filter pill and assert DB-filtered request + inbox badge appear
    await qa.step('Filter queue by Visit Required pill and verify inbox badge');
    const visitFilterPill = staff.page.getByRole('button', { name: 'Visit Required', exact: true });
    await expect(visitFilterPill).toBeVisible({ timeout: 15000 });
    const visitThreadsPromise = staff.page.waitForResponse(
      (res) => res.url().includes('/samwad/threads') && res.url().includes('visit_required=true')
    );
    await visitFilterPill.click();
    const visitThreadsRes = await visitThreadsPromise;
    expect(visitThreadsRes.status()).toBe(200);

    await expect(staff.page.getByText(visitSubject).first()).toBeVisible({ timeout: 15000 });
    await expect(staff.page.getByTestId('staff-inbox-visit-badge').first()).toContainText('Visit Required');

    // 4. Open ticket conversation -> TicketDetailDrawer -> toggle Visit Required to No -> reload persist
    await staff.page.getByText(visitSubject).first().click();
    const detailsBtn = staff.page.getByRole('button', { name: 'Details' }).first();
    await expect(detailsBtn).toBeVisible({ timeout: 10000 });
    await detailsBtn.click();

    const drawerYes = staff.page.getByTestId('drawer-visit-required-yes');
    const drawerNo = staff.page.getByTestId('drawer-visit-required-no');
    await expect(drawerYes).toHaveAttribute('aria-pressed', 'true');

    const togglePromise = staff.page.waitForResponse(
      (res) => res.url().includes(`/ticketing/tickets/${ticketId}`) && res.request().method() === 'PUT'
    );
    await drawerNo.click();
    const toggleRes = await togglePromise;
    expect(toggleRes.status()).toBe(200);
    await expect(drawerNo).toHaveAttribute('aria-pressed', 'true');

    // Reload and confirm persistence in drawer & queue filter
    await staff.page.reload({ waitUntil: 'domcontentloaded' });
    const aiAgentsBtn = staff.page.locator('button[title="AI Agents"]').first();
    await expect(aiAgentsBtn).toBeVisible({ timeout: 20000 });
    const visitPillAfterReload = staff.page.getByRole('button', { name: 'Visit Required', exact: true });
    if (!(await visitPillAfterReload.isVisible({ timeout: 5000 }).catch(() => false))) {
      await aiAgentsBtn.click();
      await expect(staff.page.getByText('Customer Care').first()).toBeVisible({ timeout: 15000 });
      await staff.page.getByText('Customer Care').first().click();
      const qTab = staff.page.getByRole('button', { name: /TICKETS & QUEUE/i }).first();
      if (await qTab.isVisible({ timeout: 5000 }).catch(() => false)) {
        await qTab.click();
      }
    }
    const allPillAfterReload = staff.page.getByRole('main').getByRole('button', { name: 'All', exact: true });
    await expect(allPillAfterReload).toBeVisible({ timeout: 15000 });
    await allPillAfterReload.click();
    await expect(staff.page.getByText(visitSubject).first()).toBeVisible({ timeout: 15000 });
    await staff.page.getByText(visitSubject).first().click();
    await staff.page.getByRole('button', { name: 'Details' }).first().click();
    await expect(staff.page.getByTestId('drawer-visit-required-no')).toHaveAttribute('aria-pressed', 'true');
    await staff.close();
  });
});
