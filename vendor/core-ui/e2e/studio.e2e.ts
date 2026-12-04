import { test as base, expect, type Locator, type Page, type TestInfo } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

export interface StudioStepRecord {
  index: number;
  label: string;
  offsetMs: number;
  timestampIso: string;
}

export interface StudioController {
  injectCursor(): Promise<void>;
  moveTo(locator: Locator, steps?: number): Promise<{ x: number; y: number }>;
  click(locator: Locator, pauseAfterMs?: number): Promise<void>;
  fill(locator: Locator, text: string, pauseAfterMs?: number): Promise<void>;
  caption(text: string | null): Promise<void>;
  step(label: string, pauseAfterMs?: number): Promise<void>;
  pause(ms?: number): Promise<void>;
  getSteps(): StudioStepRecord[];
  flushSteps(outFilePath: string): void;
}

const STUDIO_INIT_SCRIPT = () => {
  const ensureOverlay = () => {
    if (!document.body) return;
    if (!document.getElementById('studio-cursor-styles')) {
      const style = document.createElement('style');
      style.id = 'studio-cursor-styles';
      style.textContent = `
        #studio-cursor {
          position: fixed;
          top: 0;
          left: 0;
          width: 28px;
          height: 28px;
          pointer-events: none;
          z-index: 2147483647;
          transform: translate(-100px, -100px);
          transition: transform 16ms linear;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.35));
        }
        .studio-click-ripple {
          position: fixed;
          width: 24px;
          height: 24px;
          margin-left: -12px;
          margin-top: -12px;
          border-radius: 9999px;
          border: 3px solid rgba(37, 99, 235, 0.85);
          background: rgba(59, 130, 246, 0.2);
          pointer-events: none;
          z-index: 2147483646;
          animation: studioRippleExpand 480ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes studioRippleExpand {
          0% { transform: scale(0.4); opacity: 1; }
          100% { transform: scale(2.8); opacity: 0; }
        }
        #studio-caption-bar {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          max-width: 82%;
          padding: 10px 22px;
          border-radius: 9999px;
          background: rgba(15, 23, 42, 0.92);
          color: #f8fafc;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 15px;
          font-weight: 500;
          letter-spacing: 0.01em;
          box-shadow: 0 10px 28px rgba(0,0,0,0.35);
          pointer-events: none;
          z-index: 2147483645;
          opacity: 0;
          transition: opacity 200ms ease;
        }
      `;
      document.head.appendChild(style);
    }

    if (!document.getElementById('studio-cursor')) {
      const cursor = document.createElement('div');
      cursor.id = 'studio-cursor';
      cursor.innerHTML = `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 3L22 14.5L13.5 16.5L10 24.5L4 3Z" fill="#0F172A" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>
      </svg>`;
      document.body.appendChild(cursor);
    }

    if (!document.getElementById('studio-caption-bar')) {
      const caption = document.createElement('div');
      caption.id = 'studio-caption-bar';
      document.body.appendChild(caption);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureOverlay, { once: true });
  } else {
    ensureOverlay();
  }
  (window as any).__ensureStudioOverlay = ensureOverlay;
};

export function createStudioController(page: Page, startedAtMs = Date.now()): StudioController {
  let lastX = 120;
  let lastY = 120;
  const stepsLog: StudioStepRecord[] = [];

  const ensureOverlay = async () => {
    try {
      await page.evaluate(() => {
        if (typeof (window as any).__ensureStudioOverlay === 'function') {
          (window as any).__ensureStudioOverlay();
        }
      });
    } catch {
      // Page may be navigating; ignore safely
    }
  };

  const setCursorPos = async (x: number, y: number) => {
    try {
      await page.evaluate(
        ([cx, cy]) => {
          const el = document.getElementById('studio-cursor');
          if (el) {
            el.style.transform = `translate(${cx}px, ${cy}px)`;
          }
        },
        [x, y]
      );
    } catch {
      // Ignore during navigation
    }
  };

  const spawnRipple = async (x: number, y: number) => {
    try {
      await page.evaluate(
        ([cx, cy]) => {
          const ring = document.createElement('div');
          ring.className = 'studio-click-ripple';
          ring.style.left = `${cx}px`;
          ring.style.top = `${cy}px`;
          document.body.appendChild(ring);
          setTimeout(() => ring.remove(), 520);
        },
        [x, y]
      );
    } catch {
      // Ignore during navigation
    }
  };

  const isFast =
    process.env.FAST === 'true' ||
    (process.env.STUDIO !== 'true' && process.env.RECORD_VIDEO !== 'true');

  return {
    async injectCursor() {
      if (!isFast) {
        await page.addInitScript(STUDIO_INIT_SCRIPT);
      }
    },

    async moveTo(locator: Locator, steps = 8) {
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      if (!box) {
        throw new Error('Studio moveTo: target element has no visible bounding box');
      }
      const targetX = box.x + box.width / 2;
      const targetY = box.y + box.height / 2;

      if (isFast) {
        lastX = targetX;
        lastY = targetY;
        return { x: targetX, y: targetY };
      }

      await ensureOverlay();

      const cp1x = lastX + (targetX - lastX) * 0.3 + 22;
      const cp1y = lastY + (targetY - lastY) * 0.15 - 18;
      const cp2x = lastX + (targetX - lastX) * 0.7 - 16;
      const cp2y = lastY + (targetY - lastY) * 0.85 + 14;

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const u = 1 - ease;
        const x =
          u * u * u * lastX +
          3 * u * u * ease * cp1x +
          3 * u * ease * ease * cp2x +
          ease * ease * ease * targetX;
        const y =
          u * u * u * lastY +
          3 * u * u * ease * cp1y +
          3 * u * ease * ease * cp2y +
          ease * ease * ease * targetY;

        await page.mouse.move(x, y);
        await setCursorPos(x, y);
        await page.waitForTimeout(10);
      }

      lastX = targetX;
      lastY = targetY;
      return { x: targetX, y: targetY };
    },

    async click(locator: Locator, pauseAfterMs = 300) {
      if (isFast) {
        try {
          await locator.click({ timeout: 5000 });
        } catch {
          await locator.click({ force: true });
        }
        return;
      }
      const { x, y } = await this.moveTo(locator);
      await spawnRipple(x, y);
      try {
        await locator.click({ timeout: 4000 });
      } catch {
        await locator.click({ force: true });
      }
      if (pauseAfterMs > 0) {
        await page.waitForTimeout(pauseAfterMs);
      }
    },

    async fill(locator: Locator, text: string, pauseAfterMs = 200) {
      if (isFast) {
        await locator.fill(text);
        return;
      }
      await this.click(locator, 80);
      await locator.fill(text);
      if (pauseAfterMs > 0) {
        await page.waitForTimeout(pauseAfterMs);
      }
    },

    async caption(text: string | null) {
      if (isFast) return;
      await ensureOverlay();
      try {
        await page.evaluate((msg) => {
          const bar = document.getElementById('studio-caption-bar');
          if (!bar) return;
          if (!msg) {
            bar.style.opacity = '0';
            return;
          }
          bar.textContent = msg;
          bar.style.opacity = '1';
        }, text);
      } catch {
        // Ignore during navigation
      }
    },

    async step(label: string, pauseAfterMs = 250) {
      stepsLog.push({
        index: stepsLog.length + 1,
        label,
        offsetMs: Math.max(0, Date.now() - startedAtMs),
        timestampIso: new Date().toISOString(),
      });
      await this.caption(label);
      if (!isFast && pauseAfterMs > 0) {
        await page.waitForTimeout(pauseAfterMs);
      }
    },

    async pause(ms = 600) {
      if (isFast) return;
      await page.waitForTimeout(ms);
    },

    getSteps() {
      return [...stepsLog];
    },

    flushSteps(outFilePath: string) {
      if (stepsLog.length === 0) return;
      fs.mkdirSync(path.dirname(outFilePath), { recursive: true });
      fs.writeFileSync(outFilePath, JSON.stringify({ steps: stepsLog }, null, 2));
    },
  };
}

export function persistStudioSteps(controller: StudioController, testInfo: TestInfo): void {
  const stepsDir = process.env.QA_STEPS_DIR || testInfo.outputDir;
  const slug = testInfo.titlePath
    .join('-')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'steps';
  const outPath = path.join(stepsDir, `${slug}.qa-steps.json`);
  controller.flushSteps(outPath);
}

export const studioTest = base.extend<{ studio: StudioController }>({
  studio: async ({ page }, use, testInfo) => {
    const controller = createStudioController(page);
    await controller.injectCursor();
    await use(controller);
    persistStudioSteps(controller, testInfo);
  },
});

export { expect };
