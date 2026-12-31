import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Samwad Offline SQLite Cache for Support Tickets & Tasks', () => {
  test('Tickets and Tasks persist in local SQLite across offline reload and support offline filtering', async ({ qa }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop Customer Care & Tasks offline SQLite scenario');

    const admin = await qa.actor('admin');
    const backendURL = qa.env.backendURL;
    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${admin.token}`,
      'X-Tenant-Code': admin.tenantCode,
    };

    await qa.step('Provision customer org, support ticket, and task via real backend API');
    const orgRes = await fetch(`${backendURL}/contacts/organisations`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: `Offline SQLite Org ${stamp}`,
        code: `OORG-${Date.now().toString().slice(-6)}`,
        organisation_type: 'customer',
        email: `offline_${stamp}@geeksman.test`,
        phone: '+919876500055',
      }),
    });
    const orgJson = await orgRes.json();
    const orgId = orgJson?.data?.id || orgJson?.data?.ID;
    expect(orgRes.ok, `Org create failed: ${JSON.stringify(orgJson)}`).toBeTruthy();

    const ticketTitle = `Offline SQLite Ticket ${stamp}`;
    const ticketRes = await fetch(`${backendURL}/ticketing/tickets`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: ticketTitle,
        description: 'Verify support ticket persists in local SQLite when offline',
        priority: 'urgent',
        ticket_type: 'support_chat',
        owner_id: orgId,
        owner_type: 'organisation',
        assigned_staff_id: admin.userId,
      }),
    });
    expect(ticketRes.ok, `Ticket create failed`).toBeTruthy();

    const taskTitle = `Offline SQLite Task ${stamp}`;
    const taskRes = await fetch(`${backendURL}/ticketing/tickets`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: taskTitle,
        description: 'Verify task persists in local SQLite when offline',
        priority: 'normal',
        ticket_type: 'task',
        owner_id: orgId,
        owner_type: 'organisation',
        assigned_staff_id: admin.userId,
      }),
    });
    expect(taskRes.ok, `Task create failed`).toBeTruthy();

    await qa.step('Load Customer Care and Tasks online and verify list isolation');
    const staffPage = await qa.openPortalAs('samwad-ui', 'admin');
    const page = staffPage.page;

    // Normal chat list must not show support tickets or tasks
    await expect(page.getByTestId('customer-care-headset-avatar').first()).toBeVisible({ timeout: 15000 });
    await expect(page.locator('.channel-row-item', { hasText: ticketTitle })).toHaveCount(0);
    await expect(page.locator('.channel-row-item', { hasText: taskTitle })).toHaveCount(0);

    await page.getByText('Customer Care').first().click();

    const queuePane = page.getByTestId('staff-ticket-queue-pane');
    await expect(queuePane).toBeVisible({ timeout: 15000 });
    await expect(queuePane.getByText(ticketTitle).first()).toBeVisible({ timeout: 15000 });
    await expect(queuePane.getByText(taskTitle)).toHaveCount(0);

    // Switch to Tasks tab and wait for the task to load & cache (and verify ticket is not in Tasks)
    await page.getByText('Tasks', { exact: true }).first().click();
    await expect(page.getByText(taskTitle).first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(ticketTitle)).toHaveCount(0);

    await qa.step('Switch browser offline, navigate fresh into Customer Care & Tasks, and verify SQLite load & filtering');
    await page.goto(new URL('#/', page.url()).toString(), { waitUntil: 'domcontentloaded' });
    await page.context().setOffline(true);

    // Normal chat list offline must not show support tickets or tasks
    await expect(page.getByTestId('customer-care-headset-avatar').first()).toBeVisible({ timeout: 15000 });
    await expect(page.locator('.channel-row-item', { hasText: ticketTitle })).toHaveCount(0);
    await expect(page.locator('.channel-row-item', { hasText: taskTitle })).toHaveCount(0);

    await page.getByText('Customer Care').first().click();
    const offlineQueue = page.getByTestId('staff-ticket-queue-pane');
    await expect(offlineQueue).toBeVisible({ timeout: 15000 });
    await expect(offlineQueue).toContainText(ticketTitle, { timeout: 15000 });
    await expect(offlineQueue.getByText(taskTitle)).toHaveCount(0);

    await offlineQueue.getByRole('button', { name: /Open/i }).first().click();
    await expect(offlineQueue).toContainText(ticketTitle, { timeout: 10000 });
    await expect(offlineQueue.getByText(taskTitle)).toHaveCount(0);

    // Verify Tasks survive offline navigation and filter by search (and ticket is not in Tasks)
    await page.getByText('Tasks', { exact: true }).first().click();
    await expect(page.getByText(taskTitle).first()).toContainText(taskTitle, { timeout: 15000 });
    await expect(page.getByText(ticketTitle)).toHaveCount(0);
    const taskSearch = page.getByPlaceholder(/Search tasks/i).first();
    await expect(taskSearch).toBeVisible({ timeout: 10000 });
    await taskSearch.fill(stamp);
    await expect(taskSearch).toHaveValue(stamp);
    await expect(page.getByText(taskTitle).first()).toContainText(taskTitle, { timeout: 10000 });

    await page.context().setOffline(false);
    await staffPage.close();
  });
});
