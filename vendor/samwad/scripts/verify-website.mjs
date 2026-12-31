import { chromium } from '@playwright/test';

async function verify() {
  const browser = await chromium.launch({ headless: true });

  // 1. Desktop Screenshot
  const desktopPage = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await desktopPage.goto('http://localhost:4173', { waitUntil: 'networkidle' });
  await desktopPage.waitForTimeout(1500);

  const desktopScreenshot = '/Users/apple/.gemini/antigravity/brain/8c9d14a1-4e72-4954-b9c8-1a6527803dbd/redesign-desktop-preview.png';
  await desktopPage.screenshot({ path: desktopScreenshot, fullPage: false });
  console.log('✅ Desktop preview screenshot saved:', desktopScreenshot);

  // 2. Mobile Screenshot
  const mobilePage = await browser.newPage({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  await mobilePage.goto('http://localhost:4173', { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(1500);

  const mobileScreenshot = '/Users/apple/.gemini/antigravity/brain/8c9d14a1-4e72-4954-b9c8-1a6527803dbd/redesign-mobile-preview.png';
  await mobilePage.screenshot({ path: mobileScreenshot, fullPage: false });
  console.log('✅ Mobile preview screenshot saved:', mobileScreenshot);

  await browser.close();
}

verify().catch((err) => {
  console.error('Preview error:', err);
  process.exit(1);
});

