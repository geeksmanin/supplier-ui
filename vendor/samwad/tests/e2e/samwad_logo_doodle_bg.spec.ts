import { qaTest as test, expect } from '@geeksman/core-ui/e2e';

test.describe('Samvad Dotted Logo Chat Background', () => {
  test('Samvad Assistant & chat rooms render dotted Samvad logo wallpaper', async ({
    page,
    qa,
    studio,
  }) => {
    const admin = await qa.actor('admin');
    await qa.loginViaUI(page, 'samwad-ui', admin, studio);

    await studio.step('Open Samvad Assistant');
    const assistantRow = page.locator('.channel-row-item', { hasText: 'Samvad Assistant' }).first();
    if (await assistantRow.isVisible().catch(() => false)) {
      await studio.click(assistantRow, 400);
    } else {
      const agentsTab = page.locator('button', { hasText: 'Agents' }).first();
      await expect(agentsTab).toBeVisible({ timeout: 10000 });
      await studio.click(agentsTab, 300);
      const assistantCard = page.getByText('Samvad Assistant').first();
      await expect(assistantCard).toBeVisible({ timeout: 10000 });
      await studio.click(assistantCard, 400);
    }

    await studio.step('Verify Samvad Assistant stream has dotted agent logo wallpaper');
    const streamEl = page.getByTestId('system-agent-chat-stream');
    await expect(streamEl).toBeVisible({ timeout: 10000 });

    const bgStyles = await streamEl.evaluate((el) => {
      const cs = window.getComputedStyle(el);
      return {
        backgroundColor: cs.backgroundColor,
        backgroundImage: cs.backgroundImage,
        backgroundSize: cs.backgroundSize,
      };
    });
    expect(bgStyles.backgroundColor).toBe('rgb(239, 234, 226)');
    expect(bgStyles.backgroundImage).toContain('data:image/svg+xml');
    expect(bgStyles.backgroundSize).toBe('180px 180px');

    await studio.step('Interact with Samvad Assistant over dotted logo background');
    const composer = page.locator('input[placeholder*="Samvad Assistant"], textarea[placeholder*="Samvad Assistant"]').first();
    await expect(composer).toBeVisible({ timeout: 10000 });
    await composer.fill('branch');
    await composer.press('Enter');

    await expect(streamEl.getByText('Switch Branch', { exact: false }).first()).toBeVisible({ timeout: 10000 });
  });
});
