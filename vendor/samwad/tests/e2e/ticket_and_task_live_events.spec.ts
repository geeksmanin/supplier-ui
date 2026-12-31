import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Samwad Live Ticket & Task Events E2E', () => {
  test('Live ticket message and task updates sync across sessions without cross-type leakage', async ({ qa }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-user desktop live event scenario');

    const admin = await qa.actor('admin');
    const backendURL = qa.env.backendURL;
    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${admin.token}`,
      'X-Tenant-Code': admin.tenantCode,
    };

    const orgRes = await fetch(`${backendURL}/contacts/organisations`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: `Live Events Org ${stamp}`,
        code: `LEORG-${Date.now().toString().slice(-6)}`,
        organisation_type: 'customer',
        email: `live_${stamp}@geeksman.test`,
        phone: '+919876500066',
      }),
    });
    const orgJson = await orgRes.json();
    const orgId = orgJson?.data?.id || orgJson?.data?.ID;
    expect(orgRes.ok, `Org create failed: ${JSON.stringify(orgJson)}`).toBeTruthy();

    const ticketTitle = `Live Event Ticket ${stamp}`;
    const ticketRes = await fetch(`${backendURL}/ticketing/tickets`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: ticketTitle,
        description: 'Live SSE ticket event verification',
        priority: 'normal',
        ticket_type: 'support_chat',
        owner_id: orgId,
        owner_type: 'organisation',
        assigned_staff_id: admin.userId,
      }),
    });
    const ticketJson = await ticketRes.json();
    const ticketId = ticketJson?.data?.id;
    expect(ticketRes.ok, `Ticket create failed`).toBeTruthy();

    await qa.step('Open two sessions: staffA watches Customer Care, admin sends a ticket reply and creates a task');
    const staffPage = await qa.openPortalAs('samwad-ui', 'staffA');
    const adminPage = await qa.openPortalAs('samwad-ui', 'admin');

    const staffPg = staffPage.page;
    const adminPg = adminPage.page;

    await expect(staffPg.getByTestId('customer-care-headset-avatar').first()).toBeVisible({ timeout: 15000 });
    await staffPg.getByText('Customer Care').first().click();
    const staffQueue = staffPg.getByTestId('staff-ticket-queue-pane');
    await expect(staffQueue).toContainText(ticketTitle, { timeout: 15000 });

    // Admin opens the same ticket and sends a reply
    await expect(adminPg.getByTestId('customer-care-headset-avatar').first()).toBeVisible({ timeout: 15000 });
    await adminPg.getByText('Customer Care').first().click();
    const adminQueue = adminPg.getByTestId('staff-ticket-queue-pane');
    await expect(adminQueue).toContainText(ticketTitle, { timeout: 15000 });
    await adminQueue.getByText(ticketTitle).first().click();

    const replyText = `Live ticket reply ${stamp}`;
    const composer = adminPg.locator('[contenteditable="true"]').last();
    await expect(composer).toBeVisible({ timeout: 10000 });
    await composer.click();
    await composer.fill(replyText);
    await composer.press('Enter');

    // StaffA sees the live reply in the ticket chat without reload
    await staffQueue.getByText(ticketTitle).first().click();
    await expect(staffPg.getByText(replyText).first()).toContainText(replyText, { timeout: 15000 });

    // Admin creates a task via API and both verify zero cross-type leakage
    const liveTaskTitle = `Live Event Task ${stamp}`;
    const taskRes = await fetch(`${backendURL}/ticketing/tickets`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: liveTaskTitle,
        description: 'Verify live task does not leak into Customer Care or normal chat list',
        priority: 'normal',
        ticket_type: 'task',
        owner_id: orgId,
        owner_type: 'organisation',
        assigned_staff_id: admin.userId,
      }),
    });
    expect(taskRes.ok, `Task create failed`).toBeTruthy();

    // Task must NOT appear in staffA's Customer Care queue or normal chat list
    await expect(staffQueue.getByText(liveTaskTitle)).toHaveCount(0);
    await expect(staffPg.locator('.channel-row-item', { hasText: liveTaskTitle })).toHaveCount(0);
    await expect(staffPg.locator('.channel-row-item', { hasText: ticketTitle })).toHaveCount(0);

    // Admin switches to Tasks and sees the new task (and not the ticket)
    await adminPg.getByText('Tasks', { exact: true }).first().click();
    await expect(adminPg.getByText(liveTaskTitle).first()).toContainText(liveTaskTitle, { timeout: 15000 });
    await expect(adminPg.getByText(ticketTitle)).toHaveCount(0);

    // Delete the ticket via API and verify it is removed cleanly
    const delRes = await fetch(`${backendURL}/ticketing/tickets/${ticketId}`, {
      method: 'DELETE',
      headers,
    });
    expect(delRes.ok).toBeTruthy();

    await staffPage.close();
    await adminPage.close();
  });
});
