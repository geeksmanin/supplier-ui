import { chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const TARGET_POSTERS_DIR = '/Users/apple/go/github.com/geeksmanin/geeksman-3a6e4734/public/posters';
const TARGET_VIDEOS_DIR = '/Users/apple/go/github.com/geeksmanin/geeksman-3a6e4734/public/videos';

fs.mkdirSync(TARGET_POSTERS_DIR, { recursive: true });
fs.mkdirSync(TARGET_VIDEOS_DIR, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: true });

  console.log('=== 1. Recording Ajit Pharma Staff Console (staff.a3pl.in) ===');
  {
    // Desktop Walkthrough
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 1280, height: 800 } },
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1.5,
    });
    const page = await context.newPage();
    await page.goto('https://staff.a3pl.in', { waitUntil: 'networkidle', timeout: 30000 });
    await page.fill('#staff-email-input', 'ajit@gmail.com');
    await page.fill('input[type="password"]', '123123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(4000);

    // Save Desktop Poster
    await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'staff-a3pl-desktop.png') });
    console.log('✓ Captured staff-a3pl-desktop.png');

    // Interactive actions: click category, scroll catalog
    const categoryBtn = page.locator('button:has-text("ROLLON PLASTIC GLASS"), button:has-text("SADA CHUNAM")').first();
    if (await categoryBtn.isVisible()) {
      await categoryBtn.click();
      await page.waitForTimeout(2000);
    }
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(2000);

    // Open Select Customer Modal
    const selectCust = page.locator('button:has-text("Select Customer")').first();
    if (await selectCust.isVisible()) {
      await selectCust.click();
      await page.waitForTimeout(2000);
      const searchInp = page.locator('input[placeholder*="mobile" i]').first();
      if (await searchInp.isVisible()) {
        await searchInp.fill('9053204903');
        await page.waitForTimeout(2000);
      }
      await page.keyboard.press('Escape');
      await page.waitForTimeout(1000);
    }

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'staff-a3pl-desktop.webm'));
      console.log('✓ Saved staff-a3pl-desktop.webm');
    }
  }

  {
    // Mobile Walkthrough
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 390, height: 844 } },
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto('https://staff.a3pl.in', { waitUntil: 'networkidle', timeout: 30000 });
    await page.fill('#staff-mobile-email-input', 'ajit@gmail.com');
    await page.fill('#staff-mobile-password-input', '123123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(4000);

    await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'staff-a3pl-mobile.png') });
    console.log('✓ Captured staff-a3pl-mobile.png');

    await page.mouse.wheel(0, 450);
    await page.waitForTimeout(2000);
    await page.mouse.wheel(0, -350);
    await page.waitForTimeout(1500);

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'staff-a3pl-mobile.webm'));
      console.log('✓ Saved staff-a3pl-mobile.webm');
    }
  }

  console.log('=== 2. Recording Ajit Pharma Customer Portal (a3pl.in) ===');
  {
    // Desktop
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 1280, height: 800 } },
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1.5,
    });
    const page = await context.newPage();
    await page.goto('https://a3pl.in', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);

    await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'a3pl-customer-desktop.png') });
    console.log('✓ Captured a3pl-customer-desktop.png');

    // Filter categories & smooth scrolling
    const cat = page.locator('button:has-text("SADA CHUNAM"), div:has-text("SADA CHUNAM")').first();
    if (await cat.isVisible()) {
      await cat.click();
      await page.waitForTimeout(2000);
    }
    await page.mouse.wheel(0, 350);
    await page.waitForTimeout(2000);

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'a3pl-customer-desktop.webm'));
      console.log('✓ Saved a3pl-customer-desktop.webm');
    }
  }

  {
    // Mobile
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 390, height: 844 } },
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto('https://a3pl.in', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);

    await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'a3pl-customer-mobile.png') });
    console.log('✓ Captured a3pl-customer-mobile.png');

    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(2000);

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'a3pl-customer-mobile.webm'));
      console.log('✓ Saved a3pl-customer-mobile.webm');
    }
  }

  console.log('=== 3. Recording Samwad Omnichannel Business Chat (business.samwad.geeksman.co.in) ===');
  {
    // Desktop
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 1280, height: 800 } },
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1.5,
    });
    const page = await context.newPage();
    await page.goto('https://business.samwad.geeksman.co.in/#/login', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    await page.fill('#samwad-desktop-email', 'admin@geeksman.co.in');
    await page.fill('#samwad-desktop-password', 'admin@123');
    await page.click('#samwad-desktop-login-btn');
    await page.waitForTimeout(4000);

    // Dismiss install prompt
    try {
      const dismiss = page.locator('button:has-text("✕"), button:has-text("Later")').first();
      if (await dismiss.isVisible({ timeout: 2000 })) await dismiss.click();
    } catch {}

    // Click on a chat channel with messages
    const chatItem = page.locator('text=Himanshu, text=Rahul sharma, text=Bholu sharma').first();
    if (await chatItem.isVisible({ timeout: 4000 })) {
      await chatItem.click();
      await page.waitForTimeout(2000);
    }

    await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'samwad-ui-desktop.png') });
    console.log('✓ Captured samwad-ui-desktop.png');

    await page.mouse.wheel(0, -300);
    await page.waitForTimeout(2000);

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'samwad-ui-desktop.webm'));
      console.log('✓ Saved samwad-ui-desktop.webm');
    }
  }

  {
    // Mobile
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 390, height: 844 } },
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto('https://business.samwad.geeksman.co.in/#/login', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    await page.fill('input[type="text"], input[type="email"]', 'admin@geeksman.co.in');
    await page.fill('input[type="password"]', 'admin@123');
    await page.click('button[type="submit"], button:has-text("Sign In")');
    await page.waitForTimeout(4000);

    try {
      const dismiss = page.locator('button:has-text("✕"), button:has-text("Later")').first();
      if (await dismiss.isVisible({ timeout: 2000 })) await dismiss.click();
    } catch {}

    await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'samwad-ui-mobile.png') });
    console.log('✓ Captured samwad-ui-mobile.png');

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'samwad-ui-mobile.webm'));
      console.log('✓ Saved samwad-ui-mobile.webm');
    }
  }

  await browser.close();
  console.log('=== All authentic recordings and posters completed! ===');
}

run().catch(console.error);
