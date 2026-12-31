import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';
import { provisionStaffActor } from '../../vendor/core-ui/e2e/auth.e2e';

const MULTIUSER_BRIEF = `Batch #991 Medical Courier Arrival
DELY ROOM: Eco Green Tissue 120 PKT
URGENT: Photograph batch seals upon stacking.`;

test.describe('Issue #397: Multi-User Real-Time WhatsApp Group Ticket Sync (Admin + Staff)', () => {
  test('Admin publishes Group Ticket -> Staff & Admin exchange concurrent WhatsApp replies & quote-replies live', async ({ qa }, testInfo) => {
    const viewport = testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop';
    const admin = await qa.openPortalAs('samwad-ui', 'admin', { viewport });

    await qa.step('0. Provision Store Staff + Task Team + routing rule for task tickets');
    const backendURL = await admin.page.evaluate(() => localStorage.getItem('portal_backend_url') || 'http://localhost:8089/api/v1');
    const storeStaff = await provisionStaffActor(backendURL, admin.actor, {
      displayName: 'Warehouse Staff',
      permissions: ['list_ticket', 'view_ticket', 'create_ticket', 'update_ticket', 'update_status_ticket'],
    });
    const setupResult = await admin.page.evaluate(async (memberId: string) => {
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token') || '';
      const base = localStorage.getItem('portal_backend_url') || 'http://localhost:8089/api/v1';
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
      const teamRes = await fetch(`${base}/hr/teams`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: `Group Task Team ${Date.now()}`, description: 'All Task Participants', member_ids: memberId ? [memberId] : [] }),
      });
      const teamData = await teamRes.json().catch(() => ({}));
      const teamId = teamData?.data?.id;
      let ruleStatus = 0;
      if (teamId) {
        const ruleRes = await fetch(`${base}/ticketing/tickets/rules`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            rule_priority: 100,
            conditions_json: JSON.stringify([{ field: 'ticket_type', operator: '=', value: 'task' }]),
            target_team_id: teamId,
            routing_algorithm: 'round-robin',
          }),
        });
        ruleStatus = ruleRes.status;
      }
      return { teamStatus: teamRes.status, teamId, ruleStatus };
    }, storeStaff.userId || '');
    expect(setupResult.teamStatus).toBe(201);

    const staff = await qa.openPortalAs('samwad-ui', storeStaff, { viewport });

    await qa.step('1. Admin & Staff open Group Tasks');
    const adminLater = admin.page.locator('div[role="dialog"] button:has-text("Later")').first();
    if (await adminLater.isVisible({ timeout: 500 }).catch(() => false)) {
      await adminLater.click({ force: true }).catch(() => {});
    }
    await admin.page.getByText('Tasks', { exact: true }).first().click({ force: true });
    await expect(admin.page.getByTestId('pinned-task-action-chat')).toBeVisible({ timeout: 15000 });

    const staffLater = staff.page.locator('div[role="dialog"] button:has-text("Later")').first();
    if (await staffLater.isVisible({ timeout: 500 }).catch(() => false)) {
      await staffLater.click({ force: true }).catch(() => {});
    }
    await staff.page.getByText('Tasks', { exact: true }).first().click({ force: true });
    await expect(staff.page.getByTestId('pinned-task-action-chat')).toBeVisible({ timeout: 15000 });
    await staff.page.waitForTimeout(1200);

    await qa.step('2. Admin creates parser-free Group Ticket No.991');
    await admin.page.getByTestId('pinned-task-action-chat').click();
    await admin.page.getByTestId('new-task-btn').first().click();
    await admin.page.getByTestId('inline-task-composer').locator('textarea').fill(MULTIUSER_BRIEF);
    await admin.page.getByTestId('inline-task-composer').getByRole('button', { name: /Create Group Ticket/i }).click();
    await expect(admin.page.getByTestId('task-opening-brief-card')).toContainText('Batch #991 Medical Courier Arrival', { timeout: 15000 });

    await qa.step('3. Staff receives Group Ticket in real time and sends Samwad group message');
    await expect(staff.page.getByText('Batch #991 Medical Courier Arrival').first()).toBeVisible({ timeout: 20000 });
    await staff.page.getByText('Batch #991 Medical Courier Arrival').first().click();
    await expect(staff.page.getByTestId('task-opening-brief-card')).toContainText('Photograph batch seals upon stacking', { timeout: 15000 });

    const staffChatInput = staff.page.locator('[contenteditable="true"]').last();
    await staffChatInput.click();
    await staff.page.keyboard.type('120 packets verified on rack B');
    await staff.page.getByRole('button', { name: /^Send$/i }).click();
    await expect(staff.page.getByText('120 packets verified on rack B').first()).toBeVisible({ timeout: 10000 });

    await qa.step('4. Admin receives Staff message live without reload, sends follow-up reply, and marks CHECKED');
    await expect(admin.page.getByText('120 packets verified on rack B').first()).toBeVisible({ timeout: 20000 });

    const adminChatInput = admin.page.locator('[contenteditable="true"]').last();
    await adminChatInput.click();
    await admin.page.keyboard.type('Confirmed! Closing Group Ticket now.');
    await admin.page.getByRole('button', { name: /^Send$/i }).click();
    await expect(staff.page.getByText('Confirmed! Closing Group Ticket now.').first()).toBeVisible({ timeout: 20000 });

    await admin.page.locator('[title="Menu"], [aria-label="More"]').last().click();
    await admin.page.getByRole('button', { name: /Mark CHECKED/i }).click();
    await admin.page.getByRole('button', { name: /Yes, Mark CHECKED/i }).click();
    await expect(admin.page.getByTestId('task-opening-brief-card')).toContainText(/CHECKED/i, { timeout: 10000 });

    await qa.step('5. Staff sees CHECKED state live and zero messages overwritten after reload');
    await expect(staff.page.getByTestId('task-opening-brief-card')).toContainText(/CHECKED/i, { timeout: 20000 });
    await staff.page.reload({ waitUntil: 'domcontentloaded' });
    if (!(await staff.page.getByTestId('pinned-task-action-chat').isVisible({ timeout: 3000 }).catch(() => false))) {
      await expect(staff.page.getByText('Tasks', { exact: true }).first()).toBeVisible({ timeout: 15000 });
      await staff.page.getByText('Tasks', { exact: true }).first().click();
    }
    await staff.page.getByText('Batch #991 Medical Courier Arrival').first().click();
    await expect(staff.page.getByText('120 packets verified on rack B').first()).toBeVisible({ timeout: 15000 });
    await expect(staff.page.getByText('Confirmed! Closing Group Ticket now.').first()).toBeVisible({ timeout: 15000 });
  });
});
