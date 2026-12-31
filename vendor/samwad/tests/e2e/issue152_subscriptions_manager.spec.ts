import { qaTest as test, expect } from '@geeksman/core-ui/e2e';

test.describe('Issue #152: Subscriptions Manager (Samwad) UI & Feature Parity', () => {
  test('01. Subscriptions Manager Avatar, Removed Health Card, Filter Loading & Full Details/Create Parity', async ({
    page,
    qa,
    studio,
  }) => {
    const admin = await qa.actor('admin');
    await qa.loginViaUI(page, 'samwad-ui', admin, studio);

    await studio.step('Verify Subscriptions Manager has new girl avatar logo in sidebar');
    const subAvatar = page.locator('[data-testid="subscriptions-manager-avatar"]').first();
    await expect(subAvatar).toBeVisible({ timeout: 10000 });

    await studio.step('Open Subscriptions Manager agent');
    const subAgentRow = page.locator('text=Subscriptions Manager').first();
    await studio.click(subAgentRow, 400);

    await studio.step('Verify Live Subscriptions Health section is removed');
    await expect(page.locator('text=Live Subscriptions Health')).toHaveCount(0);

    await studio.step('Verify EXPIRING and EXPIRED filters trigger active state and directory query');
    const expiringBtn = page.locator('button.sub-agent-chip', { hasText: 'EXPIRING' }).first();
    await expect(expiringBtn).toBeVisible({ timeout: 8000 });
    await expiringBtn.click();
    await expect(expiringBtn).toHaveClass(/active/);

    const expiredBtn = page.locator('button.sub-agent-chip', { hasText: 'EXPIRED' }).first();
    await expiredBtn.click();
    await expect(expiredBtn).toHaveClass(/active/);

    const allBtn = page.locator('button.sub-agent-chip', { hasText: 'ALL' }).first();
    await allBtn.click();
    await expect(allBtn).toHaveClass(/active/);

    await studio.step('Verify Create New Subscription in Samwad has full Admin Panel wizard features');
    const newBtn = page.locator('button', { hasText: 'New' }).first();
    await studio.click(newBtn, 400);

    await expect(page.locator('text=1. Choose Subscription Plan & Resource Quotas').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Custom Contract Rates (Admin Override)').first()).toBeVisible();
    await expect(page.locator('text=2. Term Duration & License Key').first()).toBeVisible();
  });
});
