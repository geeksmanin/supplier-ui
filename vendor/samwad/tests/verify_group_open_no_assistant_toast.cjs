const assert = require('assert');
const path = require('path');
const esbuild = require('esbuild');

console.log('--- Issue #304: Verifying Non-Agent Group Channels Do Not Trigger Assistant Workspace Guard ---');

process.on('unhandledRejection', () => {});
const origError = console.error;
console.error = (...args) => {
  if (typeof args[0] === 'string' && args[0].includes('IndexedDB')) return;
  origError(...args);
};

// Mock browser global environment
global.document = {
  addEventListener: () => {},
  removeEventListener: () => {},
};
global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
};
global.sessionStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
};
global.localStorage = {
  getItem: (k) => {
    if (k === 'tenant_code' || k === 'workspace_code') return 'a3pl';
    return null;
  },
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
};
global.indexedDB = {
  open: () => ({
    onupgradeneeded: null,
    onsuccess: null,
    onerror: null,
  }),
};

// Bundle src/hooks/useAgentRoom.ts with esbuild
const res = esbuild.buildSync({
  entryPoints: [path.resolve(__dirname, '../src/hooks/useAgentRoom.ts')],
  bundle: true,
  format: 'cjs',
  platform: 'node',
  external: ['react', 'react-dom', 'react-router-dom', '@geeksman/core-ui', '@geeksman/comments'],
  write: false,
});

function createAgentRoomInstance(overrideAgentId, routeParams = {}) {
  const toastTriggered = [];
  const navTriggered = [];

  const mockReact = {
    useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
    useEffect: (fn, deps) => fn(),
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
    useRef: (init) => ({ current: init }),
  };

  const mockRouter = {
    useNavigate: () => (url, opts) => navTriggered.push({ url, opts }),
    useParams: () => routeParams,
  };

  let realCoreUi = {};
  try {
    realCoreUi = require('@geeksman/core-ui');
  } catch {}

  const mockCoreUi = {
    ...realCoreUi,
    getAgent: (id) => realCoreUi.getAgent?.(id),
    getAllAgents: () => realCoreUi.getAllAgents?.() || [],
    registerAgent: (ag) => realCoreUi.registerAgent?.(ag),
    isAgentForApp: (ag, app) => realCoreUi.isAgentForApp?.(ag, app) ?? false,
    useToast: () => ({
      showToast: (msg, type) => toastTriggered.push({ msg, type }),
    }),
    getCurrentUser: () => ({
      userId: 'usr-tester-304',
      tenantCode: 'a3pl',
      userEmail: 'tester@ajitpharma.com',
      userName: 'Ajit Pharma Tester',
    }),
    apiClient: {
      get: async () => ({ data: { data: [] } }),
      post: async () => ({ data: { data: {} } }),
    },
    useTenantUsers: () => ({ fetchUsers: async () => [] }),
    isMessageFromSelf: () => false,
    preloadMediaBatch: () => {},
    preloadMediaUrl: () => {},
  };

  const mockRequire = (id) => {
    if (id === 'react') return mockReact;
    if (id === 'react-router-dom') return mockRouter;
    if (id === '@geeksman/core-ui') return mockCoreUi;
    return {};
  };

  const mod = { exports: {} };
  const fn = new Function('module', 'exports', 'require', '__dirname', res.outputFiles[0].text);
  fn(mod, mod.exports, mockRequire, __dirname);

  const hookResult = mod.exports.useAgentRoom(overrideAgentId);
  return { hookResult, toastTriggered, navTriggered };
}

// =========================================================================
// TEST 1: Opening a regular Group Channel (e.g. thr-1795094436524201000_grp1)
// =========================================================================
console.log('1. Testing opening a regular group channel: "thr-1795094436524201000_grp1"...');
const groupRun = createAgentRoomInstance('thr-1795094436524201000_grp1');
console.log('   Toast count for group channel:', groupRun.toastTriggered.length);
if (groupRun.toastTriggered.length > 0) {
  console.log('   Toast message triggered:', groupRun.toastTriggered[0]?.msg);
}

assert.strictEqual(
  groupRun.toastTriggered.length,
  0,
  `Expected 0 toasts for group channel, but got ${groupRun.toastTriggered.length}: "${groupRun.toastTriggered[0]?.msg}"`
);
assert.strictEqual(
  groupRun.navTriggered.length,
  0,
  `Expected 0 navigation redirects for group channel, but got ${groupRun.navTriggered.length} to "${groupRun.navTriggered[0]?.url}"`
);
console.log('   ✓ Group channel opened cleanly without false assistant warning toast or redirect');

// =========================================================================
// TEST 2: Desktop layout with undefined (no agent selected)
// =========================================================================
console.log('2. Testing Desktop layout when no agent is selected (undefined)...');
const undefinedRun = createAgentRoomInstance(undefined);
assert.strictEqual(
  undefinedRun.toastTriggered.length,
  0,
  'Undefined agent override must never trigger assistant toast'
);
assert.strictEqual(
  undefinedRun.navTriggered.length,
  0,
  'Undefined agent override must never trigger navigation redirect'
);
console.log('   ✓ Undefined agent override handled safely with 0 toasts');

// =========================================================================
// TEST 3: Legitimate Stock Agent in A3PL (allowed)
// =========================================================================
console.log('3. Testing allowed Stock Agent in A3PL workspace ("agent-stock")...');
const stockRun = createAgentRoomInstance('agent-stock');
assert.strictEqual(
  stockRun.toastTriggered.length,
  0,
  'Agent stock is allowed in A3PL and must not trigger warning toast'
);
console.log('   ✓ Agent stock allowed without warning');

// =========================================================================
// TEST 4: Disallowed Support Agent in A3PL (should warn)
// =========================================================================
console.log('4. Testing disallowed Support Agent in A3PL workspace ("agent-support")...');
const supportRun = createAgentRoomInstance('agent-support');
assert.strictEqual(
  supportRun.toastTriggered.length,
  1,
  'Disallowed agent in A3PL must trigger warning toast'
);
assert.strictEqual(
  supportRun.toastTriggered[0].msg,
  'This assistant is not enabled for your workspace'
);
console.log('   ✓ Disallowed agent correctly triggers warning toast');

// =========================================================================
// TEST 5: Disallowed Agent on dedicated route (/agents/:id) in A3PL (should warn + redirect)
// =========================================================================
console.log('5. Testing disallowed Agent on dedicated route (/agents/support)...');
const routeRun = createAgentRoomInstance(undefined, { id: 'support' });
assert.strictEqual(
  routeRun.toastTriggered.length,
  1,
  'Route-based disallowed agent must trigger warning toast'
);
assert.strictEqual(
  routeRun.navTriggered.length,
  1,
  'Route-based disallowed agent must redirect to /?tab=chats'
);
assert.strictEqual(routeRun.navTriggered[0].url, '/?tab=chats');
console.log('   ✓ Route-based disallowed agent redirected cleanly to /?tab=chats');

console.log('\n🎉 ALL ISSUE #304 REPRODUCTION/VERIFICATION CHECKS PASSED! ✅');
