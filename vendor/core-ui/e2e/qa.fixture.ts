import {
  test as base,
  expect,
  type Browser,
  type BrowserContext,
  type Page,
  type TestInfo,
} from '@playwright/test';
import fs from 'node:fs';
import {
  UI_APP_PROFILES,
  resolveBackendURL,
  resolveAdminActor,
  provisionStaffActor,
  provisionCustomerActor,
  provisionSupplierActor,
  seedAuthContext,
  type TestActor,
  type UIAppTarget,
} from './auth.e2e';
import {
  createStudioController,
  persistStudioSteps,
  type StudioController,
} from './studio.e2e';

export type QAActorKey =
  | 'admin'
  | 'staffA'
  | 'staffB'
  | 'restrictedStaff'
  | 'customer'
  | 'supplier';

export interface QAEnvManifest {
  runId?: string;
  backendURL: string;
  portalURL?: string;
  portals?: Partial<Record<UIAppTarget, string>>;
  tenantCode: string;
  actors: Partial<Record<QAActorKey, TestActor>> & { admin: TestActor };
}

export interface RuntimeTrapOptions {
  failOnPageError?: boolean;
  failOnHttp5xx?: boolean;
  failOnConsoleError?: boolean;
  ignoreConsolePatterns?: RegExp[];
}

export interface RuntimeTrapHandle {
  pageErrors: string[];
  http5xx: string[];
  consoleErrors: string[];
  allowOfflineErrors(enabled: boolean): void;
  assertHealthy(page?: Page): Promise<void>;
}

export interface OpenPortalOptions {
  viewport?: 'desktop' | 'mobile';
  portalURL?: string;
  landingHash?: string;
  branchCode?: string;
  traps?: RuntimeTrapOptions;
}

export interface PortalSession {
  context: BrowserContext;
  page: Page;
  actor: TestActor;
  studio: StudioController;
  traps: RuntimeTrapHandle;
  close: () => Promise<void>;
}

export interface QACredentialsInput {
  tenantCode: string;
  email: string;
  password: string;
  portalURL?: string;
}

let cachedFallbackEnv: QAEnvManifest | null = null;

function readQAEnvFile(): QAEnvManifest | null {
  const envFile = process.env.QA_ENV_FILE;
  if (!envFile || !fs.existsSync(envFile)) {
    return null;
  }
  const raw = JSON.parse(fs.readFileSync(envFile, 'utf-8')) as QAEnvManifest;
  if (!raw || !raw.backendURL || !raw.actors?.admin) {
    throw new Error(`Invalid QA_ENV_FILE at ${envFile}: missing backendURL or actors.admin`);
  }
  return raw;
}

export function resolvePortalBaseURL(app: UIAppTarget, manifest?: QAEnvManifest | null): string {
  const envOverride =
    process.env.QA_PORTAL_URL ||
    process.env[`${app.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_URL`] ||
    process.env.BASE_URL;
  if (envOverride) {
    return envOverride.replace(/\/+$/, '');
  }
  if (manifest?.portals?.[app]) {
    return String(manifest.portals[app]).replace(/\/+$/, '');
  }
  if (manifest?.portalURL) {
    return manifest.portalURL.replace(/\/+$/, '');
  }
  const profile = UI_APP_PROFILES[app];
  const host = process.env.QA_PORTAL_HOST || '127.0.0.1';
  const port = String(profile?.defaultPort ?? 3000);
  return `http://${host}:${port}`;
}

async function loadOrProvisionEnv(): Promise<QAEnvManifest> {
  const fromFile = readQAEnvFile();
  if (fromFile) {
    return fromFile;
  }
  if (cachedFallbackEnv) {
    return cachedFallbackEnv;
  }
  const backendURL = resolveBackendURL();
  const admin = await resolveAdminActor(backendURL);
  const staffA = await provisionStaffActor(backendURL, admin, {
    displayName: 'QA Staff A',
  });
  const staffB = await provisionStaffActor(backendURL, admin, {
    displayName: 'QA Staff B',
  });
  cachedFallbackEnv = {
    runId: `standalone-${Date.now()}`,
    backendURL,
    tenantCode: admin.tenantCode,
    actors: {
      admin,
      staffA,
      staffB,
    },
  };
  return cachedFallbackEnv;
}

async function resolveActorByKey(
  manifest: QAEnvManifest,
  key: QAActorKey
): Promise<TestActor> {
  const existing = manifest.actors[key];
  if (existing && existing.token) {
    return existing;
  }
  const admin = manifest.actors.admin;
  let provisioned: TestActor;
  switch (key) {
    case 'admin':
      return admin;
    case 'staffA':
      provisioned = await provisionStaffActor(manifest.backendURL, admin, {
        displayName: 'QA Staff A',
      });
      break;
    case 'staffB':
      provisioned = await provisionStaffActor(manifest.backendURL, admin, {
        displayName: 'QA Staff B',
      });
      break;
    case 'restrictedStaff':
      provisioned = await provisionStaffActor(manifest.backendURL, admin, {
        displayName: 'QA Restricted Staff',
        restricted: true,
      });
      break;
    case 'customer':
      provisioned = await provisionCustomerActor(manifest.backendURL, admin, {
        displayName: 'QA Customer',
      });
      break;
    case 'supplier':
      provisioned = await provisionSupplierActor(manifest.backendURL, admin, {
        displayName: 'QA Supplier',
      });
      break;
  }
  manifest.actors[key] = provisioned;
  return provisioned;
}

function blockApiMocking(target: Page | BrowserContext): void {
  const routeKey = 'route';
  const original = (target as any)[routeKey];
  if (typeof original !== 'function') return;
  try {
    Object.defineProperty(target, routeKey, {
      configurable: true,
      value: async (urlPattern: any, ...rest: any[]) => {
        const patternStr = String(urlPattern || '');
        if (patternStr.includes('/api/') || /:(808\d|1\d{4})/.test(patternStr)) {
          throw new Error(
            `Forbidden API mocking detected (${patternStr}). E2E tests must hit the real Go backend.`
          );
        }
        return original.apply(target, [urlPattern, ...rest]);
      },
    });
  } catch {
    // Some Playwright proxies disallow redefine; static AST audit enforces this as well
  }
}

export function attachRuntimeTraps(
  page: Page,
  opts?: RuntimeTrapOptions
): RuntimeTrapHandle {
  const failOnPageError = opts?.failOnPageError ?? true;
  const failOnHttp5xx = opts?.failOnHttp5xx ?? true;
  const failOnConsoleError = opts?.failOnConsoleError ?? false;
  const ignorePatterns = opts?.ignoreConsolePatterns ?? [
    /favicon\.ico/i,
    /ERR_INTERNET_DISCONNECTED/i,
    /net::ERR_FAILED/i,
    /Failed to load resource: the server responded with a status of 4\d\d/i,
  ];

  const pageErrors: string[] = [];
  const http5xx: string[] = [];
  const consoleErrors: string[] = [];
  let offlineAllowed = false;

  blockApiMocking(page);

  page.on('pageerror', (err) => {
    pageErrors.push(`${err.name}: ${err.message}`);
  });

  page.on('response', async (res) => {
    const status = res.status();
    if (status >= 500) {
      let snippet = '';
      try {
        snippet = (await res.text()).slice(0, 200);
      } catch {
        // Response body unavailable
      }
      http5xx.push(`${res.request().method()} ${res.url()} -> ${status} ${snippet}`.trim());
    }
  });

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    if (offlineAllowed) return;
    const text = msg.text();
    if (ignorePatterns.some((re) => re.test(text))) return;
    consoleErrors.push(text);
  });

  return {
    pageErrors,
    http5xx,
    consoleErrors,
    allowOfflineErrors(enabled: boolean) {
      offlineAllowed = enabled;
    },
    async assertHealthy(targetPage?: Page) {
      const checkPage = targetPage || page;
      if (checkPage && !checkPage.isClosed()) {
        const boundaryText = await checkPage
          .evaluate(() => {
            const txt = document.body?.innerText || '';
            if (/Something went wrong|Uncaught Error|ChunkLoadError/i.test(txt)) {
              return txt.slice(0, 240);
            }
            return '';
          })
          .catch(() => '');
        if (boundaryText) {
          throw new Error(`React error boundary rendered on page: ${boundaryText}`);
        }
      }

      const failures: string[] = [];
      if (failOnPageError && pageErrors.length > 0) {
        failures.push(`Uncaught pageerror(s):\n  - ${pageErrors.join('\n  - ')}`);
      }
      if (failOnHttp5xx && http5xx.length > 0) {
        failures.push(`HTTP >= 500 response(s):\n  - ${http5xx.join('\n  - ')}`);
      }
      if (failOnConsoleError && consoleErrors.length > 0) {
        failures.push(`Console error(s):\n  - ${consoleErrors.join('\n  - ')}`);
      }
      if (failures.length > 0) {
        throw new Error(`QA runtime trap failure:\n${failures.join('\n')}`);
      }
    },
  };
}

export interface QAHelper {
  env: QAEnvManifest;
  actor(key?: QAActorKey): Promise<TestActor>;
  portalURL(app: UIAppTarget): string;
  loginViaUI(
    page: Page,
    portal: UIAppTarget | string,
    credsOrKey?: QAActorKey | QACredentialsInput,
    studio?: StudioController
  ): Promise<QACredentialsInput>;
  openPortalAs(
    portal: UIAppTarget,
    actorOrKey?: QAActorKey | TestActor,
    opts?: OpenPortalOptions
  ): Promise<PortalSession>;
  setOffline(sessionOrContext: PortalSession | BrowserContext, offline: boolean, traps?: RuntimeTrapHandle): Promise<void>;
  waitForSSE(page: Page, timeoutMs?: number): Promise<void>;
  waitForOutboxFlush(page: Page, timeoutMs?: number): Promise<void>;
  tabToAndActivate(page: Page, labelOrSelector: string, maxTabs?: number): Promise<void>;
  step(label: string, pauseAfterMs?: number): Promise<void>;
}

async function applyWorkspaceViaUI(page: Page, tenantCode: string, studio?: StudioController): Promise<void> {
  const pillInput = page.locator('input[placeholder="e.g. platform"]').first();
  if (!(await pillInput.isVisible({ timeout: 500 }).catch(() => false))) {
    const changeBtn = page
      .locator(
        'button[title="Edit workspace inline"], [title="Click to edit workspace inline"], button[title="Change workspace"], button:has-text("Change Workspace")'
      )
      .first();
    await changeBtn.waitFor({ state: 'visible', timeout: 5_000 });
    if (studio) {
      await studio.click(changeBtn, 150);
    } else {
      await changeBtn.click();
    }
  }

  await pillInput.waitFor({ state: 'visible', timeout: 5_000 });
  if (studio) {
    await studio.fill(pillInput, tenantCode, 150);
  } else {
    await pillInput.fill(tenantCode);
  }
  const applyBtn = page.locator('button[title="Apply workspace"]').first();
  if (await applyBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
    if (studio) {
      await studio.click(applyBtn, 200);
    } else {
      await applyBtn.click();
    }
  } else {
    await pillInput.press('Enter');
  }
  await pillInput.waitFor({ state: 'hidden', timeout: 5_000 }).catch(() => undefined);
}

export function createQAHelper(
  browser: Browser,
  env: QAEnvManifest,
  defaultStudio: StudioController,
  registeredTraps: Array<{ traps: RuntimeTrapHandle; page: Page }>,
  registeredContexts: BrowserContext[]
): QAHelper {
  return {
    env,
    async actor(key = 'admin') {
      return resolveActorByKey(env, key);
    },
    portalURL(app) {
      return resolvePortalBaseURL(app, env);
    },
    async loginViaUI(page, portal, credsOrKey = 'admin', studio = defaultStudio) {
      const creds: QACredentialsInput =
        typeof credsOrKey === 'string'
          ? await resolveActorByKey(env, credsOrKey)
          : credsOrKey;

      const targetURL = portal.startsWith('http')
        ? portal.replace(/\/+$/, '')
        : resolvePortalBaseURL(portal as UIAppTarget, env);

      await studio.step(`Open ${portal} login screen cleanly`);
      await page.goto(`${targetURL}/#/login`, { waitUntil: 'commit' });

      const emailInput = page
        .locator(
          '#samwad-desktop-email, #samwad-email-input, #customer-desktop-email, #customer-mobile-email, input[type="email"], input[placeholder*="company"], input[placeholder*="Mobile"], form input[type="text"]'
        )
        .first();
      await emailInput.waitFor({ state: 'visible', timeout: 20_000 });

      await studio.step(`Select workspace ${creds.tenantCode}`);
      await applyWorkspaceViaUI(page, creds.tenantCode, studio);

      await studio.step(`Enter credentials for ${creds.email}`);
      await studio.fill(emailInput, creds.email, 150);

      const continueBtn = page.locator('#customer-identify-continue-btn').first();
      if (await continueBtn.isVisible().catch(() => false)) {
        await studio.click(continueBtn, 250);
      }

      const passwordInput = page
        .locator(
          '#samwad-desktop-password, #samwad-password-input, #customer-desktop-password, #customer-mobile-password, input[type="password"]'
        )
        .first();
      await passwordInput.waitFor({ state: 'visible', timeout: 10_000 });
      await studio.fill(passwordInput, creds.password, 150);

      const submitBtn = page
        .locator(
          '#samwad-desktop-login-btn, #samwad-login-btn, #customer-desktop-login-btn, #customer-mobile-login-btn, form button[type="submit"]'
        )
        .first();
      await studio.step('Submit login form');
      await studio.click(submitBtn, 300);

      await page.waitForFunction(
        () =>
          Boolean(window.localStorage.getItem('token') || window.localStorage.getItem('auth_token')) &&
          (!window.location.hash.includes('/login') || !document.querySelector('input[type="password"]')),
        undefined,
        { timeout: 20_000 }
      );
      return creds;
    },
    async openPortalAs(portal, actorOrKey = 'admin', opts) {
      const actor =
        typeof actorOrKey === 'string'
          ? await resolveActorByKey(env, actorOrKey)
          : actorOrKey;
      const isMobile = opts?.viewport === 'mobile';
      const context = await browser.newContext({
        viewport: isMobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
        hasTouch: isMobile,
        isMobile,
        recordVideo:
          process.env.RECORD_VIDEO === 'true' || process.env.STUDIO === 'true'
            ? {
                dir: process.env.QA_VIDEO_DIR || 'test-results',
                size: isMobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
              }
            : undefined,
      });
      registeredContexts.push(context);
      blockApiMocking(context);

      await seedAuthContext(context, actor, {
        backendURL: env.backendURL,
        app: portal,
        branchCode: opts?.branchCode,
      });

      const page = await context.newPage();
      await page.addInitScript(() => {
        const NativeES = window.EventSource;
        if (typeof NativeES === 'function') {
          const PatchedES = function (this: any, url: string | URL, init?: EventSourceInit) {
            const es = new NativeES(url, init);
            es.addEventListener('open', () => {
              (window as any).__qaSSEConnected = true;
            });
            return es;
          } as unknown as typeof EventSource;
          PatchedES.prototype = NativeES.prototype;
          (PatchedES as any).CONNECTING = NativeES.CONNECTING;
          (PatchedES as any).OPEN = NativeES.OPEN;
          (PatchedES as any).CLOSED = NativeES.CLOSED;
          window.EventSource = PatchedES;
        }
      });
      await page.addLocatorHandler(
        page.locator('div[role="dialog"] button:has-text("Later")').first(),
        async (btn) => {
          await btn.click().catch(() => undefined);
        }
      );
      const traps = attachRuntimeTraps(page, opts?.traps);
      registeredTraps.push({ traps, page });

      const studio = createStudioController(page);
      await studio.injectCursor();

      const basePortalURL = (opts?.portalURL || resolvePortalBaseURL(portal, env)).replace(/\/+$/, '');
      const hash = opts?.landingHash || UI_APP_PROFILES[portal]?.landingHash || '/#/';
      await page.goto(`${basePortalURL}${hash.startsWith('/') ? hash : `/${hash}`}`, {
        waitUntil: 'commit',
      });

      let closed = false;
      return {
        context,
        page,
        actor,
        studio,
        traps,
        close: async () => {
          if (closed) return;
          closed = true;
          const ctxIdx = registeredContexts.indexOf(context);
          if (ctxIdx >= 0) registeredContexts.splice(ctxIdx, 1);
          const trapIdx = registeredTraps.findIndex((t) => t.page === page);
          if (trapIdx >= 0) registeredTraps.splice(trapIdx, 1);
          await traps.assertHealthy(page);
          await context.close();
        },
      };
    },
    async setOffline(sessionOrContext, offline, traps) {
      const ctx = 'context' in sessionOrContext ? sessionOrContext.context : sessionOrContext;
      const targetTraps = 'traps' in sessionOrContext ? sessionOrContext.traps : traps;
      if (targetTraps) {
        targetTraps.allowOfflineErrors(offline);
      }
      await ctx.setOffline(offline);
    },
    async waitForSSE(page, timeoutMs = 15_000) {
      await page.waitForFunction(
        () => {
          if ((window as any).__qaSSEConnected) return true;
          const perf = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
          return perf.some((e) => e.name.includes('/notifications/stream') || e.name.includes('/stream'));
        },
        undefined,
        { timeout: timeoutMs }
      ).catch(() => undefined);
    },
    async waitForOutboxFlush(page, timeoutMs = 15_000) {
      await page.waitForFunction(
        async () => {
          if (!window.indexedDB?.databases) return true;
          const dbs = await window.indexedDB.databases();
          const hasOutboxDb = dbs.some((d) => (d.name || '').toLowerCase().includes('samwad'));
          return hasOutboxDb;
        },
        undefined,
        { timeout: timeoutMs }
      );
    },
    async tabToAndActivate(page, labelOrSelector, maxTabs = 25) {
      for (let i = 0; i < maxTabs; i++) {
        const matches = await page.evaluate((target) => {
          const el = document.activeElement as HTMLElement | null;
          if (!el) return false;
          if (target.startsWith('#') || target.startsWith('.') || target.startsWith('[')) {
            return el.matches(target);
          }
          return (el.innerText || el.getAttribute('aria-label') || '').includes(target);
        }, labelOrSelector);
        if (matches) {
          await page.keyboard.press('Enter');
          return;
        }
        await page.keyboard.press('Tab');
      }
      throw new Error(`Keyboard navigation could not reach target ${labelOrSelector} within ${maxTabs} Tabs`);
    },
    async step(label, pauseAfterMs) {
      await defaultStudio.step(label, pauseAfterMs);
    },
  };
}

export const qaTest = base.extend<{
  studio: StudioController;
  qa: QAHelper;
  traps: RuntimeTrapHandle;
}>({
  studio: async ({ page }, use, testInfo) => {
    const controller = createStudioController(page);
    await controller.injectCursor();
    await use(controller);
    persistStudioSteps(controller, testInfo);
  },
  traps: async ({ page }, use) => {
    const handle = attachRuntimeTraps(page);
    await use(handle);
    await handle.assertHealthy(page);
  },
  qa: async ({ browser, studio, traps, page }, use, testInfo: TestInfo) => {
    const env = await loadOrProvisionEnv();
    const extraTraps: Array<{ traps: RuntimeTrapHandle; page: Page }> = [{ traps, page }];
    const extraContexts: BrowserContext[] = [];
    const helper = createQAHelper(browser, env, studio, extraTraps, extraContexts);
    await use(helper);

    for (const ctx of extraContexts) {
      await ctx.close().catch(() => undefined);
    }
    for (const item of extraTraps) {
      if (testInfo.status !== 'failed') {
        await item.traps.assertHealthy(item.page);
      }
    }
  },
});

export { expect };
