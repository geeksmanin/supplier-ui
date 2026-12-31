import { qaTest as test, expect } from '../../vendor/core-ui/e2e/qa.fixture';
import type { TestActor } from '../../vendor/core-ui/e2e/auth.e2e';

const TASK_BRIEF_BODY = `Batch #404 Main Godown — Verify 120 Eco Tissue Packs
Godown: BORA ROOM • Confirm carton seals and rack number`;

async function provisionScopedStaff(
  backendURL: string,
  adminActor: TestActor,
  displayName: string,
  scope: 'own' | 'ownTeam'
): Promise<TestActor> {
  const base = backendURL.replace(/\/+$/, '');
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${adminActor.token}` };
  const permsRes = await fetch(`${base}/tenant/permissions`, { headers });
  const permsJson = await permsRes.json().catch(() => ({}));
  const pList = Array.isArray(permsJson?.data?.permissions) ? permsJson.data.permissions : [];
  const wanted = ['list_ticket', 'view_ticket', 'create_ticket', 'update_ticket', 'update_status_ticket'];
  const permissionsPayload = pList
    .filter((p: any) => p?.id && wanted.includes(String(p.key || p.name || '')))
    .map((p: any) => ({ permission_id: String(p.id), scope }));

  const roleRes = await fetch(`${base}/tenant/roles`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: `Scoped ${scope} Role ${suffix}`,
      description: `E2E ${scope} visibility role`,
      permissions: permissionsPayload,
    }),
  });
  const roleJson = await roleRes.json().catch(() => ({}));
  const roleId = roleJson?.data?.id || roleJson?.data?.ID;
  if (!roleRes.ok || !roleId) {
    throw new Error(`Role create failed: ${roleRes.status}`);
  }

  const email = `staff_${suffix}@geeksman.test`;
  const secret = `Scp#${Date.now().toString(36)}!`;
  const userRes = await fetch(`${base}/tenant/users`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: displayName,
      email,
      phone: `+919${String(Math.floor(100000000 + Math.random() * 899999999))}`,
      password: secret,
      role_ids: [String(roleId)],
      user_type: 'staff',
      is_all_subscriptions: true,
    }),
  });
  if (!userRes.ok) {
    throw new Error(`User create failed: ${userRes.status}`);
  }

  const loginRes = await fetch(`${base}/tenant/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tenant_code: adminActor.tenantCode, email, password: secret }),
  });
  const loginJson = await loginRes.json().catch(() => ({}));
  const token = loginJson?.data?.access_token;
  if (!loginRes.ok || !token) {
    throw new Error(`Login failed: ${loginRes.status}`);
  }
  const payload = JSON.parse(Buffer.from(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  return {
    role: 'staff',
    tenantCode: adminActor.tenantCode,
    email,
    password: secret,
    token,
    userId: String(payload.user_id || payload.sub || ''),
    displayName,
  };
}

test.describe('Issue #397 Studio Demo: New Accounts, Team/Participant Visibility & Direct Task Reply', () => {
  test('Full walkthrough: Admin, Outside Staff (Hidden -> Added), Team Staff (Auto-Visible), Task Brief Reply & Mobile View', async ({ qa }) => {
    const admin = await qa.openPortalAs('samwad-ui', 'admin', { viewport: 'desktop' });
    const adminPage = admin.page;
    const adminStudio = admin.studio;

    const backendURL = await adminPage.evaluate(
      () => localStorage.getItem('portal_backend_url') || 'http://127.0.0.1:8089/api/v1'
    );

    await adminStudio.step('1. Provision 2 New Accounts: Rohan (Dispatch Team) & Neha (Accounts - Outside Team)', 600);
    const rohanActor = await provisionScopedStaff(backendURL, admin.actor, 'Rohan Warehouse', 'ownTeam');
    const nehaActor = await provisionScopedStaff(backendURL, admin.actor, 'Neha Accounts', 'ownTeam');

    const setupResult = await adminPage.evaluate(async (rohanId: string) => {
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token') || '';
      const base = localStorage.getItem('portal_backend_url') || 'http://127.0.0.1:8089/api/v1';
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
      const teamRes = await fetch(`${base}/hr/teams`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: `Dispatch Team ${Date.now()}`,
          description: 'Godown & Task Team',
          member_ids: rohanId ? [rohanId] : [],
        }),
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
    }, rohanActor.userId || '');
    expect(setupResult.teamStatus).toBe(201);
    expect(setupResult.ruleStatus).toBe(201);

    await adminStudio.step('2. Admin opens Group Tasks & creates Batch #404 Group Ticket (routed to Dispatch Team)', 700);
    const adminTasks = adminPage.getByText('Tasks', { exact: true }).first();
    await expect(adminTasks).toBeVisible({ timeout: 20000 });
    await adminStudio.click(adminTasks, 500);
    await expect(adminPage.getByTestId('pinned-task-action-chat')).toBeVisible({ timeout: 15000 });
    await adminStudio.click(adminPage.getByTestId('pinned-task-action-chat'), 400);
    await adminStudio.click(adminPage.getByTestId('new-task-btn').first(), 400);

    await adminStudio.click(adminPage.getByTestId('inline-task-composer').getByTestId('task-tags-edit-btn'), 300);
    await adminStudio.click(
      adminPage.getByTestId('inline-task-composer').getByTestId('task-tags-picker-menu').getByRole('button', { name: /INCOMING REC STOCKS/i }),
      300
    );
    await adminStudio.click(adminPage.getByTestId('inline-task-composer').getByTestId('task-tags-edit-btn'), 250);
    await adminStudio.fill(adminPage.getByTestId('inline-task-composer').locator('textarea'), TASK_BRIEF_BODY, 400);
    await adminStudio.click(adminPage.getByTestId('inline-task-composer').getByRole('button', { name: /Create Group Ticket/i }), 800);

    await expect(adminPage.getByTestId('task-opening-brief-card')).toBeVisible({ timeout: 15000 });
    await expect(adminPage.getByTestId('task-opening-brief-card')).toContainText('Batch #404 Main Godown');
    await adminStudio.pause(900);

    await adminStudio.step('3. Check New Account 1: Neha (Outside Team / Own-Only) -> Batch #404 is HIDDEN', 700);
    const neha = await qa.openPortalAs('samwad-ui', nehaActor, { viewport: 'desktop' });
    const nehaPage = neha.page;
    const nehaStudio = neha.studio;
    await nehaStudio.step('Neha (Outside Dispatch Team) checks Group Tasks — Batch #404 is NOT visible (#369 ABAC)', 700);
    const nehaTasks = nehaPage.getByText('Tasks', { exact: true }).first();
    await expect(nehaTasks).toBeVisible({ timeout: 20000 });
    await nehaStudio.click(nehaTasks, 500);
    await expect(nehaPage.getByTestId('pinned-task-action-chat')).toBeVisible({ timeout: 15000 });
    await expect(nehaPage.getByText('Batch #404 Main Godown')).toHaveCount(0);
    await nehaStudio.pause(1400);

    await adminStudio.step('4. Check New Account 2: Rohan (Dispatch Team Member) -> Sees Batch #404 automatically!', 700);
    const rohan = await qa.openPortalAs('samwad-ui', rohanActor, { viewport: 'desktop' });
    const rohanPage = rohan.page;
    const rohanStudio = rohan.studio;
    await rohanStudio.step('Rohan (Dispatch Team Member) opens Group Tasks — Batch #404 is visible!', 700);
    const rohanTasks = rohanPage.getByText('Tasks', { exact: true }).first();
    await expect(rohanTasks).toBeVisible({ timeout: 20000 });
    await rohanStudio.click(rohanTasks, 500);
    await expect(rohanPage.getByText('Batch #404 Main Godown').first()).toBeVisible({ timeout: 15000 });
    await rohanStudio.click(rohanPage.getByText('Batch #404 Main Godown').first(), 700);
    await expect(rohanPage.getByTestId('task-opening-brief-card')).toContainText('Confirm carton seals', { timeout: 15000 });

    await rohanStudio.step('5. Rohan clicks Reply directly on the Task Brief Card (quotes task like a normal message)', 600);
    await rohanStudio.click(rohanPage.getByTestId('task-brief-reply-btn'), 500);
    await expect(rohanPage.getByLabel('Cancel reply')).toBeVisible({ timeout: 5000 });
    await rohanPage.keyboard.type('120 Eco Tissue packs counted on Rack B-4');
    await rohanStudio.pause(400);
    await rohanStudio.click(rohanPage.getByRole('button', { name: /^Send$/i }), 800);
    await expect(rohanPage.getByText('120 Eco Tissue packs counted on Rack B-4').first()).toBeVisible({ timeout: 10000 });
    await expect(rohanPage.locator('.wa-reply-quote').first()).toBeVisible({ timeout: 10000 });
    await rohanStudio.pause(900);

    await adminStudio.step('6. Admin sees Rohan Task-Reply live & adds Neha via Group Participants', 700);
    await adminPage.bringToFront();
    await expect(adminPage.getByText('120 Eco Tissue packs counted on Rack B-4').first()).toBeVisible({ timeout: 20000 });
    await expect(adminPage.locator('.wa-reply-quote').first()).toBeVisible({ timeout: 10000 });
    await adminStudio.pause(700);

    const chatHeader = adminPage.locator('header').getByText('Batch #404 Main Godown').first();
    await adminStudio.click(chatHeader, 500);
    await expect(adminPage.getByText('Add participants', { exact: true })).toBeVisible({ timeout: 10000 });
    await adminStudio.click(adminPage.getByText('Add participants', { exact: true }), 400);
    await adminStudio.fill(adminPage.getByPlaceholder('Search staff to add...'), 'Neha', 400);
    await adminStudio.click(adminPage.getByText(/Neha Accounts/i).first(), 350);
    await adminStudio.click(adminPage.getByRole('button', { name: /Add Selected \(1\)/i }), 700);
    await adminStudio.click(adminPage.getByRole('button', { name: 'Close' }).first(), 500);

    await adminStudio.step('7. Neha now refreshes & sees Batch #404 because Admin added her as Participant!', 700);
    await nehaPage.bringToFront();
    await nehaStudio.step('Neha refreshes Group Tasks -> Batch #404 now appears & Neha replies on Task Brief!', 700);
    await nehaPage.reload({ waitUntil: 'domcontentloaded' });
    const nehaTasksAfter = nehaPage.getByText('Tasks', { exact: true }).first();
    await expect(nehaTasksAfter).toBeVisible({ timeout: 20000 });
    await nehaStudio.click(nehaTasksAfter, 500);
    await expect(nehaPage.getByText('Batch #404 Main Godown').first()).toBeVisible({ timeout: 15000 });
    await nehaStudio.click(nehaPage.getByText('Batch #404 Main Godown').first(), 700);
    await expect(nehaPage.getByText('120 Eco Tissue packs counted on Rack B-4').first()).toBeVisible({ timeout: 15000 });

    await nehaStudio.click(nehaPage.getByTestId('task-brief-reply-btn'), 500);
    await nehaPage.keyboard.type('Invoice & stock count approved by Accounts');
    await nehaStudio.click(nehaPage.getByRole('button', { name: /^Send$/i }), 800);
    await expect(nehaPage.getByText('Invoice & stock count approved by Accounts').first()).toBeVisible({ timeout: 10000 });
    await nehaStudio.pause(900);

    await adminStudio.step('8. Mobile View (Rohan Mobile 390x844): Tap Reply on Task Brief & send update', 600);
    const rohanMobile = await qa.openPortalAs('samwad-ui', rohanActor, { viewport: 'mobile' });
    const rmPage = rohanMobile.page;
    const rmStudio = rohanMobile.studio;
    await rmStudio.step('Mobile View: Rohan opens Batch #404 & replies on Task Brief', 600);
    const dismissMobileBanner = rmPage.getByRole('button', { name: /Dismiss banner/i });
    if (await dismissMobileBanner.isVisible({ timeout: 2500 }).catch(() => false)) {
      await dismissMobileBanner.click();
    }
    const rmTasks = rmPage.getByText('Tasks', { exact: true }).first();
    await expect(rmTasks).toBeVisible({ timeout: 20000 });
    await rmStudio.click(rmTasks, 500);
    if (await dismissMobileBanner.isVisible({ timeout: 1000 }).catch(() => false)) {
      await dismissMobileBanner.click();
    }
    await expect(rmPage.getByText('Batch #404 Main Godown').first()).toBeVisible({ timeout: 15000 });
    await rmStudio.click(rmPage.getByText('Batch #404 Main Godown').first(), 700);
    if (await dismissMobileBanner.isVisible({ timeout: 1000 }).catch(() => false)) {
      await dismissMobileBanner.click();
    }
    await rmStudio.click(rmPage.getByTestId('task-brief-reply-btn'), 500);
    await rmPage.keyboard.type('Packing label checked from Mobile app');
    await rmStudio.click(rmPage.getByRole('button', { name: /^Send$/i }), 900);
    await expect(
      rmPage.locator('.wa-message-bubble', { hasText: 'Packing label checked from Mobile app' }).first()
    ).toBeVisible({ timeout: 15000 });
    await rmStudio.pause(900);

    await adminPage.bringToFront();
    await adminStudio.step('9. Admin receives Mobile reply live -> Marks Working -> Marks CHECKED', 600);
    await expect(
      adminPage.locator('.wa-message-bubble', { hasText: 'Packing label checked from Mobile app' }).first()
    ).toBeVisible({ timeout: 20000 });
    const openAdminMenuSafely = async () => {
      const menuBtn = adminPage.locator('header button[title="Menu"]').last();
      await adminPage.waitForFunction(
        () => {
          const btns = Array.from(document.querySelectorAll('header button[title="Menu"]'));
          const btn = btns[btns.length - 1] as HTMLElement | undefined;
          if (!btn) return false;
          const r = btn.getBoundingClientRect();
          const topEl = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return Boolean(topEl && (topEl === btn || btn.contains(topEl)));
        },
        undefined,
        { timeout: 10000 }
      ).catch(() => undefined);
      await adminStudio.click(menuBtn, 400);
    };

    await openAdminMenuSafely();
    await adminStudio.click(adminPage.getByRole('button', { name: /Mark Working/i }), 700);
    await expect(adminPage.getByTestId('task-opening-brief-card')).toContainText(/Working/i, { timeout: 10000 });
    const markCheckedBtn = adminPage.getByRole('button', { name: /Mark CHECKED/i });
    if (!(await markCheckedBtn.isVisible({ timeout: 500 }).catch(() => false))) {
      await openAdminMenuSafely();
    }
    await expect(markCheckedBtn).toBeVisible({ timeout: 8000 });
    await adminStudio.click(markCheckedBtn, 400);
    await adminStudio.click(adminPage.getByRole('button', { name: /Yes, Mark CHECKED/i }), 800);
    await expect(adminPage.getByTestId('task-opening-brief-card')).toContainText(/CHECKED/i, { timeout: 10000 });
    await expect(rmPage.getByTestId('task-opening-brief-card')).toContainText(/CHECKED/i, { timeout: 20000 });
    await adminStudio.pause(1200);
    await adminStudio.caption(null);

    await rohanMobile.close();
    await rohan.close();
    await neha.close();
    await admin.close();
  });
});
