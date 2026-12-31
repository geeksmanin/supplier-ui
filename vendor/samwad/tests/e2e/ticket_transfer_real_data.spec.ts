import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';

test.describe('Samwad Staff Ticket Transfer Real Data E2E', () => {
  test('Transfer modal loads real teams & staff and persists assignment to backend', async ({ qa }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop Customer Care triage strip scenario');

    const admin = await qa.actor('admin');
    const staffA = await qa.actor('staffA');
    const backendURL = qa.env.backendURL;
    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${admin.token}`,
      'X-Tenant-Code': admin.tenantCode,
    };

    const orgName = `Transfer Org ${stamp}`;
    await qa.step('Create customer org, real HR team with staffA, and a real support ticket');
    const orgRes = await fetch(`${backendURL}/contacts/organisations`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: orgName,
        code: `TORG-${Date.now().toString().slice(-6)}`,
        organisation_type: 'customer',
        email: `org_${stamp}@geeksman.test`,
        phone: '+919876500044',
      }),
    });
    const orgJson = await orgRes.json();
    const orgId = orgJson?.data?.id || orgJson?.data?.ID;
    expect(orgRes.ok, `Org create failed: ${JSON.stringify(orgJson)}`).toBeTruthy();
    expect(orgId).toBeTruthy();

    const teamName = `Support Escalation ${stamp}`;
    const teamRes = await fetch(`${backendURL}/hr/teams`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: teamName,
        description: 'Real team for ticket transfer E2E',
        member_ids: [staffA.userId],
      }),
    });
    const teamJson = await teamRes.json();
    const teamId = teamJson?.data?.id || teamJson?.data?.ID;
    expect(teamRes.ok, `Team create failed: ${JSON.stringify(teamJson)}`).toBeTruthy();
    expect(teamId).toBeTruthy();

    const ticketTitle = `Transfer Real Data Ticket ${stamp}`;
    const ticketRes = await fetch(`${backendURL}/ticketing/tickets`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: ticketTitle,
        description: 'Verify transfer modal loads real teams and staff instead of dummy data',
        priority: 'normal',
        ticket_type: 'support_chat',
        owner_id: orgId,
        owner_type: 'organisation',
        assigned_staff_id: admin.userId,
      }),
    });
    const ticketJson = await ticketRes.json();
    const ticketId = ticketJson?.data?.id;
    expect(ticketRes.ok, `Ticket create failed: ${JSON.stringify(ticketJson)}`).toBeTruthy();
    expect(ticketId).toBeTruthy();

    await qa.step('Open Customer Care and click Transfer on the ticket');
    const staffPage = await qa.openPortalAs('samwad-ui', 'admin');
    const page = staffPage.page;

    await expect(page.getByTestId('customer-care-headset-avatar').first()).toBeVisible({ timeout: 15000 });
    await page.getByText('Customer Care').first().click();

    const queuePane = page.getByTestId('staff-ticket-queue-pane');
    await expect(queuePane).toBeVisible({ timeout: 15000 });

    const ticketCard = queuePane.getByText(ticketTitle).first();
    await expect(ticketCard).toBeVisible({ timeout: 15000 });
    await ticketCard.click();

    const transferBtn = page.getByTestId('staff-ticket-transfer-btn');
    await expect(transferBtn).toBeVisible({ timeout: 10000 });
    await transferBtn.click();

    const modal = page.getByTestId('staff-ticket-transfer-modal');
    await expect(modal).toBeVisible({ timeout: 10000 });

    await qa.step('Verify real teams and staff appear (no hardcoded dummy data)');
    await expect(modal.getByText('Senior Escalation Lead')).toHaveCount(0);
    await expect(modal.getByText('Tier 2 Technical Escalations')).toHaveCount(0);

    // Open Target Team Select
    const teamSelectInput = modal.getByTestId('transfer-team-select').locator('input');
    await expect(teamSelectInput).toBeEnabled({ timeout: 10000 });
    await teamSelectInput.click();
    await expect(page.getByText(teamName).first()).toBeVisible({ timeout: 10000 });
    await page.getByText(teamName).first().click();

    // Open Target Staff Select
    const staffSelectInput = modal.getByTestId('transfer-staff-select').locator('input');
    await expect(staffSelectInput).toBeEnabled({ timeout: 10000 });
    await staffSelectInput.click();
    const staffLabel = staffA.displayName || staffA.email;
    await expect(page.getByText(staffLabel, { exact: false }).first()).toBeVisible({ timeout: 10000 });
    await page.getByText(staffLabel, { exact: false }).first().click();

    const reasonInput = modal.getByPlaceholder(/Explain why this ticket is being transferred/i);
    await reasonInput.fill(`Escalated to ${teamName} via E2E`);

    const confirmBtn = modal.getByRole('button', { name: /Confirm Transfer/i });
    await confirmBtn.click();
    await expect(modal).toBeHidden({ timeout: 10000 });

    await qa.step('Verify persisted transfer on backend and after reload');
    await expect
      .poll(async () => {
        const res = await fetch(`${backendURL}/ticketing/tickets/detail?id=${ticketId}`, { headers });
        const json = await res.json();
        return {
          teamId: json?.data?.assigned_team_id,
          staffId: json?.data?.assigned_staff_id,
          status: json?.data?.status,
        };
      }, { timeout: 10000 })
      .toEqual({
        teamId,
        staffId: staffA.userId,
        status: 'open',
      });

    await staffPage.close();
  });
});
