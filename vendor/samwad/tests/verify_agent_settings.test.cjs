const assert = require('assert');
const path = require('path');
const esbuild = require('esbuild');

console.log('--- Verifying Real Production Samwad Agent Visibility Settings & A3PL Isolation (Issue #297) ---');

// Mock browser global environment
const store = new Map();
global.localStorage = {
  getItem: (k) => store.get(k) || null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};
global.window = {
  dispatchEvent: (ev) => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  CustomEvent: class CustomEvent {
    constructor(type, init) {
      this.type = type;
      this.detail = init?.detail;
    }
  },
};
global.CustomEvent = global.window.CustomEvent;

// Dynamically bundle and load the REAL production src/agents/registry.ts file
const res = esbuild.buildSync({
  entryPoints: [path.resolve(__dirname, '../src/agents/registry.ts')],
  bundle: true,
  format: 'cjs',
  platform: 'node',
  write: false,
});
const code = res.outputFiles[0].text;
const registryModule = { exports: {} };
const runner = new Function('module', 'exports', 'require', '__dirname', code);
runner(registryModule, registryModule.exports, require, __dirname);

const {
  getVisibleAgentIds,
  setVisibleAgentIds,
  isAllowedSamwadAgent,
  getAvailableAgentsMeta,
  getSamwadAgent,
} = registryModule.exports;

// 1. Default A3PL isolation check (Issue #297)
const a3plAgents = getVisibleAgentIds('a3pl');
console.log('1. Checking default visible agents for A3PL:', a3plAgents);
assert.deepStrictEqual(a3plAgents, ['stock', 'agent-stock'], 'A3PL must default only to Agent Stock');

// 2. Default for other tenant
const defaultAgents = getVisibleAgentIds('acme_pharma');
console.log('2. Checking default visible agents for other tenants (count):', defaultAgents.length);
assert.ok(defaultAgents.length > 2, 'Other tenants must have all agents enabled by default');
assert.ok(defaultAgents.includes('support'), 'Support agent must be enabled by default for other tenants');

// 3. Admin workspace context shadowing fix verification (Finding 2)
console.log('3. Validating active workspace priority over token tenant:');
global.localStorage.setItem('tenant_code', 'a3pl');
const resolvedFromStorage = getVisibleAgentIds(); // No param passed -> reads from localStorage
assert.deepStrictEqual(resolvedFromStorage, ['stock', 'agent-stock'], 'Must prioritize active workspace from localStorage');
global.localStorage.removeItem('tenant_code');

// 4. Whitelist resolution for A3PL
console.log('4. Validating individual agent visibility for A3PL:');
assert.strictEqual(isAllowedSamwadAgent('stock', 'a3pl'), true, 'Agent stock must be allowed in A3PL');
assert.strictEqual(isAllowedSamwadAgent('agent-stock', 'a3pl'), true, 'agent-stock must be allowed in A3PL');
assert.strictEqual(isAllowedSamwadAgent('support', 'a3pl'), false, 'Support agent must be HIDDEN in A3PL');
assert.strictEqual(isAllowedSamwadAgent('agent-support', 'a3pl'), false, 'agent-support must be HIDDEN in A3PL');
assert.strictEqual(isAllowedSamwadAgent('purchase', 'a3pl'), false, 'Purchase agent must be HIDDEN in A3PL');
assert.strictEqual(isAllowedSamwadAgent('subscriptions-manager', 'a3pl'), false, 'Subscriptions manager must be HIDDEN in A3PL');
assert.strictEqual(isAllowedSamwadAgent('business-profile-manager', 'a3pl'), false, 'Business profile manager must be HIDDEN in A3PL');
console.log('   ✓ Stock Agent: ALLOWED');
console.log('   ✓ Support, Purchase, Subscriptions, Profile Agents: HIDDEN');

// 5. Whitelist resolution for other tenant
console.log('5. Validating agent visibility for non-A3PL workspace:');
assert.strictEqual(isAllowedSamwadAgent('stock', 'standard_tenant'), true);
assert.strictEqual(isAllowedSamwadAgent('support', 'standard_tenant'), true);
assert.strictEqual(isAllowedSamwadAgent('purchase', 'standard_tenant'), true);
console.log('   ✓ All agents allowed for standard tenant');

// 6. Dynamic settings update
console.log('6. Testing dynamic settings toggle on real registry:');
setVisibleAgentIds(['stock', 'support'], 'a3pl');
assert.strictEqual(isAllowedSamwadAgent('stock', 'a3pl'), true);
assert.strictEqual(isAllowedSamwadAgent('support', 'a3pl'), true, 'Support should now be allowed after dynamic toggle');
assert.strictEqual(isAllowedSamwadAgent('purchase', 'a3pl'), false, 'Purchase should still be hidden');
console.log('   ✓ Settings toggle persisted and updated correctly');

// 7. Staff-scoped agents normalization & platform workspace checks (Issue #135)
console.log('7. Validating staff-scoped agents in platform workspace (Issue #135):');
assert.strictEqual(isAllowedSamwadAgent('agent-staff-subscriptions-manager', 'platform'), true, 'agent-staff-subscriptions-manager must be allowed in platform');
assert.strictEqual(isAllowedSamwadAgent('staff-subscriptions-manager', 'platform'), true, 'staff-subscriptions-manager must be allowed in platform');
assert.strictEqual(isAllowedSamwadAgent('subscriptions-manager', 'platform'), true, 'subscriptions-manager must be allowed in platform');
assert.strictEqual(isAllowedSamwadAgent('agent-subscriptions-manager', 'platform'), true, 'agent-subscriptions-manager must be allowed in platform');

assert.strictEqual(isAllowedSamwadAgent('agent-staff-business-profile-manager', 'platform'), true, 'agent-staff-business-profile-manager must be allowed in platform');
assert.strictEqual(isAllowedSamwadAgent('staff-business-profile-manager', 'platform'), true, 'staff-business-profile-manager must be allowed in platform');
assert.strictEqual(isAllowedSamwadAgent('business-profile-manager', 'platform'), true, 'business-profile-manager must be allowed in platform');
assert.strictEqual(isAllowedSamwadAgent('agent-business-profile-manager', 'platform'), true, 'agent-business-profile-manager must be allowed in platform');

// Ensure staff-scoped agents are still isolated from A3PL (Issue #297)
assert.strictEqual(isAllowedSamwadAgent('agent-staff-subscriptions-manager', 'a3pl'), false, 'agent-staff-subscriptions-manager must be hidden in A3PL');
assert.strictEqual(isAllowedSamwadAgent('staff-subscriptions-manager', 'a3pl'), false, 'staff-subscriptions-manager must be hidden in A3PL');
assert.strictEqual(isAllowedSamwadAgent('agent-staff-business-profile-manager', 'a3pl'), false, 'agent-staff-business-profile-manager must be hidden in A3PL');
assert.strictEqual(isAllowedSamwadAgent('staff-business-profile-manager', 'a3pl'), false, 'staff-business-profile-manager must be hidden in A3PL');

// Ensure customer self-service agents remain barred from Samwad operations environment
assert.strictEqual(isAllowedSamwadAgent('my-subscriptions', 'platform'), false, 'my-subscriptions must be barred in Samwad');
assert.strictEqual(isAllowedSamwadAgent('customer-subscriptions', 'platform'), false, 'customer-subscriptions must be barred in Samwad');
console.log('   ✓ Staff-scoped agents allowed in platform workspace across all ID formats');
console.log('   ✓ A3PL isolation preserved for staff-scoped agents');
console.log('   ✓ Customer self-service agents remain barred');

console.log('\n🎉 ALL SAMWAD REAL PRODUCTION REGISTRY TESTS PASSED SUCCESSFULLY! ✅');
