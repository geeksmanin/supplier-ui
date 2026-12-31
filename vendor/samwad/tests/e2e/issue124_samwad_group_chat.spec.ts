import { studioTest as test, expect } from './studioFixture.e2e';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://127.0.0.1:8082';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

let authToken = '';
let testThreadId = '';

test.describe('Issue #124: Samwad Group Chat Interactive Studio Demo & Full Flow Verification', () => {
  test.setTimeout(180000);

  test.beforeAll(async () => {
    // 1. Authenticate with real backend
    try {
      const loginRes = await fetch(`${BACKEND_BASE}/api/v1/tenant/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Code': 'platform',
        },
        body: JSON.stringify({
          tenant_code: 'platform',
          email: 'admin@geeksman.co.in',
          password: 'admin@123',
        }),
      });
      if (loginRes.ok) {
        const loginData = await loginRes.json();
        authToken = loginData?.data?.access_token || loginData?.data?.token || '';
      }
    } catch (e) {
      console.warn('Backend login attempt error:', e);
    }

    if (authToken) {
      // 2. Create test group thread via real backend
      try {
        const createRes = await fetch(`${BACKEND_BASE}/api/v1/samwad/threads`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${authToken}`,
            'Content-Type': 'application/json',
            'X-Tenant-Code': 'platform',
          },
          body: JSON.stringify({
            type: 'group',
            title: `Samwad Launch Squad ${Date.now().toString().slice(-4)}`,
            description: 'Initial group description for testing Issue 124',
            visibility: 'private',
          }),
        });
        if (createRes.ok) {
          const createData = await createRes.json();
          testThreadId = createData?.data?.id || '';
        }
      } catch (e) {
        console.warn('Backend create thread error:', e);
      }

      // 3. Post a message from Platform Admin to verify sender name
      if (testThreadId) {
        try {
          await fetch(`${BACKEND_BASE}/api/v1/samwad/threads/${testThreadId}/messages`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${authToken}`,
              'Content-Type': 'application/json',
              'X-Tenant-Code': 'platform',
            },
            body: JSON.stringify({
              text: 'Welcome team! Issue 124 group chat verification message.',
            }),
          });
        } catch (e) {
          console.warn('Backend send message error:', e);
        }
      }
    }
  });

  test('Full Interactive Flow: Sender Name, Edit Group Info, and Group Permissions', async ({ page, studio }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Inject authenticated staff session into localStorage
    await page.addInitScript(
      ({ token, threadId, apiBase }) => {
        try {
          Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
        } catch (_e) {}
        (window as any).wails = {};

        if (token) {
          localStorage.setItem('token', token);
          localStorage.setItem('auth_token', token);
          localStorage.setItem('access_token', token);
        }
        // Use a different user_id so Platform Admin's incoming message is treated as !isSelf and displays sender name
        localStorage.setItem('user_id', 'usr-staff-viewer-101');
        localStorage.setItem('user_name', 'Alice Reviewer');
        localStorage.setItem('user_email', 'alice@geeksman.co.in');
        localStorage.setItem('tenant_code', 'platform');
        localStorage.setItem('active_tenant_code', 'platform');
        localStorage.setItem('current_tenant_code', 'platform');
        localStorage.setItem('workspace_code', 'platform');
        localStorage.setItem(
          'user_permissions',
          JSON.stringify(['samwad_group:create', 'samwad_group:delete', 'threads.write', 'admin'])
        );
        localStorage.setItem('portal_override_backend_url', 'true');
        localStorage.setItem('portal_backend_url', apiBase);
        (window as any).runtimeConfig = { apiBaseUrl: apiBase };
      },
      { token: authToken, threadId: testThreadId, apiBase: `${BACKEND_BASE}/api/v1` }
    );

    // Navigate to the target group chat thread
    const targetUrl = testThreadId
      ? `${SAMWAD_UI_BASE}/#/?channel=thr-${testThreadId}`
      : `${SAMWAD_UI_BASE}/#/`;

    await page.goto(targetUrl);
    await page.waitForLoadState('domcontentloaded');

    // ─────────────────────────────────────────────────────────────
    // Scene 1: Sender Name Reflection in Live Chat
    // ─────────────────────────────────────────────────────────────
    await studio.caption('Issue #124 Walkthrough: Samwad Group Chat Full Verification');
    await studio.pause(1000);

    // Wait for the room header to be visible
    const chatHeader = page.locator('header').first();
    await expect(chatHeader).toBeVisible({ timeout: 15000 });

    await studio.caption('Scene 1: Verifying Sender Name Reflection in Live Chat');

    // Locate the incoming message bubble and sender name
    const senderHeader = page.getByText('Platform Admin', { exact: true }).first();
    await expect(senderHeader).toBeVisible({ timeout: 15000 });
    await expect(senderHeader).toHaveText('Platform Admin');

    const msgText = page.locator('text=Welcome team! Issue 124 group chat verification message.').first();
    await expect(msgText).toBeVisible({ timeout: 10000 });
    await expect(msgText).toContainText('Welcome team! Issue 124 group chat verification message.');

    await studio.moveTo(senderHeader);
    await studio.caption('Sender Name "Platform Admin" cleanly reflected (not "staff" or blank)');
    await studio.pause(1500);

    // ─────────────────────────────────────────────────────────────
    // Scene 2: Edit Group Name and Description
    // ─────────────────────────────────────────────────────────────
    await studio.caption('Scene 2: Opening Group Info Drawer to Edit Group Details');

    // Click chat room header left to open group info
    const headerLeft = page.locator('header > div').first();
    await studio.click(headerLeft, 600);

    // If drawer not yet open, use Menu dropdown -> Group info
    const groupInfoTitle = page.locator('span:has-text("Group info")').first();
    try {
      await groupInfoTitle.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      const menuBtn = page.locator('button[title="Menu"]').first();
      await studio.click(menuBtn, 400);
      const groupInfoMenuItem = page.locator('button:has-text("Group info")').first();
      await studio.click(groupInfoMenuItem, 600);
    }

    // Wait for Group info drawer
    await expect(groupInfoTitle).toBeVisible({ timeout: 10000 });
    await studio.pause(800);

    // Click Edit Group Name pencil button
    const editTitleBtn = page.locator('button[title="Edit group name"]').first();
    await expect(editTitleBtn).toBeVisible({ timeout: 5000 });
    await studio.caption('Clicking edit pencil to modify Group Name');
    await studio.click(editTitleBtn, 400);

    // Fill new group title
    const titleInput = page.locator('input[type="text"]').last();
    await expect(titleInput).toBeVisible();
    await studio.caption('Updating Group Name to: Geeksman Core Engineering');
    await studio.fill(titleInput, 'Geeksman Core Engineering', 400);

    // Click Save title check button
    const saveTitleBtn = page.locator('button[title="Save title"]').first();
    await studio.click(saveTitleBtn, 800);

    // Assert updated title is visible
    const updatedTitleHeader = page.locator('h3:has-text("Geeksman Core Engineering")').first();
    await expect(updatedTitleHeader).toBeVisible({ timeout: 10000 });
    await expect(updatedTitleHeader).toHaveText('Geeksman Core Engineering');
    await studio.caption('Group Name successfully updated to "Geeksman Core Engineering"');
    await studio.pause(1200);

    // Click Edit Description pencil button
    const editDescBtn = page.locator('button[title="Edit description"]').first();
    await expect(editDescBtn).toBeVisible({ timeout: 5000 });
    await studio.caption('Clicking edit pencil to modify Group Description');
    await studio.click(editDescBtn, 400);

    // Fill new group description
    const descTextarea = page.locator('textarea').first();
    await expect(descTextarea).toBeVisible();
    await studio.caption('Updating Group Description');
    await studio.fill(
      descTextarea,
      'Official discussion channel for Geeksman platform engineering and releases.',
      400
    );

    // Click Save description button
    const saveDescBtn = page.locator('button:has-text("Save")').first();
    await studio.click(saveDescBtn, 800);

    // Assert updated description is visible
    const updatedDesc = page.locator('text=Official discussion channel for Geeksman platform engineering').first();
    await expect(updatedDesc).toBeVisible({ timeout: 10000 });
    await expect(updatedDesc).toContainText('Official discussion channel for Geeksman platform engineering');
    await studio.caption('Group Description successfully updated and persisted');
    await studio.pause(1500);

    // ─────────────────────────────────────────────────────────────
    // Scene 3: Samwad Group Permissions (Delete Group Action)
    // ─────────────────────────────────────────────────────────────
    await studio.caption('Scene 3: Verifying Group Delete Permission & Action');

    // Scroll to and locate "Delete group" action row
    const deleteGroupRow = page.locator('text=Delete group').first();
    await deleteGroupRow.scrollIntoViewIfNeeded();
    await expect(deleteGroupRow).toBeVisible({ timeout: 10000 });
    await expect(deleteGroupRow).toContainText('Delete group');

    await studio.moveTo(deleteGroupRow);
    await studio.caption('User with samwad_group:delete permission has active "Delete group" control');
    await studio.pause(1000);

    // Click Delete group row to open confirmation dialog
    await studio.click(deleteGroupRow, 600);

    const deleteModalTitle = page.locator('h4:has-text("Delete this group?")').first();
    await expect(deleteModalTitle).toBeVisible({ timeout: 10000 });
    await expect(deleteModalTitle).toHaveText('Delete this group?');
    await studio.caption('Delete Group confirmation modal displayed with irreversible warning');
    await studio.pause(1800);

    // Click Cancel on confirmation modal to preserve test group
    const cancelModalBtn = page.locator('button:has-text("Cancel")').last();
    await studio.click(cancelModalBtn, 600);
    await studio.pause(800);

    await studio.caption('Full verification complete: All 3 sub-issues in #124 verified live!');
    await studio.pause(2000);
  });
});
