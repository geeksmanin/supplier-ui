import { chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const TARGET_POSTERS_DIR = '/Users/apple/go/github.com/geeksmanin/geeksman-3a6e4734/public/posters';
const TARGET_VIDEOS_DIR = '/Users/apple/go/github.com/geeksmanin/geeksman-3a6e4734/public/videos';

fs.mkdirSync(TARGET_POSTERS_DIR, { recursive: true });
fs.mkdirSync(TARGET_VIDEOS_DIR, { recursive: true });

async function recordStaffA3PL(browser) {
  console.log('=== [1/4] Recording Staff Operations Console (staff.a3pl.in) ===');

  // 1. Desktop Walkthrough
  {
    console.log(' -> Desktop WMS & Customer Switcher...');
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 1280, height: 800 } },
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1.5,
    });
    const page = await context.newPage();

    try {
      await page.goto('https://staff.a3pl.in', { waitUntil: 'networkidle', timeout: 30000 });
      await page.fill('#staff-email-input', 'ajit@gmail.com');
      await page.fill('#staff-password-input', '123123');
      await page.click('button:has-text("Sign In")');
      await page.waitForTimeout(3000);

      // Dismiss any notifications if present
      try {
        const dismissBtn = page.locator('button:has-text("✕")').first();
        if (await dismissBtn.isVisible({ timeout: 1500 })) await dismissBtn.click();
      } catch {}

      // Operation 1: Trigger Customer Switcher Modal
      console.log('    Triggering Select Customer switcher...');
      const selectCustBtn = page.locator('button:has-text("Select Customer")').first();
      if (await selectCustBtn.isVisible({ timeout: 2000 })) {
        await selectCustBtn.click();
        await page.waitForTimeout(2000);

        // Search customer by phone
        const searchInput = page.locator('input[placeholder*="mobile" i], input[placeholder*="search" i]').first();
        if (await searchInput.isVisible({ timeout: 1500 })) {
          await searchInput.fill('9053204903');
          await page.waitForTimeout(2000);
        }
        await page.keyboard.press('Escape');
        await page.waitForTimeout(1000);
      }

      // Operation 2: Filter specific catalogue categories
      console.log('    Filtering packaging category...');
      const catBtn = page.locator('button:has-text("SADA CHUNAM"), button:has-text("ROLLON"), div:has-text("SADA CHUNAM")').first();
      if (await catBtn.isVisible({ timeout: 2000 })) {
        await catBtn.click();
        await page.waitForTimeout(2000);
      }

      // Operation 3: Smooth scroll through SKU catalogue items
      await page.mouse.wheel(0, 350);
      await page.waitForTimeout(1500);
      await page.mouse.wheel(0, 350);
      await page.waitForTimeout(2000);

      // Capture desktop poster
      await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'staff-a3pl-desktop.png') });
      console.log('    ✓ Captured staff-a3pl-desktop.png');
    } catch (err) {
      console.warn('    ⚠️ Warning during staff-a3pl desktop capture:', err.message);
    }

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'staff-a3pl-desktop.webm'));
      console.log('    ✓ Saved staff-a3pl-desktop.webm');
    }
  }

  // 2. Mobile Walkthrough
  {
    console.log(' -> Mobile WMS Operations...');
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 390, height: 844 } },
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();

    try {
      await page.goto('https://staff.a3pl.in', { waitUntil: 'networkidle', timeout: 30000 });
      const emailInput = page.locator('input[type="text"], input[type="email"], #staff-mobile-email-input').first();
      await emailInput.fill('ajit@gmail.com');
      const passInput = page.locator('input[type="password"], #staff-mobile-password-input').first();
      await passInput.fill('123123');
      await page.click('button[type="submit"], button:has-text("Sign In")');
      await page.waitForTimeout(3000);

      try {
        const dismissBtn = page.locator('button:has-text("✕")').first();
        if (await dismissBtn.isVisible({ timeout: 1500 })) await dismissBtn.click();
      } catch {}

      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(2000);
      await page.mouse.wheel(0, -250);
      await page.waitForTimeout(1500);

      await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'staff-a3pl-mobile.png') });
      console.log('    ✓ Captured staff-a3pl-mobile.png');
    } catch (err) {
      console.warn('    ⚠️ Warning during staff-a3pl mobile capture:', err.message);
    }

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'staff-a3pl-mobile.webm'));
      console.log('    ✓ Saved staff-a3pl-mobile.webm');
    }
  }
}

async function recordAgentStocks(browser) {
  console.log('=== [2/4] Recording Agent Stock AI & Double-Entry Ledger (business.samwad) ===');

  // 1. Desktop Walkthrough
  {
    console.log(' -> Desktop Agent Stock Interactive Channel...');
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 1280, height: 800 } },
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1.5,
    });
    const page = await context.newPage();

    try {
      await page.goto('https://business.samwad.geeksman.co.in/#/login', { waitUntil: 'networkidle', timeout: 30000 });
      await page.fill('#samwad-desktop-email', 'admin@geeksman.co.in');
      await page.fill('#samwad-desktop-password', 'admin@123');
      await page.click('button:has-text("Sign In")');
      await page.waitForTimeout(3500);

      try {
        const dismiss = page.locator('button:has-text("✕"), button:has-text("Later")').first();
        if (await dismiss.isVisible({ timeout: 1500 })) await dismiss.click();
      } catch {}

      // Open Agent Stock channel
      console.log('    Opening Agent Stock AI Ledger channel...');
      const agentStockBtn = page.locator('text="Agent Stock"').first();
      if (await agentStockBtn.isVisible({ timeout: 3000 })) {
        await agentStockBtn.click();
        await page.waitForTimeout(2500);
      }

      // Capture desktop poster
      await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'agent-stocks-desktop.png') });
      console.log('    ✓ Captured agent-stocks-desktop.png');

      // Scroll through ledger messages
      await page.mouse.wheel(0, -300);
      await page.waitForTimeout(1500);
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(2000);
    } catch (err) {
      console.warn('    ⚠️ Warning during Agent Stock desktop capture:', err.message);
    }

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'agent-stocks-desktop.mp4'));
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'agent-stocks-desktop.webm'));
      console.log('    ✓ Saved agent-stocks-desktop.mp4 & .webm');
    }
  }

  // 2. Mobile Walkthrough
  {
    console.log(' -> Mobile Agent Stock Chat...');
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 390, height: 844 } },
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();

    try {
      await page.goto('https://business.samwad.geeksman.co.in/#/login', { waitUntil: 'networkidle', timeout: 30000 });
      const emailInput = page.locator('input[type="text"], input[type="email"]').first();
      await emailInput.fill('admin@geeksman.co.in');
      const passInput = page.locator('input[type="password"]').first();
      await passInput.fill('admin@123');
      await page.click('button[type="submit"], button:has-text("Sign In")');
      await page.waitForTimeout(3500);

      try {
        const dismiss = page.locator('button:has-text("✕"), button:has-text("Later")').first();
        if (await dismiss.isVisible({ timeout: 1500 })) await dismiss.click();
      } catch {}

      const agentStockBtn = page.locator('text="Agent Stock"').first();
      if (await agentStockBtn.isVisible({ timeout: 3000 })) {
        await agentStockBtn.click();
        await page.waitForTimeout(2000);
      }

      await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'agent-stocks-mobile.png') });
      console.log('    ✓ Captured agent-stocks-mobile.png');

      await page.mouse.wheel(0, -250);
      await page.waitForTimeout(1500);
    } catch (err) {
      console.warn('    ⚠️ Warning during Agent Stock mobile capture:', err.message);
    }

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'agent-stocks-mobile.mp4'));
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'agent-stocks-mobile.webm'));
      console.log('    ✓ Saved agent-stocks-mobile.mp4 & .webm');
    }
  }
}

async function recordCustomerA3PL(browser) {
  console.log('=== [3/4] Recording Customer Wholesale Portal (a3pl.in) ===');

  // 1. Desktop
  {
    console.log(' -> Desktop B2B Ordering...');
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 1280, height: 800 } },
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1.5,
    });
    const page = await context.newPage();

    try {
      await page.goto('https://a3pl.in', { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(2000);

      // Filter categories
      const cat = page.locator('button:has-text("SADA CHUNAM"), div:has-text("SADA CHUNAM")').first();
      if (await cat.isVisible({ timeout: 2000 })) {
        await cat.click();
        await page.waitForTimeout(2000);
      }

      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(1500);

      await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'a3pl-customer-desktop.png') });
      console.log('    ✓ Captured a3pl-customer-desktop.png');
    } catch (err) {
      console.warn('    ⚠️ Warning during a3pl.in desktop capture:', err.message);
    }

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'a3pl-customer-desktop.webm'));
      console.log('    ✓ Saved a3pl-customer-desktop.webm');
    }
  }

  // 2. Mobile
  {
    console.log(' -> Mobile B2B Ordering...');
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 390, height: 844 } },
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();

    try {
      await page.goto('https://a3pl.in', { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(2000);

      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(2000);

      await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'a3pl-customer-mobile.png') });
      console.log('    ✓ Captured a3pl-customer-mobile.png');
    } catch (err) {
      console.warn('    ⚠️ Warning during a3pl.in mobile capture:', err.message);
    }

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'a3pl-customer-mobile.webm'));
      console.log('    ✓ Saved a3pl-customer-mobile.webm');
    }
  }
}

async function recordSamwadComms(browser) {
  console.log('=== [4/4] Recording Samwad Omnichannel Team Comms ===');

  // Desktop
  {
    console.log(' -> Desktop Team Thread Feeds...');
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 1280, height: 800 } },
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1.5,
    });
    const page = await context.newPage();

    try {
      await page.goto('https://business.samwad.geeksman.co.in/#/login', { waitUntil: 'networkidle', timeout: 30000 });
      await page.fill('#samwad-desktop-email', 'admin@geeksman.co.in');
      await page.fill('#samwad-desktop-password', 'admin@123');
      await page.click('button:has-text("Sign In")');
      await page.waitForTimeout(3500);

      try {
        const dismiss = page.locator('button:has-text("✕"), button:has-text("Later")').first();
        if (await dismiss.isVisible({ timeout: 1500 })) await dismiss.click();
      } catch {}

      // Click on an active channel (Himanshu or Rahul)
      const chatItem = page.locator('text=Himanshu, text=Rahul sharma, text=Bholu sharma').first();
      if (await chatItem.isVisible({ timeout: 3000 })) {
        await chatItem.click();
        await page.waitForTimeout(2500);
      }

      await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'samwad-ui-desktop.png') });
      console.log('    ✓ Captured samwad-ui-desktop.png');

      await page.mouse.wheel(0, -250);
      await page.waitForTimeout(2000);
    } catch (err) {
      console.warn('    ⚠️ Warning during samwad desktop capture:', err.message);
    }

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'samwad-ui-desktop.webm'));
      console.log('    ✓ Saved samwad-ui-desktop.webm');
    }
  }

  // Mobile
  {
    console.log(' -> Mobile Team Thread Feeds...');
    const context = await browser.newContext({
      recordVideo: { dir: TARGET_VIDEOS_DIR, size: { width: 390, height: 844 } },
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();

    try {
      await page.goto('https://business.samwad.geeksman.co.in/#/login', { waitUntil: 'networkidle', timeout: 30000 });
      const emailInput = page.locator('input[type="text"], input[type="email"]').first();
      await emailInput.fill('admin@geeksman.co.in');
      const passInput = page.locator('input[type="password"]').first();
      await passInput.fill('admin@123');
      await page.click('button[type="submit"], button:has-text("Sign In")');
      await page.waitForTimeout(3500);

      try {
        const dismiss = page.locator('button:has-text("✕"), button:has-text("Later")').first();
        if (await dismiss.isVisible({ timeout: 1500 })) await dismiss.click();
      } catch {}

      const chatItem = page.locator('text=Himanshu, text=Rahul sharma, text=Bholu sharma').first();
      if (await chatItem.isVisible({ timeout: 3000 })) {
        await chatItem.click();
        await page.waitForTimeout(2000);
      }

      await page.screenshot({ path: path.join(TARGET_POSTERS_DIR, 'samwad-ui-mobile.png') });
      console.log('    ✓ Captured samwad-ui-mobile.png');
    } catch (err) {
      console.warn('    ⚠️ Warning during samwad mobile capture:', err.message);
    }

    const videoPath = await page.video()?.path();
    await context.close();
    if (videoPath) {
      fs.copyFileSync(videoPath, path.join(TARGET_VIDEOS_DIR, 'samwad-ui-mobile.webm'));
      console.log('    ✓ Saved samwad-ui-mobile.webm');
    }
  }
}

async function main() {
  console.log('🚀 Starting Broadcast-Grade Operational Video & Poster Capture...');
  const browser = await chromium.launch({ headless: true });

  await recordStaffA3PL(browser);
  await recordAgentStocks(browser);
  await recordCustomerA3PL(browser);
  await recordSamwadComms(browser);

  await browser.close();
  console.log('🎉 All authentic operational videos and posters successfully recorded!');
}

main().catch(err => {
  console.error('Fatal capture error:', err);
  process.exit(1);
});

