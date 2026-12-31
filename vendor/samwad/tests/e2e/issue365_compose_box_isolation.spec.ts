import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import {
  createGroupViaDesktopUI,
  openSamwadActor,
} from './fixtures/samwad.fixture';

test.describe('Issue #365: Samwad Per-Chat Compose Box Isolation & Draft Persistence (Desktop & Mobile)', () => {
  test('1. Desktop & Mobile: Multiple chats do not share the same compose box and preserve independent per-chat drafts', async ({
    qa,
  }, testInfo) => {
    test.skip(
      testInfo.project.name.includes('mobile'),
      'Multi-viewport spec explicitly opens Desktop + Mobile'
    );

    const runId = `${Date.now()}`.slice(-5);
    const groupAlphaName = `QA Compose Alpha ${runId}`;
    const groupBetaName = `QA Compose Beta ${runId}`;
    const desktopDraftAlpha = `Desktop Alpha draft ${runId}`;
    const desktopDraftBeta = `Desktop Beta draft ${runId}`;
    const mobileDraftAlpha = `Mobile Alpha draft ${runId}`;
    const mobileDraftBeta = `Mobile Beta draft ${runId}`;

    const desktopSession = await openSamwadActor(qa, 'admin', 'desktop');
    const mobileSession = await openSamwadActor(qa, 'staffA', 'mobile');

    try {
      await desktopSession.studio.step('Create two distinct groups via Desktop UI');
      const alphaId = await createGroupViaDesktopUI(
        desktopSession.page,
        groupAlphaName,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );
      const betaId = await createGroupViaDesktopUI(
        desktopSession.page,
        groupBetaName,
        [mobileSession.actor.displayName],
        desktopSession.studio
      );

      await desktopSession.studio.step('Desktop: Type draft in Group Alpha and verify Group Beta compose box is empty');
      await desktopSession.studio.click(desktopSession.page.locator(`.channel-row-item[data-channel-id="${alphaId}"]`), 500);
      const desktopComposer = desktopSession.page.locator('[contenteditable="true"][role="textbox"]').first();
      await expect(desktopComposer).toBeVisible({ timeout: 15_000 });
      await desktopSession.studio.click(desktopComposer, 300);
      await desktopSession.studio.fill(desktopComposer, desktopDraftAlpha, 800);
      await expect(desktopComposer).toHaveText(desktopDraftAlpha);

      await desktopSession.studio.click(desktopSession.page.locator(`.channel-row-item[data-channel-id="${betaId}"]`), 800);
      await expect(desktopComposer).toBeVisible({ timeout: 15_000 });
      await expect(desktopComposer).toHaveText('', { timeout: 5_000 });

      await desktopSession.studio.step('Desktop: Type independent draft in Group Beta and verify per-chat switching');
      await desktopSession.studio.click(desktopComposer, 300);
      await desktopSession.studio.fill(desktopComposer, desktopDraftBeta, 800);
      await expect(desktopComposer).toHaveText(desktopDraftBeta);

      await desktopSession.studio.click(desktopSession.page.locator(`.channel-row-item[data-channel-id="${alphaId}"]`), 800);
      await expect(desktopComposer).toHaveText(desktopDraftAlpha, { timeout: 5_000 });

      await desktopSession.studio.click(desktopSession.page.locator(`.channel-row-item[data-channel-id="${betaId}"]`), 800);
      await expect(desktopComposer).toHaveText(desktopDraftBeta, { timeout: 5_000 });

      await desktopSession.studio.step('Desktop: Reload page and verify per-chat drafts persist from IndexedDB');
      await desktopSession.page.reload({ waitUntil: 'domcontentloaded' });
      await desktopSession.page
        .locator(`.channel-row-item[data-channel-id="${alphaId}"]`)
        .waitFor({ state: 'visible', timeout: 15_000 });
      await desktopSession.studio.click(desktopSession.page.locator(`.channel-row-item[data-channel-id="${alphaId}"]`), 800);
      await expect(desktopComposer).toHaveText(desktopDraftAlpha, { timeout: 5_000 });

      await desktopSession.studio.click(desktopSession.page.locator(`.channel-row-item[data-channel-id="${betaId}"]`), 800);
      await expect(desktopComposer).toHaveText(desktopDraftBeta, { timeout: 5_000 });

      await desktopSession.studio.step('Desktop: Send Group Beta draft and verify only Group Beta draft clears');
      const desktopSendBtn = desktopSession.page.locator('button[aria-label="Send"]').first();
      await expect(desktopSendBtn).toBeVisible({ timeout: 5_000 });
      await desktopSession.studio.click(desktopSendBtn, 600);
      await expect(desktopComposer).toHaveText('', { timeout: 5_000 });
      await expect(
        desktopSession.page.locator('.wa-message-bubble', { hasText: desktopDraftBeta }).first()
      ).toContainText(desktopDraftBeta, { timeout: 15_000 });

      await desktopSession.studio.click(desktopSession.page.locator(`.channel-row-item[data-channel-id="${alphaId}"]`), 700);
      await expect(desktopComposer).toHaveText(desktopDraftAlpha, { timeout: 5_000 });
      await desktopSession.studio.click(desktopSession.page.locator(`.channel-row-item[data-channel-id="${betaId}"]`), 700);
      await expect(desktopComposer).toHaveText('', { timeout: 5_000 });

      await mobileSession.studio.step('Mobile: Type draft in Group Alpha, go Back, open Group Beta and verify isolation');
      const dismissMobileBanner = async () => {
        const dismissBtn = mobileSession.page.locator('button[aria-label="Dismiss banner"], div[role="dialog"] button:has-text("Later")').first();
        if (await dismissBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
          await dismissBtn.click();
        }
      };
      await dismissMobileBanner();
      const mobileAlphaRow = mobileSession.page
        .locator(`.chat-item-row[data-channel-id="${alphaId}"], .channel-row-item[data-channel-id="${alphaId}"]`)
        .first();
      const mobileBetaRow = mobileSession.page
        .locator(`.chat-item-row[data-channel-id="${betaId}"], .channel-row-item[data-channel-id="${betaId}"]`)
        .first();
      await expect(mobileAlphaRow).toBeVisible({ timeout: 20_000 });
      await mobileSession.studio.click(mobileAlphaRow, 500);

      await dismissMobileBanner();
      const mobileComposer = mobileSession.page.locator('[contenteditable="true"][role="textbox"]').first();
      await expect(mobileComposer).toBeVisible({ timeout: 15_000 });
      await mobileSession.studio.click(mobileComposer, 300);
      await mobileSession.studio.fill(mobileComposer, mobileDraftAlpha, 800);
      await expect(mobileComposer).toHaveText(mobileDraftAlpha);

      const backBtn = mobileSession.page.locator('button[aria-label="Back"]').first();
      await mobileSession.studio.click(backBtn, 500);
      await expect(mobileBetaRow).toBeVisible({ timeout: 15_000 });
      await mobileSession.studio.click(mobileBetaRow, 800);

      await expect(mobileComposer).toBeVisible({ timeout: 15_000 });
      await expect(mobileComposer).toHaveText('', { timeout: 5_000 });

      await mobileSession.studio.step('Mobile: Type draft in Group Beta and verify both groups preserve their own drafts');
      await mobileSession.studio.click(mobileComposer, 300);
      await mobileSession.studio.fill(mobileComposer, mobileDraftBeta, 800);
      await expect(mobileComposer).toHaveText(mobileDraftBeta);

      await mobileSession.studio.click(backBtn, 500);
      await expect(mobileAlphaRow).toBeVisible({ timeout: 15_000 });
      await mobileSession.studio.click(mobileAlphaRow, 800);
      await expect(mobileComposer).toHaveText(mobileDraftAlpha, { timeout: 5_000 });

      await mobileSession.studio.click(backBtn, 500);
      await expect(mobileBetaRow).toBeVisible({ timeout: 15_000 });
      await mobileSession.studio.click(mobileBetaRow, 800);
      await expect(mobileComposer).toHaveText(mobileDraftBeta, { timeout: 5_000 });

      await mobileSession.studio.step('Mobile: Send Group Beta draft and verify only Group Beta draft clears');
      const mobileSendBtn = mobileSession.page.locator('button[aria-label="Send"]').first();
      await expect(mobileSendBtn).toBeVisible({ timeout: 5_000 });
      await mobileSession.studio.click(mobileSendBtn, 600);
      await expect(mobileComposer).toHaveText('', { timeout: 5_000 });
      await expect(
        mobileSession.page.locator('.wa-message-bubble', { hasText: mobileDraftBeta }).first()
      ).toContainText(mobileDraftBeta, { timeout: 15_000 });

      await mobileSession.studio.click(backBtn, 500);
      await expect(mobileAlphaRow).toBeVisible({ timeout: 15_000 });
      await mobileSession.studio.click(mobileAlphaRow, 700);
      await expect(mobileComposer).toHaveText(mobileDraftAlpha, { timeout: 5_000 });

      await mobileSession.studio.click(backBtn, 500);
      await expect(mobileBetaRow).toBeVisible({ timeout: 15_000 });
      await mobileSession.studio.click(mobileBetaRow, 700);
      await expect(mobileComposer).toHaveText('', { timeout: 5_000 });
    } finally {
      await desktopSession.close();
      await mobileSession.close();
    }
  });
});
