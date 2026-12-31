import { qaTest as test, expect } from '@geeksman/core-ui/e2e';
import { openSamwadActor } from './fixtures/samwad.fixture';

async function openAgentStock(
  page: import('@playwright/test').Page,
  studio: import('@geeksman/core-ui/e2e').StudioController
) {
  const agentRow = page.getByText('Agent Stock', { exact: false }).first();
  await agentRow.waitFor({ state: 'visible', timeout: 15_000 });
  await studio.click(agentRow, 200);

  const searchInput = page.locator('input[placeholder*="Search catalogue items" i]').first();
  await searchInput.waitFor({ state: 'visible', timeout: 15_000 });
  return searchInput;
}

test.describe('Agent Stock: Fast Product Search, Message Search & Network Error State', () => {
  test('Desktop: product search avoids redundant stock summary calls, message search finds/navigates remarks, and offline shows Network Error', async ({
    qa,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Desktop Agent Stock flow');
    const session = await openSamwadActor(qa, 'admin', 'desktop');

    try {
      await session.studio.step('Open Agent Stock workspace');
      const productSearchInput = await openAgentStock(session.page, session.studio);

      // Wait for initial product load to settle
      await session.page.waitForTimeout(500);

      await session.studio.step('1. Verify product search only queries catalogue variants without re-fetching stock summary/list');
      let stockSummaryCallsOnSearch = 0;
      let stockListCallsOnSearch = 0;
      let catalogueVariantCallsOnSearch = 0;

      const onRequest = (req: import('@playwright/test').Request) => {
        const url = req.url();
        if (url.includes('/inventory/stock-ledgers/summary')) stockSummaryCallsOnSearch++;
        if (url.includes('/inventory/stocks') && !url.includes('breakdown')) stockListCallsOnSearch++;
        if (url.includes('/catalogue/variants')) catalogueVariantCallsOnSearch++;
      };
      session.page.on('request', onRequest);

      const searchTerm = `Probe${String(Date.now()).slice(-4)}`;
      await session.studio.fill(productSearchInput, searchTerm, 150);
      await session.page.waitForTimeout(450);

      session.page.off('request', onRequest);
      expect(catalogueVariantCallsOnSearch).toBeGreaterThanOrEqual(1);
      expect(stockSummaryCallsOnSearch).toBe(0);
      expect(stockListCallsOnSearch).toBe(0);

      // Clear search
      await session.studio.fill(productSearchInput, '', 100);
      await session.page.waitForTimeout(300);

      await session.studio.step('2. Verify normal message search in Agent Stock Common Feed');
      const uniqueTag = String(Date.now()).slice(-6);
      const msg1 = `StockRemarkAlpha${uniqueTag} rack A1 checked`;
      const msg2 = `StockRemarkBeta${uniqueTag} rack B2 sealed`;
      const msg3 = `StockRemarkAlpha${uniqueTag} rack A1 verified`;

      const chatInput = session.page.locator('input.stock-chat-input').first();
      await expect(chatInput).toBeVisible({ timeout: 10_000 });

      for (const text of [msg1, msg2, msg3]) {
        await session.studio.fill(chatInput, text, 100);
        await chatInput.press('Enter');
        await expect(session.page.getByText(text).first()).toBeVisible({ timeout: 10_000 });
      }

      const msgSearchBtn = session.page.getByTestId('agent-stock-chat-search-btn').first();
      await expect(msgSearchBtn).toBeVisible({ timeout: 5_000 });
      await session.studio.click(msgSearchBtn, 200);

      const msgSearchInput = session.page.getByTestId('agent-stock-chat-search-input');
      await expect(msgSearchInput).toBeVisible({ timeout: 5_000 });
      await session.studio.fill(msgSearchInput, `StockRemarkAlpha${uniqueTag}`, 150);

      const matchCount = session.page.getByTestId('agent-stock-chat-search-count');
      await expect(matchCount).toHaveText('1 of 2', { timeout: 5_000 });

      const nextBtn = session.page.getByTestId('agent-stock-chat-search-next');
      await session.studio.click(nextBtn, 150);
      await expect(matchCount).toHaveText('2 of 2', { timeout: 5_000 });

      const closeBtn = session.page.getByTestId('agent-stock-chat-search-close');
      await session.studio.click(closeBtn, 150);
      await expect(msgSearchInput).toBeHidden({ timeout: 5_000 });

      await session.studio.step('3. Verify offline/network error shows Network Error or Waiting for network instead of 0 records');
      await session.page.context().setOffline(true);
      await session.studio.fill(productSearchInput, `OfflineQuery${uniqueTag}`, 150);
      await session.page.waitForTimeout(450);

      const networkBanner = session.page.getByTestId('stock-network-error');
      await expect(networkBanner).toBeVisible({ timeout: 10_000 });
      await expect(networkBanner).toContainText(/network|waiting|offline/i);
      await expect(session.page.getByText(/No catalogue products found matching/i)).toHaveCount(0);

      await session.page.context().setOffline(false);
    } finally {
      await session.page.context().setOffline(false).catch(() => {});
      await session.context.close();
    }
  });

  test('Mobile: message search works inside Agent Stock Common Feed', async ({ qa }, testInfo) => {
    test.skip(!testInfo.project.name.includes('mobile'), 'Mobile Agent Stock flow');
    const session = await openSamwadActor(qa, 'admin', 'mobile');

    try {
      await session.studio.step('Open Agent Stock and Common Activity Chat on Mobile');
      await openAgentStock(session.page, session.studio);

      const pinnedRow = session.page.locator('.stock-pinned-row').first();
      await expect(pinnedRow).toBeVisible({ timeout: 10_000 });
      await session.studio.click(pinnedRow, 200);

      const msgSearchBtn = session.page.getByTestId('agent-stock-chat-search-btn').first();
      await expect(msgSearchBtn).toBeVisible({ timeout: 10_000 });
      await session.studio.click(msgSearchBtn, 200);

      const msgSearchInput = session.page.getByTestId('agent-stock-chat-search-input');
      await expect(msgSearchInput).toBeVisible({ timeout: 5_000 });
      await session.studio.fill(msgSearchInput, 'StockRemarkNonExistentXYZ', 150);

      const matchCount = session.page.getByTestId('agent-stock-chat-search-count');
      await expect(matchCount).toHaveText('No results', { timeout: 5_000 });

      const closeBtn = session.page.getByTestId('agent-stock-chat-search-close');
      await session.studio.click(closeBtn, 150);
      await expect(msgSearchInput).toBeHidden({ timeout: 5_000 });
    } finally {
      await session.context.close();
    }
  });
});
