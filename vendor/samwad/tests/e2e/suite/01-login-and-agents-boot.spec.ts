import { qaTest as test, expect } from '@geeksman/core-ui/e2e';

test.describe('Samwad From-Scratch Login & Agents Boot', () => {
  test('01. Clean browser UI login loads Home and renders AI Operations Agents', async ({
    page,
    qa,
    studio,
  }, testInfo) => {
    const admin = await qa.actor('admin');
    const isMobile = testInfo.project.name.includes('mobile');

    await qa.loginViaUI(page, 'samwad-ui', admin, studio);

    const storedTenant = await page.evaluate(() => window.localStorage.getItem('tenant_code') || '');
    expect(storedTenant.toLowerCase()).toBe(admin.tenantCode.toLowerCase());

    await studio.step('Open Agents tab from Samwad home');
    const agentsTabBtn = isMobile
      ? page.locator('button[data-tab="agents"]').first()
      : page.locator('button[title="AI Agents"]').first();
    await studio.click(agentsTabBtn, 300);

    const heading = page.locator('h2', { hasText: 'AI Operations Agents' }).first();
    await expect(heading).toContainText('AI Operations Agents');

    await studio.step('Verify Stock / Support Agents are listed');
    const agentContent = page.locator('text=/Agent Stock|Support Agent|Purchase Agent/i').first();
    await expect(agentContent).toContainText(/Agent/i);
  });
});
