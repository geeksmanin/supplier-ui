import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Ticket List Organisation Name, Parent Org, Staff Name, DateTime & Tasks-Matched Style', () => {
  test('Ticket list renders staff name, date+time, no "Ticket" prefix, and parent org in details', async ({ qa }) => {
    const admin = await qa.actor('admin');
    const backendURL = qa.env.backendURL;
    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const parentOrgName = `Parent Corp ${stamp}`;
    const orgName = `Child Org ${stamp}`;
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${admin.token}`,
      'X-Tenant-Code': admin.tenantCode,
    };

    await qa.step('Provision parent & child organisations, contact, and assigned support ticket');
    const parentRes = await fetch(`${backendURL}/contacts/organisations`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: parentOrgName,
        code: `PORG-${Date.now().toString().slice(-6)}`,
        organisation_type: 'customer',
        email: `parent_${stamp}@geeksman.test`,
        phone: '+919876500031',
      }),
    });
    const parentJson = await parentRes.json();
    const parentOrgId = parentJson?.data?.id || parentJson?.data?.ID;
    expect(parentRes.ok, `Parent org create failed: ${JSON.stringify(parentJson)}`).toBeTruthy();

    const orgRes = await fetch(`${backendURL}/contacts/organisations`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: orgName,
        code: `ORG-${Date.now().toString().slice(-6)}`,
        organisation_type: 'customer',
        parent_organisation_id: parentOrgId,
        email: `org_${stamp}@geeksman.test`,
        phone: '+919876500033',
      }),
    });
    const orgJson = await orgRes.json();
    const orgId = orgJson?.data?.id || orgJson?.data?.ID;
    expect(orgRes.ok, `Org create failed: ${JSON.stringify(orgJson)}`).toBeTruthy();
    expect(orgId).toBeTruthy();

    const custRes = await fetch(`${backendURL}/contacts/customers`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        contact: {
          code: `CUST-${Date.now().toString().slice(-6)}`,
          auto_generate_code: true,
          contact_type: 'CUSTOMER',
          display_name: `Caller ${stamp}`,
          email: `caller_${stamp}@geeksman.test`,
          phone: `+9198765${Math.floor(10000 + Math.random() * 89999)}`,
          organisation_id: orgId,
          linked_organisations: [{ organisation_id: orgId, is_primary: true, is_poc: true }],
        },
      }),
    });
    const custJson = await custRes.json();
    const contactId = custJson?.data?.contact_id || custJson?.data?.id || custJson?.data?.ID;
    expect(custRes.ok, `Customer create failed: ${JSON.stringify(custJson)}`).toBeTruthy();
    expect(contactId).toBeTruthy();

    const ticketTitle = `Org Display Ticket ${stamp}`;
    const ticketRes = await fetch(`${backendURL}/ticketing/tickets`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: ticketTitle,
        description: 'Checking organisation name, parent org, staff name, and Tasks-matched card style',
        priority: 'normal',
        ticket_type: 'support_chat',
        owner_id: orgId,
        owner_type: 'organisation',
        caller_id: contactId,
        assigned_staff_id: admin.userId,
      }),
    });
    expect(ticketRes.ok).toBeTruthy();

    await qa.step('Open Customer Care ticket list and verify card layout, staff name, date+time, and parent org');
    const staff = await qa.openPortalAs('samwad-ui', 'admin');
    const page = staff.page;
    await expect(page.getByTestId('customer-care-headset-avatar').first()).toBeVisible({ timeout: 15000 });
    await page.getByText('Customer Care').first().click();

    const queuePane = page.getByTestId('staff-ticket-queue-pane');
    await expect(queuePane).toBeVisible({ timeout: 15000 });
    await expect(queuePane).toHaveClass(/task-agent-left-pane/);

    const isMobile = (page.viewportSize()?.width ?? 1280) < 768;
    if (!isMobile) {
      const box = await queuePane.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(300);
      expect(box?.width).toBeLessThanOrEqual(380);
    }

    const searchInput = queuePane.locator('input.task-agent-search-input');
    await searchInput.fill(ticketTitle);

    const card = queuePane.locator('button.task-agent-row', { hasText: ticketTitle }).first();
    await expect(card).toBeVisible({ timeout: 15000 });
    await expect(card.getByTestId('ticket-org-name')).toContainText(orgName);
    await expect(card.getByTestId('staff-girl-headset-icon')).toBeVisible();
    await expect(card.getByTestId('ticket-staff-name')).not.toContainText('Assigned Staff');
    await expect(card.getByTestId('ticket-datetime')).toContainText(/\d{1,2}:\d{2}/);
    await expect(card).not.toContainText('Ticket ·');

    await card.click();
    await expect(card).toHaveClass(/selected/);

    const summaryCard = page.getByTestId('ticket-realtime-summary-card');
    await expect(summaryCard).toBeVisible({ timeout: 15000 });
    await expect(summaryCard).toContainText(ticketTitle);
    await expect(summaryCard.getByTestId('ticket-card-org-name')).toContainText(orgName);
    await expect(summaryCard.getByTestId('ticket-card-parent-org-name')).toContainText(parentOrgName);
    await expect(summaryCard).toContainText('Open');

    await summaryCard.getByRole('button', { name: /View Full Details/i }).click();
    await expect(page.getByTestId('drawer-org-name')).toContainText(orgName);
    await expect(page.getByTestId('drawer-parent-org-name')).toContainText(parentOrgName);
  });
});
