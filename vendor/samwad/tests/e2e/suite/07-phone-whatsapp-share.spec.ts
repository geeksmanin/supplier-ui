import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import type { Locator, Page } from '@playwright/test';
import {
  createGroupViaDesktopUI,
  openSamwadActor,
  sendComposerMessage,
} from '../fixtures/samwad.fixture';

const SAMPLE_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

const SECOND_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

async function installWhatsAppWindowSpy(page: Page): Promise<void> {
  const fn = () => {
    if ((window as any).__waOpenSpyInstalled) return;
    (window as any).__waOpenSpyInstalled = true;
    (window as any).__openedWaUrls = [];
    const origOpen = window.open.bind(window);
    window.open = ((url?: string | URL, target?: string, features?: string) => {
      const str = String(url || '');
      if (str.includes('wa.me') || str.includes('whatsapp')) {
        (window as any).__openedWaUrls.push(str);
        return {} as Window;
      }
      return origOpen(url, target, features);
    }) as typeof window.open;
  };
  await page.addInitScript(fn);
  await page.evaluate(fn);
}

async function getOpenedWaCount(page: Page): Promise<number> {
  return page.evaluate(() => ((window as any).__openedWaUrls || []).length);
}

async function getLatestOpenedWaUrl(page: Page): Promise<string> {
  return page.evaluate(() => {
    const arr = (window as any).__openedWaUrls || [];
    return arr[arr.length - 1] || '';
  });
}

async function uploadPhotoWithCaption(
  page: Page,
  caption: string,
  files: Array<{ name: string; mimeType: string; buffer: Buffer }>
): Promise<void> {
  const selector =
    files.length > 1
      ? 'input[type="file"][accept*="image"][multiple]'
      : 'input[type="file"][accept*="image"]';
  const fileInput = page.locator(selector).first();
  await fileInput.setInputFiles(files.length === 1 ? files[0] : files);

  const captionArea = page.locator('textarea.wa-image-caption-input').first();
  await expect(captionArea).toBeVisible({ timeout: 10_000 });
  await captionArea.fill(caption);
  await page.getByRole('button', { name: /Send photo/i }).click();
  await expect(captionArea).not.toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(500);
}

async function openDesktopContextMenu(bubble: Locator): Promise<void> {
  await bubble.scrollIntoViewIfNeeded();
  await bubble.hover();
  await bubble.locator('button[aria-label="Message options"]').first().click({ force: true });
}

test.describe('Issue #356: 10-Message Highlighted Phone & Direct WhatsApp Share Suite', () => {
  test('07. Verifies 10 real Samwad message scenarios (patterns, exclusions, multi-phone, URL/code shield, trimming, multi-photo) on Desktop & Mobile', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Multi-viewport spec drives Desktop + Mobile sessions');
    test.setTimeout(240_000);

    const runId = `${Date.now()}`;
    const groupName = `QA WA 10-Cases ${runId}`;

    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const mobileSession = await openSamwadActor(qa, 'staffA', 'mobile');

    try {
      await desktopSession.context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
      await mobileSession.context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
      await installWhatsAppWindowSpy(desktopSession.page);
      await installWhatsAppWindowSpy(mobileSession.page);

      await desktopSession.studio.step('Setup: Create General Chat group with Desktop & Mobile actors');
      const threadId = await createGroupViaDesktopUI(
        desktopSession.page,
        groupName,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );
      await desktopSession.page.locator(`.channel-row-item[data-channel-id="${threadId}"]`).click();

      // =========================================================================
      // TC-01: Single photo + 10-digit spaced Indian mobile + packing slip false positives
      // =========================================================================
      await desktopSession.studio.step('TC-01: Single photo + spaced Indian mobile (98765 43210) & false-positive rejection');
      const tc01Msg = [
        `(PackProcess) PP.No : 6076 [TC01-${runId}]`,
        'Dt : 08-12-2026 | Volume: 500ml',
        'O.No: App/2251 | Batch: LOT-9876543210',
        'Customer Mobile: 98765 43210',
      ].join('\n');
      await uploadPhotoWithCaption(desktopSession.page, tc01Msg, [
        { name: 'dispatch-parcel.png', mimeType: 'image/png', buffer: SAMPLE_PNG_BUFFER },
      ]);

      const tc01Desktop = desktopSession.page.locator('.wa-message-bubble', { hasText: `TC01-${runId}` }).first();
      await expect(tc01Desktop).toContainText('98765 43210', { timeout: 15_000 });
      expect(await tc01Desktop.locator('[data-wa-phone]').allInnerTexts()).toEqual(['98765 43210']);
      for (const bad of ['App/2251', '2251', 'LOT-9876543210', '6076', '08-12-2026', '500ml']) {
        await expect(tc01Desktop.locator(`[data-wa-phone]:has-text("${bad}")`)).toHaveCount(0);
      }

      const tc01Phone = tc01Desktop.locator('[data-wa-phone="919876543210"]').first();
      // Keyboard Spacebar opens Portaled Phone Action Menu cleanly & Escape dismisses it
      await tc01Phone.focus();
      await desktopSession.page.keyboard.press('Space');
      await expect(desktopSession.page.locator('.wa-phone-action-menu')).toBeVisible({ timeout: 5_000 });
      await desktopSession.page.keyboard.press('Escape');
      await expect(desktopSession.page.locator('.wa-phone-action-menu')).toHaveCount(0);

      await desktopSession.studio.click(tc01Phone, 200);
      await desktopSession.page.getByRole('button', { name: /Copy phone number/i }).first().click();
      expect(await desktopSession.page.evaluate(() => navigator.clipboard.readText())).toContain('98765 43210');

      await tc01Phone.click();
      const prevCount1 = await getOpenedWaCount(desktopSession.page);
      await desktopSession.studio.click(
        desktopSession.page.getByRole('button', { name: /WhatsApp Web/i }).first(),
        250
      );
      await expect.poll(() => getOpenedWaCount(desktopSession.page)).toBeGreaterThan(prevCount1);
      const url01 = await getLatestOpenedWaUrl(desktopSession.page);
      expect(url01).toContain('https://web.whatsapp.com/send?phone=919876543210&text=');
      expect(decodeURIComponent(url01)).toContain(`TC01-${runId}`);
      await expect(tc01Desktop).toContainText(/Image copied to clipboard/i, { timeout: 5_000 });
      await expect(tc01Desktop).not.toContainText(/1st image copied/i);

      // =========================================================================
      // TC-02: +91 hyphenated mobile (+91 98112-34567) via 3-dots Share on WhatsApp
      // =========================================================================
      await desktopSession.studio.step('TC-02: +91 hyphenated mobile (+91 98112-34567) via 3-dots menu');
      await sendComposerMessage(
        desktopSession.page,
        `[TC02-${runId}] Dispatch to +91 98112-34567 (LR-4412)`,
        desktopSession.studio
      );
      const tc02Desktop = desktopSession.page.locator('.wa-message-bubble', { hasText: `TC02-${runId}` }).first();
      await expect(tc02Desktop.locator('[data-wa-phone="919811234567"]')).toHaveText('+91 98112-34567');
      await openDesktopContextMenu(tc02Desktop);
      const prevCount2 = await getOpenedWaCount(desktopSession.page);
      const tc02CtxWa = tc02Desktop.locator('button:has-text("WhatsApp Web")').first();
      await expect(tc02CtxWa).toContainText('+91 98112-34567');
      await desktopSession.studio.click(tc02CtxWa, 200);
      await expect.poll(() => getOpenedWaCount(desktopSession.page)).toBeGreaterThan(prevCount2);
      expect(await getLatestOpenedWaUrl(desktopSession.page)).toContain('https://web.whatsapp.com/send?phone=919811234567&text=');

      // =========================================================================
      // TC-03: Leading 0 Indian mobile (09876501234 -> 919876501234)
      // =========================================================================
      await desktopSession.studio.step('TC-03: Leading 0 Indian mobile (09876501234)');
      await sendComposerMessage(
        desktopSession.page,
        `[TC03-${runId}] Customer alt contact: 09876501234`,
        desktopSession.studio
      );
      const tc03Desktop = desktopSession.page.locator('.wa-message-bubble', { hasText: `TC03-${runId}` }).first();
      const tc03Phone = tc03Desktop.locator('[data-wa-phone="919876501234"]').first();
      await expect(tc03Phone).toHaveText('09876501234');
      await desktopSession.studio.click(tc03Phone, 200);
      const prevCount3 = await getOpenedWaCount(desktopSession.page);
      await desktopSession.page.getByRole('button', { name: /WhatsApp Web/i }).first().click();
      await expect.poll(() => getOpenedWaCount(desktopSession.page)).toBeGreaterThan(prevCount3);
      expect(await getLatestOpenedWaUrl(desktopSession.page)).toContain('https://web.whatsapp.com/send?phone=919876501234&text=');

      // =========================================================================
      // TC-04: 91 prefix without + (91 9988776655)
      // =========================================================================
      await desktopSession.studio.step('TC-04: 91 prefix without + (91 9988776655)');
      await sendComposerMessage(
        desktopSession.page,
        `[TC04-${runId}] Transport Desk: 91 9988776655`,
        desktopSession.studio
      );
      const tc04Desktop = desktopSession.page.locator('.wa-message-bubble', { hasText: `TC04-${runId}` }).first();
      await expect(tc04Desktop.locator('[data-wa-phone="919988776655"]')).toHaveText('91 9988776655');

      // =========================================================================
      // TC-05: International +1 number (+1 415 555 0199)
      // =========================================================================
      await desktopSession.studio.step('TC-05: International mobile (+1 415 555 0199)');
      await sendComposerMessage(
        desktopSession.page,
        `[TC05-${runId}] Export Buyer USA: +1 415 555 0199`,
        desktopSession.studio
      );
      const tc05Desktop = desktopSession.page.locator('.wa-message-bubble', { hasText: `TC05-${runId}` }).first();
      await expect(tc05Desktop.locator('[data-wa-phone="14155550199"]')).toHaveText('+1 415 555 0199');
      await openDesktopContextMenu(tc05Desktop);
      const prevCount5 = await getOpenedWaCount(desktopSession.page);
      await tc05Desktop.locator('button:has-text("WhatsApp Web")').first().click();
      await expect.poll(() => getOpenedWaCount(desktopSession.page)).toBeGreaterThan(prevCount5);
      expect(await getLatestOpenedWaUrl(desktopSession.page)).toContain('https://web.whatsapp.com/send?phone=14155550199&text=');

      // =========================================================================
      // TC-06: Multiple phone numbers + deduplication in 3-dots menu
      // =========================================================================
      await desktopSession.studio.step('TC-06: Multiple numbers & deduplication selector in 3-dots menu');
      await sendComposerMessage(
        desktopSession.page,
        `[TC06-${runId}] Primary: 98765 43210 | Same: 9876543210 | Secondary: +91 98220 11223`,
        desktopSession.studio
      );
      const tc06Desktop = desktopSession.page.locator('.wa-message-bubble', { hasText: `TC06-${runId}` }).first();
      expect(await tc06Desktop.locator('[data-wa-phone="919876543210"]').count()).toBe(2);
      await expect(tc06Desktop.locator('[data-wa-phone="919822011223"]')).toHaveCount(1);
      await openDesktopContextMenu(tc06Desktop);
      const secondaryPill = tc06Desktop.locator('button:has-text("+91 98220 11223")').first();
      await expect(secondaryPill).toBeVisible({ timeout: 5_000 });
      const prevCount6 = await getOpenedWaCount(desktopSession.page);
      await desktopSession.studio.click(secondaryPill, 200);
      await expect.poll(() => getOpenedWaCount(desktopSession.page)).toBeGreaterThan(prevCount6);
      expect(await getLatestOpenedWaUrl(desktopSession.page)).toContain('https://wa.me/919822011223?text=');

      // =========================================================================
      // TC-07: Zero real phones (false-positive stress test) -> generic wa.me/?text=
      // =========================================================================
      await desktopSession.studio.step('TC-07: False-positive stress test (zero phones highlighted, generic WA launch)');
      await sendComposerMessage(
        desktopSession.page,
        `[TC07-${runId}] PP.No: 6076 | VocID: 762295 | Dt: 08-12-2026 | Time: 02:45 | 500ml | 15000Pcs | O.No: App/2251 9566045 | LOT-9876543210 | ID9876543210 | Amt: 9876543210.50`,
        desktopSession.studio
      );
      const tc07Desktop = desktopSession.page.locator('.wa-message-bubble', { hasText: `TC07-${runId}` }).first();
      await expect(tc07Desktop).toContainText('LOT-9876543210', { timeout: 10_000 });
      await expect(tc07Desktop.locator('[data-wa-phone]')).toHaveCount(0);
      await openDesktopContextMenu(tc07Desktop);
      const tc07GenericWa = tc07Desktop.locator('button:has-text("WhatsApp Web")').first();
      await expect(tc07GenericWa).toHaveText('WhatsApp Web');
      const prevCount7 = await getOpenedWaCount(desktopSession.page);
      await tc07GenericWa.click();
      await expect.poll(() => getOpenedWaCount(desktopSession.page)).toBeGreaterThan(prevCount7);
      expect(await getLatestOpenedWaUrl(desktopSession.page)).toMatch(/^https:\/\/web\.whatsapp\.com\/send\?text=/);

      // =========================================================================
      // TC-08: URL + inline code shield
      // =========================================================================
      await desktopSession.studio.step('TC-08: URL & inline code shielded from phone injection');
      await sendComposerMessage(
        desktopSession.page,
        `[TC08-${runId}] Track https://example.com/9876543210 or \`9876543210\` & call 98765 11111`,
        desktopSession.studio
      );
      const tc08Desktop = desktopSession.page.locator('.wa-message-bubble', { hasText: `TC08-${runId}` }).first();
      await expect(tc08Desktop.locator('a[href="https://example.com/9876543210"]')).toBeVisible({ timeout: 10_000 });
      await expect(tc08Desktop.locator('a [data-wa-phone]')).toHaveCount(0);
      await expect(tc08Desktop.locator('code [data-wa-phone]')).toHaveCount(0);
      expect(await tc08Desktop.locator('[data-wa-phone]').allInnerTexts()).toEqual(['98765 11111']);

      // =========================================================================
      // TC-09: Long message (>2200 chars) + photo -> URL trimmed + clipboard image preserved
      // =========================================================================
      await desktopSession.studio.step('TC-09: Long message URL trimming + non-clobbering image clipboard');
      const longMsg = `[TC09-${runId}] Mobile: 98333 44556\n` + 'PackingBatchItem '.repeat(150);
      await uploadPhotoWithCaption(desktopSession.page, longMsg, [
        { name: 'long-order.png', mimeType: 'image/png', buffer: SAMPLE_PNG_BUFFER },
      ]);
      const tc09Desktop = desktopSession.page.locator('.wa-message-bubble', { hasText: `TC09-${runId}` }).first();
      await tc09Desktop.scrollIntoViewIfNeeded();
      await desktopSession.page.evaluate(() => navigator.clipboard.writeText('SENTINEL_DO_NOT_OVERWRITE'));
      const prevCount9 = await getOpenedWaCount(desktopSession.page);
      await desktopSession.studio.click(tc09Desktop.locator('[data-wa-phone="919833344556"]').first(), 150);
      await desktopSession.page.getByRole('button', { name: /WhatsApp Web/i }).first().click();
      await expect.poll(() => getOpenedWaCount(desktopSession.page)).toBeGreaterThan(prevCount9);
      const url09 = await getLatestOpenedWaUrl(desktopSession.page);
      expect(url09).toContain('https://web.whatsapp.com/send?phone=919833344556&text=');
      expect(url09.length).toBeLessThan(2100);
      await expect(tc09Desktop).toContainText(/trimmed/i, { timeout: 5_000 });
      await expect(tc09Desktop).toContainText(/Image copied/i, { timeout: 5_000 });

      // =========================================================================
      // TC-10: Multi-photo (>1 images) notice + Mobile viewport (390x844) full test
      // =========================================================================
      await desktopSession.studio.step('TC-10: Multi-photo (2 photos) notice & Mobile viewport full interactive flow');
      await uploadPhotoWithCaption(
        desktopSession.page,
        `[TC10-${runId}] Multi parcel dispatch: 98444 55667`,
        [
          { name: 'parcel-1.png', mimeType: 'image/png', buffer: SAMPLE_PNG_BUFFER },
          { name: 'parcel-2.png', mimeType: 'image/png', buffer: SECOND_PNG_BUFFER },
        ]
      );
      const tc10Desktop = desktopSession.page.locator('.wa-message-bubble', { hasText: `TC10-${runId}` }).first();
      await tc10Desktop.scrollIntoViewIfNeeded();
      await tc10Desktop.locator('[data-wa-phone="919844455667"]').first().click();
      const prevCount10 = await getOpenedWaCount(desktopSession.page);
      await desktopSession.page.getByRole('button', { name: /WhatsApp Web/i }).first().click();
      await expect.poll(() => getOpenedWaCount(desktopSession.page)).toBeGreaterThan(prevCount10);
      await expect(tc10Desktop).toContainText(/1st image copied/i, { timeout: 5_000 });

      // Switch to Mobile session (390x844) & verify highlights, bottom sheet action menu, & 3-dots menu
      const mobileDismiss = mobileSession.page
        .locator('div[role="dialog"] button[aria-label="Dismiss banner"], div[role="dialog"] button:has-text("Later")')
        .first();
      if (await mobileDismiss.isVisible({ timeout: 800 }).catch(() => false)) {
        await mobileDismiss.click();
      }
      const mobileRow = mobileSession.page.locator(`.chat-item-row[data-channel-id="${threadId}"]`).first();
      await expect(mobileRow).toBeVisible({ timeout: 15_000 });
      await mobileSession.studio.click(mobileRow, 200);

      await mobileSession.studio.step('Mobile: Verify TC-01 photo + highlight + rejections & TC-02 bottom sheet + 3-dots');
      const tc01Mobile = mobileSession.page.locator('.wa-message-bubble', { hasText: `TC01-${runId}` }).first();
      await tc01Mobile.scrollIntoViewIfNeeded();
      await expect(tc01Mobile).toContainText('98765 43210', { timeout: 15_000 });
      expect(await tc01Mobile.locator('[data-wa-phone]').allInnerTexts()).toEqual(['98765 43210']);

      const tc07Mobile = mobileSession.page.locator('.wa-message-bubble', { hasText: `TC07-${runId}` }).first();
      await tc07Mobile.scrollIntoViewIfNeeded();
      await expect(tc07Mobile.locator('[data-wa-phone]')).toHaveCount(0);

      const tc02Mobile = mobileSession.page.locator('.wa-message-bubble', { hasText: `TC02-${runId}` }).first();
      await tc02Mobile.scrollIntoViewIfNeeded();
      await expect(tc02Mobile).toContainText('+91 98112-34567', { timeout: 15_000 });
      const phoneSpanMobile = tc02Mobile.locator('[data-wa-phone="919811234567"]').first();
      await mobileSession.studio.click(phoneSpanMobile, 250);
      await expect(mobileSession.page.getByRole('button', { name: /Share on WhatsApp/i }).first()).toBeVisible({
        timeout: 5_000,
      });
      await expect(tc02Mobile.locator('.wa-message-context-menu')).toHaveCount(0);

      const prevMob1 = await getOpenedWaCount(mobileSession.page);
      await expect(mobileSession.page.getByRole('button', { name: /WhatsApp Business/i }).first()).toBeVisible({
        timeout: 5_000,
      });
      await expect(mobileSession.page.getByRole('button', { name: /WhatsApp Messenger/i }).first()).toBeVisible({
        timeout: 5_000,
      });
      await mobileSession.studio.click(
        mobileSession.page.getByRole('button', { name: /WhatsApp Business/i }).first(),
        250
      );
      await expect.poll(() => getOpenedWaCount(mobileSession.page)).toBeGreaterThan(prevMob1);
      expect(await getLatestOpenedWaUrl(mobileSession.page)).toContain('919811234567');
      const savedPref = await mobileSession.page.evaluate(() => localStorage.getItem('wa_preferred_app'));
      expect(savedPref).toBe('business');

      // Mobile 3-dots context menu -> Share... -> Bottom Drawer check on TC-02
      await tc02Mobile.locator('button[aria-label="Message options"]').first().click();
      await tc02Mobile.locator('button:has-text("Share...")').first().click();
      const shareDrawer = mobileSession.page.locator('[data-testid="message-share-drawer"]');
      await expect(shareDrawer).toBeVisible({ timeout: 5_000 });
      await expect(shareDrawer.locator('button:has-text("+91 98112-34567")').first()).toBeVisible({
        timeout: 5_000,
      });
      await expect(shareDrawer.locator('button:has-text("WhatsApp Business")').first()).toBeVisible({
        timeout: 5_000,
      });
      await expect(shareDrawer.locator('button:has-text("WhatsApp Messenger")').first()).toBeVisible({
        timeout: 5_000,
      });
      await expect(shareDrawer.locator('button:has-text("Other Apps (System Share)")').first()).toBeVisible({
        timeout: 5_000,
      });
      await shareDrawer.locator('button[aria-label="Close share drawer"]').click();
      await expect(shareDrawer).toBeHidden({ timeout: 5_000 });

      await desktopSession.traps.assertHealthy(desktopSession.page);
      await mobileSession.traps.assertHealthy(mobileSession.page);
    } finally {
      await desktopSession.page.waitForTimeout(250).catch(() => undefined);
      await mobileSession.close().catch(() => undefined);
      await desktopSession.close().catch(() => undefined);
    }
  });
});
