import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { openSamwadActor, sendComposerMessage } from './fixtures/samwad.fixture';

async function openGeneralDirectChatViaStaffDirectory(
  page: import('@playwright/test').Page,
  studio: import('@geeksman/core-ui/e2e').StudioController,
  targetName: string
): Promise<string> {
  const dirBtn = page.locator('button[title="Staff Directory"]').first();
  await dirBtn.waitFor({ state: 'visible', timeout: 15_000 });
  await studio.click(dirBtn, 200);

  const dirSearch = page.locator('input[placeholder*="Search by name" i]').first();
  await dirSearch.waitFor({ state: 'visible', timeout: 10_000 });
  await studio.fill(dirSearch, targetName, 150);

  const threadRespPromise = page.waitForResponse(
    (res) => res.url().includes('/samwad/threads') && res.request().method() === 'POST',
    { timeout: 15_000 }
  );

  const messageBtn = page.locator('button:has-text("Message")').first();
  await messageBtn.waitFor({ state: 'visible', timeout: 15_000 });
  await studio.click(messageBtn, 250);

  const threadResp = await threadRespPromise;
  const threadJson = await threadResp.json();
  const threadId = String(threadJson?.data?.id || threadJson?.id || '');
  expect(threadId.length).toBeGreaterThan(0);

  const composer = page.locator('[contenteditable="true"][role="textbox"]').first();
  if (!(await composer.isVisible({ timeout: 3_000 }).catch(() => false))) {
    const origin = new URL(page.url()).origin;
    await page.goto(`${origin}/#/chat/${threadId}`);
  }
  await composer.waitFor({ state: 'visible', timeout: 15_000 });
  return threadId;
}

test.describe('Samwad Issue #376: In-Chat Search in General Chats (Desktop + Mobile)', () => {
  test('Desktop: search button opens search bar, matches messages via SQLite/memory, navigates results, and closes', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop chat search flow');
    const session = await openSamwadActor(qa, 'admin', 'desktop');
    const staffSession = await openSamwadActor(qa, 'staffA', 'desktop');

    try {
      const uniqueTag = String(Date.now()).slice(-6);
      const msg1 = `Alpha${uniqueTag} invoice batch 101 ready`;
      const msg2 = `Beta${uniqueTag} shipment 202 dispatched`;
      const msg3 = `Alpha${uniqueTag} payment 303 confirmed`;

      await session.studio.step('Open General Direct Chat via Staff Directory');
      await openGeneralDirectChatViaStaffDirectory(
        session.page,
        session.studio,
        staffSession.actor.displayName
      );

      await session.studio.step('Send test messages into the General Chat');
      await sendComposerMessage(session.page, msg1, session.studio);
      await sendComposerMessage(session.page, msg2, session.studio);
      await sendComposerMessage(session.page, msg3, session.studio);

      await expect(session.page.getByText(msg3).first()).toBeVisible({ timeout: 15_000 });

      await session.studio.step('Click Search in chat button in desktop header');
      const searchBtn = session.page.getByTestId('chat-search-btn').first();
      await expect(searchBtn).toBeVisible({ timeout: 5_000 });
      await session.studio.click(searchBtn, 200);

      const searchInput = session.page.getByTestId('chat-search-input');
      await expect(searchInput).toBeVisible({ timeout: 5_000 });

      await session.studio.step('Type search query and verify match count and navigation');
      await session.studio.fill(searchInput, `Alpha${uniqueTag}`, 150);

      const matchCount = session.page.getByTestId('chat-search-count');
      await expect(matchCount).toHaveText('1 of 2', { timeout: 5_000 });

      const nextBtn = session.page.getByTestId('chat-search-next');
      await session.studio.click(nextBtn, 200);
      await expect(matchCount).toHaveText('2 of 2', { timeout: 5_000 });

      const prevBtn = session.page.getByTestId('chat-search-prev');
      await session.studio.click(prevBtn, 200);
      await expect(matchCount).toHaveText('1 of 2', { timeout: 5_000 });

      await session.studio.step('Verify empty search state for unmatched query');
      await session.studio.fill(searchInput, 'UnmatchedTokenXYZ999', 150);
      await expect(matchCount).toHaveText('No results', { timeout: 5_000 });

      await session.studio.step('Close search bar and verify it disappears');
      const closeBtn = session.page.getByTestId('chat-search-close');
      await session.studio.click(closeBtn, 150);
      await expect(searchInput).toHaveCount(0, { timeout: 5_000 });
    } finally {
      await session.context.close().catch(() => {});
      await staffSession.context.close().catch(() => {});
    }
  });

  test('Mobile: search button opens search bar, matches messages, navigates results, and closes', async ({
    qa,
  }, testInfo) => {
    test.skip(!testInfo.project.name.includes('mobile'), 'Mobile chat search flow');
    const desktopSeed = await openSamwadActor(qa, 'admin', 'desktop');
    const staffActor = await qa.actor('staffA');
    const uniqueTag = String(Date.now()).slice(-6);
    const msg1 = `Gamma${uniqueTag} stock 401 received`;
    const msg2 = `Delta${uniqueTag} order 502 packed`;
    const msg3 = `Gamma${uniqueTag} return 603 processed`;
    let threadId = '';

    try {
      await desktopSeed.studio.step('Create General Direct Chat thread');
      threadId = await openGeneralDirectChatViaStaffDirectory(
        desktopSeed.page,
        desktopSeed.studio,
        staffActor.displayName
      );
    } finally {
      await desktopSeed.context.close().catch(() => {});
    }

    const mobileSession = await openSamwadActor(qa, 'admin', 'mobile');
    try {
      await mobileSession.studio.step('Open the General Chat thread on mobile and send messages');
      const origin = new URL(mobileSession.page.url()).origin;
      await mobileSession.page.goto(`${origin}/#/chat/${threadId}`);

      await sendComposerMessage(mobileSession.page, msg1, mobileSession.studio);
      await sendComposerMessage(mobileSession.page, msg2, mobileSession.studio);
      await sendComposerMessage(mobileSession.page, msg3, mobileSession.studio);
      await expect(mobileSession.page.getByText(msg3).first()).toBeVisible({ timeout: 15_000 });

      await mobileSession.studio.step('Tap Search in chat button in mobile header');
      const searchBtn = mobileSession.page.getByTestId('chat-search-btn').first();
      await expect(searchBtn).toBeVisible({ timeout: 5_000 });
      await mobileSession.studio.click(searchBtn, 200);

      const searchInput = mobileSession.page.getByTestId('chat-search-input');
      await expect(searchInput).toBeVisible({ timeout: 5_000 });

      await mobileSession.studio.step('Type search query and navigate matches on mobile');
      await mobileSession.studio.fill(searchInput, `Gamma${uniqueTag}`, 150);

      const matchCount = mobileSession.page.getByTestId('chat-search-count');
      await expect(matchCount).toHaveText('1 of 2', { timeout: 5_000 });

      const nextBtn = mobileSession.page.getByTestId('chat-search-next');
      await mobileSession.studio.click(nextBtn, 200);
      await expect(matchCount).toHaveText('2 of 2', { timeout: 5_000 });

      const closeBtn = mobileSession.page.getByTestId('chat-search-close');
      await mobileSession.studio.click(closeBtn, 150);
      await expect(searchInput).toHaveCount(0, { timeout: 5_000 });
    } finally {
      await mobileSession.context.close().catch(() => {});
    }
  });
});
