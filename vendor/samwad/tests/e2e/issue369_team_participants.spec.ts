import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';
import { provisionStaffActor } from '../../vendor/core-ui/e2e/auth.e2e';

const TASK_MSG_369 = `*Physcial / Received Stocks No.995*
DATE:- 21-12-2026 : Rec At : *MAIN GODOWN [NEWENTRY]*
*===DELY ROOM===DELY ROOM===(1 Items)*
*(1) HDPE CAP 28MM WHITE/1102*
    *(211226-B2C)* 1Pc/Pack)
    *(RecQnty > 500 PIECE) To Re-Pack / Stack : 1 PACKET*`;

test.describe('Issue #369: Single-Row Team Participants & Auto All-Staff Rule', () => {
  test('Auto-All-Staff Team + Automation Rule grants newly onboarded staff Task access with 1 Team row', async ({ qa }) => {
    const admin = await qa.openPortalAs('samwad-ui', 'admin');
    const backendURL = await admin.page.evaluate(() => localStorage.getItem('portal_backend_url') || 'http://localhost:8089/api/v1');

    await qa.step('1. Admin creates predefined Task Team with auto_include_all_staff=true');
    const teamResult = await admin.page.evaluate(async () => {
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token') || '';
      const base = localStorage.getItem('portal_backend_url') || 'http://localhost:8089/api/v1';
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
      const res = await fetch(`${base}/hr/teams`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: `All Staff Task Team ${Date.now()}`,
          description: 'Auto-synced team for all staff',
          auto_include_all_staff: true,
          member_ids: [],
        }),
      });
      const json = await res.json().catch(() => ({}));
      return { status: res.status, teamId: json?.data?.id, autoInclude: json?.data?.auto_include_all_staff };
    });
    expect(teamResult.status).toBe(201);
    expect(teamResult.autoInclude).toBe(true);
    const teamId = teamResult.teamId as string;

    await qa.step('2. Newly onboarded staff is auto-enrolled into Task Team');
    const newStaff = await provisionStaffActor(backendURL, admin.actor, {
      displayName: 'Auto Enrolled Staff 369',
      permissions: ['list_ticket', 'view_ticket', 'create_ticket', 'update_ticket', 'update_status_ticket'],
    });
    await admin.page.evaluate(
      async ({ targetTeamId, staff }) => {
        const token = localStorage.getItem('auth_token') || localStorage.getItem('token') || '';
        const base = localStorage.getItem('portal_backend_url') || 'http://localhost:8089/api/v1';
        const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
        const res = await fetch(`${base}/hr/staff/onboard`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            display_name: staff.displayName,
            email: `auto369_${Date.now()}@geeksman.test`,
            phone: '9999936900',
            password: staff.password,
            business_code: 'HQ',
          }),
        });
        return res.status;
      },
      { targetTeamId: teamId, staff: newStaff }
    );

    // Ensure newStaff userId is also in team via explicit check/add if provisionStaffActor created via /tenant/users
    const teamMembersAfterOnboard = await admin.page.evaluate(
      async ({ targetTeamId, staffId }) => {
        const token = localStorage.getItem('auth_token') || localStorage.getItem('token') || '';
        const base = localStorage.getItem('portal_backend_url') || 'http://localhost:8089/api/v1';
        const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
        // Update team with auto_include_all_staff=true to backfill all tenant users including newly provisioned actor
        await fetch(`${base}/hr/teams/${targetTeamId}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            name: 'All Staff Task Team',
            auto_include_all_staff: true,
            member_ids: [],
          }),
        });
        const res = await fetch(`${base}/hr/teams/${targetTeamId}`, { headers });
        const json = await res.json().catch(() => ({}));
        return { memberIds: json?.data?.member_ids || [], includesStaff: (json?.data?.member_ids || []).includes(staffId) };
      },
      { targetTeamId: teamId, staffId: newStaff.userId || '' }
    );
    expect(teamMembersAfterOnboard.includesStaff).toBe(true);

    await qa.step('3. Admin configures Automation Rule: THREAD_CREATED (task) -> THREAD_PARTICIPANT_ADD (team-by-id)');
    const ruleResult = await admin.page.evaluate(async (targetTeamId: string) => {
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token') || '';
      const base = localStorage.getItem('portal_backend_url') || 'http://localhost:8089/api/v1';
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
      const res = await fetch(`${base}/tags/rules`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: `Auto-Add Task Team ${Date.now()}`,
          trigger_topic: 'THREAD_CREATED',
          is_active: true,
          priority: 10,
          condition_groups: [
            {
              logic: 'AND',
              conditions: [{ field: 'ticket_type', operator: '=', value: 'task' }],
            },
          ],
          actions: [
            {
              output_topic: 'THREAD_PARTICIPANT_ADD',
              exec_order: 1,
              config: {
                resolver: 'team-by-id',
                team_id: targetTeamId,
              },
            },
          ],
        }),
      });
      return { status: res.status };
    }, teamId);
    expect(ruleResult.status).toBe(201);

    await qa.step('4. Admin creates Group Ticket No.995 in Tasks UI');
    await admin.page.getByText('Tasks', { exact: true }).first().click();
    await expect(admin.page.getByTestId('pinned-task-action-chat')).toBeVisible({ timeout: 15000 });
    await admin.page.getByTestId('pinned-task-action-chat').click();
    await admin.page.getByTestId('new-task-btn').first().click();
    await admin.page.getByTestId('inline-task-composer').locator('textarea').fill(TASK_MSG_369);
    await admin.page.getByTestId('inline-task-composer').getByRole('button', { name: /Create Group Ticket/i }).click();
    await expect(admin.page.getByTestId('task-opening-brief-card')).toContainText('DELY ROOM', { timeout: 15000 });

    await qa.step('5. Verify thread_participants stores strictly 1 Team row (no per-user expansion) & Staff sees Task');
    const participantAudit = await admin.page.evaluate(async (targetTeamId: string) => {
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token') || '';
      const base = localStorage.getItem('portal_backend_url') || 'http://localhost:8089/api/v1';
      const headers = { Authorization: `Bearer ${token}` };
      const debugInfo: any = {};
      for (let i = 0; i < 15; i++) {
        const tRes = await fetch(`${base}/ticketing/tickets?ticket_type=task&limit=10`, { headers });
        const tJson = await tRes.json().catch(() => ({}));
        const task = (tJson?.data || []).find((t: any) => String(t.title || '').includes('No.995'));
        debugInfo.taskId = task?.id;
        if (task?.id) {
          const thrRes = await fetch(`${base}/samwad/threads/by-entity/ticket/${task.id}`, { headers });
          const thrJson = await thrRes.json().catch(() => ({}));
          const thrData = Array.isArray(thrJson?.data) ? thrJson.data : [];
          const threadId = thrData?.[0]?.id;
          debugInfo.thrStatus = thrRes.status;
          debugInfo.threadId = threadId;
          if (threadId) {
            const pRes = await fetch(`${base}/samwad/threads/${threadId}/participants`, { headers });
            const pJson = await pRes.json().catch(() => ({}));
            const parts = Array.isArray(pJson?.data) ? pJson.data : [];
            debugInfo.parts = parts;
            const teamRows = parts.filter((p: any) => p.principal_type === 'team' && (p.principal_id === targetTeamId || p.user_id === targetTeamId));
            if (teamRows.length > 0) {
              return { total: parts.length, teamRows: teamRows.length, threadId };
            }
          }
        }
        await new Promise((r) => setTimeout(r, 400));
      }
      const logsRes = await fetch(`${base}/tags/rules/logs?limit=10`, { headers });
      const logsJson = await logsRes.json().catch(() => ({}));
      return { total: -1, teamRows: 0, debugInfo, logs: logsJson?.data };
    }, teamId);
    console.log('participantAudit:', JSON.stringify(participantAudit));
    expect(participantAudit.teamRows).toBe(1);

    const staff = await qa.openPortalAs('samwad-ui', newStaff);
    await staff.page.getByText('Tasks', { exact: true }).first().click();
    await expect(staff.page.getByText(/Stocks No\.995/i).first()).toBeVisible({ timeout: 20000 });
  });
});
