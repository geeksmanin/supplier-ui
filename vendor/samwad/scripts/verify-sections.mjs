import { chromium } from '@playwright/test';

async function verifySections() {
  const browser = await chromium.launch({ headless: true });

  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await page.goto('http://localhost:4173', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Scroll to Dual Device Stage
  await page.locator('#live-stage').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  const stageScreenshot = '/Users/apple/.gemini/antigravity/brain/8c9d14a1-4e72-4954-b9c8-1a6527803dbd/redesign-dual-device-stage.png';
  await page.screenshot({ path: stageScreenshot, fullPage: false });
  console.log('✅ Dual device stage screenshot saved:', stageScreenshot);

  // Scroll to Case Studies
  await page.locator('#case-studies').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  const caseStudiesScreenshot = '/Users/apple/.gemini/antigravity/brain/8c9d14a1-4e72-4954-b9c8-1a6527803dbd/redesign-case-studies.png';
  await page.screenshot({ path: caseStudiesScreenshot, fullPage: false });
  console.log('✅ Case studies screenshot saved:', caseStudiesScreenshot);

  await browser.close();
}

verifySections().catch((err) => {
  console.error('Section preview error:', err);
  process.exit(1);
});

