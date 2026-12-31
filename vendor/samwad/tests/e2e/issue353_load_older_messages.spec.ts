import fs from 'fs';
import { qaTest as test, expect } from '@geeksman/core-ui/e2e';

test.describe('Issue #353: Load older messages button visibility & styling', () => {
  test('Load older messages button is hidden at bottom and appears as blue pill only when scrolled to top', async ({
    page,
    qa,
    studio,
  }) => {
    const admin = await qa.actor('admin');
    await qa.loginViaUI(page, 'samwad-ui', admin, studio);

    const groupTitle = `QA Issue 353 Scroll ${Date.now()}`;

    await studio.step('Create group and seed 205 messages via backend API');
    const qaEnv = JSON.parse(fs.readFileSync(process.env.QA_ENV_FILE!, 'utf-8'));
    const rawBase = String(qaEnv.backendURL).replace(/\/$/, '');
    const apiBase = rawBase.endsWith('/api/v1') ? rawBase : `${rawBase}/api/v1`;
    const threadId = await page.evaluate(async ({ title, apiBase }) => {
      const token = localStorage.getItem('token') || '';
      const tenant = localStorage.getItem('tenant_code') || '';
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(tenant ? { 'X-Tenant-Code': tenant } : {}),
      };
      const createRes = await fetch(`${apiBase}/samwad/threads`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ title, type: 'group', visibility: 'internal' }),
      });
      const createJson = await createRes.json();
      const id = createJson?.data?.id || createJson?.id;
      if (!id) throw new Error('Failed to create group thread');

      // Seed 205 messages in batches of 25
      for (let batch = 0; batch < 205; batch += 25) {
        const promises = [];
        for (let i = batch + 1; i <= Math.min(batch + 25, 205); i++) {
          promises.push(
            fetch(`${apiBase}/samwad/threads/${id}/messages`, {
              method: 'POST',
              headers,
              body: JSON.stringify({ content: `Seeded Msg ${String(i).padStart(3, '0')}` }),
            })
          );
        }
        await Promise.all(promises);
      }
      return id;
    }, { title: groupTitle, apiBase });

    expect(threadId).toBeTruthy();

    await studio.step('Reload and open the seeded group');
    await page.reload({ waitUntil: 'domcontentloaded' });
    const groupRow = page.getByText(groupTitle).first();
    await expect(groupRow).toBeVisible({ timeout: 15000 });
    await groupRow.click();

    await expect(page.locator('text=/Seeded Msg \\d+/').first()).toBeVisible({ timeout: 15000 });

    await studio.step('Verify Load older messages button is hidden while at bottom');
    const loadOlderBtn = page.getByTestId('load-older-messages-btn');
    await expect(loadOlderBtn).toHaveCount(0);

    await studio.step('Scroll to top and verify blue Load older messages pill appears');
    await page.evaluate(() => {
      const scrollers = Array.from(document.querySelectorAll('div')).filter(
        (el) => el.scrollHeight > el.clientHeight + 50 && getComputedStyle(el).overflowY !== 'visible'
      );
      for (const el of scrollers) {
        el.scrollTop = 0;
        el.dispatchEvent(new Event('scroll', { bubbles: true }));
      }
    });

    await expect(loadOlderBtn).toBeVisible({ timeout: 5000 });
    await expect(loadOlderBtn).toHaveText('Load older messages');

    await studio.step('Click Load older messages and verify older messages load');
    await loadOlderBtn.click();
    await expect(page.getByText('Seeded Msg 001').first()).toBeVisible({ timeout: 10000 });
  });
});
