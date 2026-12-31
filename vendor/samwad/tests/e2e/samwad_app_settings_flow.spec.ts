import { test, expect, Page, Locator } from '@playwright/test';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8082';
const SAMWAD_UI_BASE = process.env.SAMWAD_UI_URL || 'http://localhost:3004';

let authToken = '';
let authUser: any = null;

// Helper: Smooth mouse glide to target element
async function smoothMoveTo(page: Page, locator: Locator, steps = 15) {
  await locator.scrollIntoViewIfNeeded().catch(() => {});
  const box = await locator.boundingBox();
  if (box) {
    const targetX = Math.round(box.x + box.width / 2);
    const targetY = Math.round(box.y + box.height / 2);
    await page.mouse.move(targetX, targetY, { steps });
    await page.waitForTimeout(200);
  }
}

// Helper: Smooth glide then click
async function smoothClick(page: Page, locator: Locator, steps = 15) {
  await locator.scrollIntoViewIfNeeded().catch(() => {});
  await smoothMoveTo(page, locator, steps);
  await page.waitForTimeout(150);
  await locator.click();
  await page.waitForTimeout(400);
}

test.describe('Samwad Desktop App-Level Settings & Multi-Branch Tenancy (Issue #86)', () => {

  test.beforeAll(async () => {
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
        const data = await loginRes.json();
        authToken = data?.data?.access_token || data?.data?.token || '';
        authUser = data?.data?.user || null;
      }
    } catch (err) {
      console.warn('Backend login warning in test:', err);
    }
  });

  test.beforeEach(async ({ context }) => {
    if (!authToken) throw new Error('Backend login failed in beforeAll');
    const token = authToken;
    const activeEmail = authUser?.email || 'admin@geeksman.co.in';
    const activeName = authUser?.name || 'Platform Admin';
    const activeUserId = authUser?.id || authUser?.user_id || '01a1cf17-60fd-7981-82b3-26b41c053c7e';

    // 1. Inject Visual Demo Cursor with glowing emerald indicator and click ripples
    await context.addInitScript(() => {
      const injectVisualCursor = () => {
        if (document.getElementById('playwright-demo-cursor')) return;
        const cursor = document.createElement('div');
        cursor.id = 'playwright-demo-cursor';
        cursor.setAttribute('style', 'position:fixed;top:0;left:0;pointer-events:none !important;z-index:2147483647;transition:transform 0.04s linear;transform:translate(640px,400px);');
        cursor.innerHTML = `
          <div style="position:relative;width:32px;height:32px;pointer-events:none !important;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" style="filter:drop-shadow(0 2px 5px rgba(0,0,0,0.45));pointer-events:none !important;">
              <path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87c.45 0 .67-.54.35-.85L6.35 2.85a.5.5 0 0 0-.85.36z" fill="#008069" stroke="#FFFFFF" stroke-width="2"/>
            </svg>
            <div id="playwright-cursor-ripple" style="
              position:absolute;
              top:4px;
              left:4px;
              width:30px;
              height:30px;
              border-radius:50%;
              border:2.5px solid #008069;
              background:rgba(0,128,105,0.25);
              opacity:0;
              pointer-events:none !important;
              transform:translate(-50%, -50%) scale(0.3);
              transition:transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease-out;
            "></div>
          </div>
        `;
        document.documentElement.appendChild(cursor);

        window.addEventListener('mousemove', (e) => {
          cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        }, { passive: true });

        window.addEventListener('mousedown', () => {
          const ripple = document.getElementById('playwright-cursor-ripple');
          if (ripple) {
            ripple.style.transition = 'none';
            ripple.style.opacity = '1';
            ripple.style.transform = 'translate(-50%, -50%) scale(0.4)';
            requestAnimationFrame(() => {
              setTimeout(() => {
                ripple.style.transition = 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease-out';
                ripple.style.transform = 'translate(-50%, -50%) scale(2.4)';
                ripple.style.opacity = '0';
              }, 15);
            });
          }
        }, { passive: true });
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectVisualCursor);
      } else {
        injectVisualCursor();
      }
    });

    // 2. Setup LocalStorage session & multi-branch config
    await context.addInitScript(({ tokenValue, backendBase, email, name, userId }) => {
      try {
        Object.defineProperty(window.navigator, 'standalone', { value: true, configurable: true });
      } catch (e) {}
      (window as any).wails = {};

      localStorage.setItem('backend_port', '8082');
      localStorage.setItem('portal_override_backend_url', 'true');
      localStorage.setItem('portal_backend_url', `${backendBase}/api/v1`);
      localStorage.setItem('tenant_code', 'platform');
      localStorage.setItem('workspace_code', 'platform');
      localStorage.setItem('current_tenant_code', 'platform');
      localStorage.setItem('portal_tenant_code', 'platform');
      localStorage.setItem('token', tokenValue);
      localStorage.setItem('access_token', tokenValue);
      localStorage.setItem('staff_token', tokenValue);
      localStorage.setItem('user_id', userId);
      localStorage.setItem('user_name', name);
      localStorage.setItem('user_email', email);
      localStorage.setItem('allowed_branches', 'HQ,DELHI,MUMBAI');

      // Preserve active branch across reloads if already set by branch switch
      if (!localStorage.getItem('active_branch')) {
        localStorage.setItem('active_branch', 'HQ');
      }
    }, { tokenValue: token, backendBase: BACKEND_BASE, email: activeEmail, name: activeName, userId: activeUserId });
  });

  test('Full Showcase: Header Settings -> Profile Presence -> Multi-Branch Switch -> Reload -> Clean Typography -> Logout', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${SAMWAD_UI_BASE}/?workspace=platform`);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1500);

    // Dismiss any PWA prompt
    const pwaLaterBtn = page.locator('button:has-text("Later"), button:has-text("Maybe Later"), button:has-text("✕")').first();
    if (await pwaLaterBtn.isVisible().catch(() => false)) {
      await pwaLaterBtn.click().catch(() => {});
      await page.waitForTimeout(400);
    }

    // Move cursor into view smoothly
    await page.mouse.move(640, 400, { steps: 10 });
    await page.waitForTimeout(600);

    // 1. Move to Desktop Header Toolbar & Click Samwad Settings
    console.log('Step 1: Navigating to Samwad Settings button in Header');
    const settingsHeaderBtn = page.locator('button[title="Samwad Settings"], button[aria-label="Samwad Settings"]').first();
    await expect(settingsHeaderBtn).toBeVisible({ timeout: 10000 });
    await smoothClick(page, settingsHeaderBtn, 20);
    await page.waitForTimeout(800);

    // 2. Verify Modal is Open
    const settingsModal = page.locator('div[role="dialog"]');
    await expect(settingsModal).toBeVisible({ timeout: 8000 });
    console.log('Step 2: Modal opened cleanly');

    // 3. Showcase User Profile & Presence Section
    const profileCard = page.locator('div:has-text("@geeksman.co.in"), div:has-text("Tenant:"), div:has-text("Status")').first();
    await smoothMoveTo(page, profileCard, 15);
    await page.waitForTimeout(800);

    // 4. Edit Bio
    console.log('Step 4: Editing Bio status');
    const editBioBtn = page.locator('button[title="Edit Status Bio"], button:has-text("Edit")').first();
    await expect(editBioBtn).toBeVisible({ timeout: 6000 });
    await smoothClick(page, editBioBtn, 12);
    await page.waitForTimeout(400);

    const bioInput = page.locator('input[placeholder*="Available at Dispatch"]').first();
    await expect(bioInput).toBeVisible({ timeout: 5000 });
    await bioInput.fill('');
    await bioInput.pressSequentially('Available at Dispatch Bay 3 • Active', { delay: 35 });
    await page.waitForTimeout(400);

    const saveBioBtn = page.locator('button:has-text("Save")').first();
    await expect(saveBioBtn).toBeVisible({ timeout: 5000 });
    await smoothClick(page, saveBioBtn, 12);
    await page.waitForTimeout(600);

    // 5. Showcase Operating Branch Tenancy Options
    console.log('Step 5: Exploring Operating Branches');
    const hqOption = page.locator('button:has-text("Head Office")').first();
    const delhiOption = page.locator('button:has-text("Delhi Distribution Hub")').first();
    const mumbaiOption = page.locator('button:has-text("Mumbai Central Warehouse")').first();

    await expect(hqOption).toBeVisible({ timeout: 6000 });
    await expect(delhiOption).toBeVisible({ timeout: 6000 });
    await expect(mumbaiOption).toBeVisible({ timeout: 6000 });

    // Hover over branches
    await smoothMoveTo(page, hqOption, 15);
    await page.waitForTimeout(500);
    await smoothMoveTo(page, mumbaiOption, 15);
    await page.waitForTimeout(500);
    await smoothMoveTo(page, delhiOption, 15);
    await page.waitForTimeout(500);

    // 6. Showcase Typography Settings
    console.log('Step 6: Showcasing Typography');
    const largeFontBtn = page.locator('button:has-text("Large")').first();
    await expect(largeFontBtn).toBeVisible({ timeout: 5000 });
    await smoothClick(page, largeFontBtn, 15);
    await page.waitForTimeout(500);

    const modernFontBtn = page.locator('button:has-text("Modern")').first();
    await expect(modernFontBtn).toBeVisible({ timeout: 5000 });
    await smoothClick(page, modernFontBtn, 15);
    await page.waitForTimeout(500);

    // 7. Showcase that "Live Typography Preview" green box is GONE!
    const greenPreviewBox = page.getByText('Live Typography Preview').or(page.getByText('🟢 [Stock Inward]'));
    await expect(greenPreviewBox).toHaveCount(0);
    console.log('Step 7: Confirmed green preview box completely removed');

    // 8. Showcase Footer: Reset to Defaults and the New Log Out Button
    console.log('Step 8: Showcasing Footer & Logout button');
    const resetBtn = page.locator('button:has-text("Reset to Defaults")').first();
    await smoothMoveTo(page, resetBtn, 15);
    await page.waitForTimeout(400);

    const logOutBtn = page.locator('button:has-text("Log Out")').first();
    await expect(logOutBtn).toBeVisible({ timeout: 5000 });
    await smoothMoveTo(page, logOutBtn, 15);
    await page.waitForTimeout(1000); // Linger on the new Log Out button

    // 9. Switch Operating Branch to DELHI -> Triggers clean app reload
    console.log('Step 9: Switching Branch to DELHI');
    await smoothClick(page, delhiOption, 15);
    await page.waitForTimeout(2000);

    // Wait for page reload to settle
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1500);

    // Assert localStorage active_branch persisted as DELHI
    const activeBranchCode = await page.evaluate(() => localStorage.getItem('active_branch'));
    expect(activeBranchCode).toBe('DELHI');

    // 10. Re-open Settings to verify DELHI is now active with blue badge & checkmark
    console.log('Step 10: Re-opening Settings to verify DELHI is active');
    const reOpenSettingsBtn = page.locator('button[title="Samwad Settings"], button[aria-label="Samwad Settings"]').first();
    await expect(reOpenSettingsBtn).toBeVisible({ timeout: 10000 });
    await smoothClick(page, reOpenSettingsBtn, 15);
    await page.waitForTimeout(1000);

    // Verify DELHI is selected with checkmark
    const activeDelhiCard = page.locator('button:has-text("Delhi Distribution Hub")').first();
    await expect(activeDelhiCard).toBeVisible({ timeout: 6000 });
    await expect(activeDelhiCard.locator('svg.lucide-check')).toBeVisible();
    await smoothMoveTo(page, activeDelhiCard, 15);
    await page.waitForTimeout(1000);

    // 11. Finally, demonstrate the new LOG OUT button in action!
    console.log('Step 11: Clicking Log Out in Settings Footer');
    const finalLogoutBtn = page.locator('button:has-text("Log Out")').first();
    await expect(finalLogoutBtn).toBeVisible();
    await smoothClick(page, finalLogoutBtn, 15);
    await page.waitForTimeout(2000);

    // Verify application navigated to Login screen
    console.log('Step 12: Verifying Login screen');
    const loginScreenElement = page.locator('input[type="password"]').first();
    await expect(loginScreenElement).toBeVisible({ timeout: 10000 });
    console.log('✓ Successfully logged out to Login screen');

    // Wait 2.5s on Login screen for clean, professional video conclusion
    await page.waitForTimeout(2500);
  });
});
