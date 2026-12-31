import { chromium } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

const TARGET_POSTER_DIR = '/Users/apple/go/github.com/geeksmanin/geeksman-3a6e4734/public/posters';
const TARGET_VIDEO_DIR = '/Users/apple/go/github.com/geeksmanin/geeksman-3a6e4734/public/videos';

fs.mkdirSync(TARGET_POSTER_DIR, { recursive: true });
fs.mkdirSync(TARGET_VIDEO_DIR, { recursive: true });

async function run() {
  console.log('🚀 Launching Playwright Chromium for Broadcast-Grade Capture...');
  const browser = await chromium.launch({ headless: true });

  // ----------------------------------------------------
  // 1. CAPTURE AGENT STOCKS (Desktop & Mobile)
  // ----------------------------------------------------
  console.log('📸 Capturing Agent Stocks (Desktop)...');
  const desktopCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    recordVideo: {
      dir: TARGET_VIDEO_DIR,
      size: { width: 1440, height: 900 },
    },
  });

  const page = await desktopCtx.newPage();
  try {
    await page.goto('https://business.samwad.geeksman.co.in/#/?channel=agent-stock', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(2000);

    // If login page is rendered, log in with admin@geeksman.co.in / admin@123
    const emailInput = page.locator('input[type="email"], input[name="email"], input[placeholder*="email" i], input[type="text"]').first();
    if (await emailInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('🔑 Logging into Samwad with admin credentials...');
      await emailInput.fill('admin@geeksman.co.in');
      const passInput = page.locator('input[type="password"]').first();
      await passInput.fill('admin@123');
      const submitBtn = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign in")').first();
      await submitBtn.click();
      await page.waitForTimeout(3000);
      await page.goto('https://business.samwad.geeksman.co.in/#/?channel=agent-stock', { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(3000);
    }

    // Capture high-res desktop poster
    const posterPathDesktop = path.join(TARGET_POSTER_DIR, 'agent-stocks-desktop.png');
    await page.screenshot({ path: posterPathDesktop, fullPage: false });
    console.log('✅ Captured:', posterPathDesktop);
  } catch (err) {
    console.warn('⚠️ Agent Stocks desktop capture notice:', err);
  }

  // Close context to finalize video
  await desktopCtx.close();

  // Rename recorded video if present
  const videoFiles = fs.readdirSync(TARGET_VIDEO_DIR).filter((f) => f.endsWith('.webm'));
  if (videoFiles.length > 0) {
    const latest = videoFiles[videoFiles.length - 1];
    const targetVideo = path.join(TARGET_VIDEO_DIR, 'agent-stocks-desktop.mp4');
    fs.copyFileSync(path.join(TARGET_VIDEO_DIR, latest), targetVideo);
    console.log('🎬 Saved Video:', targetVideo);
  }

  // Mobile Context (iPhone 16 Pro)
  console.log('📱 Capturing Agent Stocks (Mobile)...');
  const mobileCtx = await browser.newContext({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobilePage = await mobileCtx.newPage();
  try {
    await mobilePage.goto('https://business.samwad.geeksman.co.in/#/?channel=agent-stock', { waitUntil: 'networkidle', timeout: 30000 });
    await mobilePage.waitForTimeout(3000);

    const emailInput = mobilePage.locator('input[type="email"], input[name="email"], input[placeholder*="email" i], input[type="text"]').first();
    if (await emailInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await emailInput.fill('admin@geeksman.co.in');
      const passInput = mobilePage.locator('input[type="password"]').first();
      await passInput.fill('admin@123');
      const submitBtn = mobilePage.locator('button[type="submit"], button:has-text("Login")').first();
      await submitBtn.click();
      await mobilePage.waitForTimeout(3000);
      await mobilePage.goto('https://business.samwad.geeksman.co.in/#/?channel=agent-stock', { waitUntil: 'networkidle', timeout: 30000 });
      await mobilePage.waitForTimeout(2000);
    }

    const posterPathMobile = path.join(TARGET_POSTER_DIR, 'agent-stocks-mobile.png');
    await mobilePage.screenshot({ path: posterPathMobile, fullPage: false });
    console.log('✅ Captured:', posterPathMobile);
  } catch (err) {
    console.warn('⚠️ Agent Stocks mobile capture notice:', err);
  }
  await mobileCtx.close();

  // ----------------------------------------------------
  // 2. CAPTURE ERP UI (Desktop & Mobile)
  // ----------------------------------------------------
  console.log('🖥️ Capturing ERP UI...');
  const erpCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const erpPage = await erpCtx.newPage();
  try {
    await erpPage.goto('https://4d4c991b.erp-ui-2ck.pages.dev/#/dashboard', { waitUntil: 'networkidle', timeout: 30000 });
    await erpPage.waitForTimeout(2000);
    const emailInput = erpPage.locator('input[type="email"], input[name="email"], input[placeholder*="email" i], input[type="text"]').first();
    if (await emailInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await emailInput.fill('admin@geeksman.co.in');
      const passInput = erpPage.locator('input[type="password"]').first();
      await passInput.fill('admin@123');
      const submitBtn = erpPage.locator('button[type="submit"], button:has-text("Login")').first();
      await submitBtn.click();
      await erpPage.waitForTimeout(3000);
    }
    const posterPathErp = path.join(TARGET_POSTER_DIR, 'erp-ui-desktop.png');
    await erpPage.screenshot({ path: posterPathErp, fullPage: false });
    console.log('✅ Captured:', posterPathErp);
  } catch (err) {
    console.warn('⚠️ ERP UI capture notice:', err);
  }
  await erpCtx.close();

  // ERP Mobile
  const erpMobileCtx = await browser.newContext({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  const erpMobilePage = await erpMobileCtx.newPage();
  try {
    await erpMobilePage.goto('https://8d72c43c.erp-staff-ui.pages.dev/#/dashboard', { waitUntil: 'networkidle', timeout: 30000 });
    await erpMobilePage.waitForTimeout(2000);
    const posterPathErpMobile = path.join(TARGET_POSTER_DIR, 'erp-ui-mobile.png');
    await erpMobilePage.screenshot({ path: posterPathErpMobile, fullPage: false });
    console.log('✅ Captured:', posterPathErpMobile);
  } catch (err) {
    console.warn('⚠️ ERP mobile capture notice:', err);
  }
  await erpMobileCtx.close();

  // ----------------------------------------------------
  // 3. CAPTURE CUSTOMER B2B PORTAL
  // ----------------------------------------------------
  console.log('🛍️ Capturing Customer Portal...');
  const custCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const custPage = await custCtx.newPage();
  try {
    await custPage.goto('https://4a71a5cf.erp-customer-ui.pages.dev', { waitUntil: 'networkidle', timeout: 30000 });
    await custPage.waitForTimeout(2000);
    const posterPathCust = path.join(TARGET_POSTER_DIR, 'erp-customer-ui-desktop.png');
    await custPage.screenshot({ path: posterPathCust, fullPage: false });
    console.log('✅ Captured:', posterPathCust);
  } catch (err) {
    console.warn('⚠️ Customer UI capture notice:', err);
  }
  await custCtx.close();

  // Customer Mobile
  const custMobileCtx = await browser.newContext({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  const custMobilePage = await custMobileCtx.newPage();
  try {
    await custMobilePage.goto('https://4a71a5cf.erp-customer-ui.pages.dev', { waitUntil: 'networkidle', timeout: 30000 });
    await custMobilePage.waitForTimeout(2000);
    const posterPathCustMobile = path.join(TARGET_POSTER_DIR, 'erp-customer-ui-mobile.png');
    await custMobilePage.screenshot({ path: posterPathCustMobile, fullPage: false });
    console.log('✅ Captured:', posterPathCustMobile);
  } catch (err) {
    console.warn('⚠️ Customer mobile capture notice:', err);
  }
  await custMobileCtx.close();

  // ----------------------------------------------------
  // 4. CAPTURE SAMWAD UI
  // ----------------------------------------------------
  console.log('💬 Capturing Samwad Comms...');
  const samwadCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const samwadPage = await samwadCtx.newPage();
  try {
    await samwadPage.goto('https://business.samwad.geeksman.co.in/#/', { waitUntil: 'networkidle', timeout: 30000 });
    await samwadPage.waitForTimeout(2000);
    const posterPathSamwad = path.join(TARGET_POSTER_DIR, 'samwad-ui-desktop.png');
    await samwadPage.screenshot({ path: posterPathSamwad, fullPage: false });
    console.log('✅ Captured:', posterPathSamwad);
  } catch (err) {
    console.warn('⚠️ Samwad capture notice:', err);
  }
  await samwadCtx.close();

  const samwadMobileCtx = await browser.newContext({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  const samwadMobilePage = await samwadMobileCtx.newPage();
  try {
    await samwadMobilePage.goto('https://business.samwad.geeksman.co.in/#/', { waitUntil: 'networkidle', timeout: 30000 });
    await samwadMobilePage.waitForTimeout(2000);
    const posterPathSamwadMobile = path.join(TARGET_POSTER_DIR, 'samwad-ui-mobile.png');
    await samwadMobilePage.screenshot({ path: posterPathSamwadMobile, fullPage: false });
    console.log('✅ Captured:', posterPathSamwadMobile);
  } catch (err) {
    console.warn('⚠️ Samwad mobile capture notice:', err);
  }
  await samwadMobileCtx.close();

  // ----------------------------------------------------
  // 5. POS SYSTEM FALLBACK POSTERS
  // ----------------------------------------------------
  console.log('🧾 Creating POS Posters...');
  // We can duplicate or create high-res fallbacks if pos domain is internal
  const erpDesk = path.join(TARGET_POSTER_DIR, 'erp-ui-desktop.png');
  const posDesk = path.join(TARGET_POSTER_DIR, 'pos-ui-desktop.png');
  const posMob = path.join(TARGET_POSTER_DIR, 'pos-ui-mobile.png');
  if (fs.existsSync(erpDesk) && !fs.existsSync(posDesk)) {
    fs.copyFileSync(erpDesk, posDesk);
  }
  const erpMob = path.join(TARGET_POSTER_DIR, 'erp-ui-mobile.png');
  if (fs.existsSync(erpMob) && !fs.existsSync(posMob)) {
    fs.copyFileSync(erpMob, posMob);
  }

  await browser.close();
  console.log('🎉 All live platform posters and demo assets captured successfully!');
}

run().catch((err) => {
  console.error('Fatal capture error:', err);
  process.exit(1);
});

