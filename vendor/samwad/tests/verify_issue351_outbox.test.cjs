const assert = require('assert');
const path = require('path');
const esbuild = require('esbuild');

console.log('--- Verifying Samwad Outbox Drain, Non-Blocking Retry & Idempotency (Issue #351) ---');

function createMockIndexedDB() {
  const dbs = new Map();

  function makeReq(executor) {
    const req = { result: undefined, error: null, onsuccess: null, onerror: null, onupgradeneeded: null };
    queueMicrotask(() => {
      try {
        executor(req);
      } catch (err) {
        req.error = err;
        if (req.onerror) req.onerror({ target: req });
      }
    });
    return req;
  }

  return {
    open(name) {
      const req = { result: undefined, error: null, onsuccess: null, onerror: null, onupgradeneeded: null };
      queueMicrotask(() => {
        let stores = dbs.get(name);
        const needsUpgrade = !stores;
        if (!stores) {
          stores = new Map();
          dbs.set(name, stores);
        }
        const keyPaths = { threads: 'id', messages: 'id', meta: 'key', outbox: 'tempId' };
        const db = {
          objectStoreNames: {
            contains: (s) => stores.has(s),
          },
          createObjectStore(s) {
            if (!stores.has(s)) stores.set(s, new Map());
            return { createIndex: () => {} };
          },
          transaction(storeNames) {
            const tx = { oncomplete: null, onerror: null, error: null };
            const finishTx = () => {
              queueMicrotask(() => {
                if (tx.oncomplete) tx.oncomplete();
              });
            };
            return {
              get oncomplete() { return tx.oncomplete; },
              set oncomplete(fn) { tx.oncomplete = fn; },
              get onerror() { return tx.onerror; },
              set onerror(fn) { tx.onerror = fn; },
              objectStore(storeName) {
                if (!stores.has(storeName)) stores.set(storeName, new Map());
                const map = stores.get(storeName);
                const keyField = keyPaths[storeName] || 'id';
                return {
                  put(val) {
                    const k = val[keyField];
                    map.set(k, JSON.parse(JSON.stringify(val)));
                    finishTx();
                    return makeReq((r) => { r.result = k; if (r.onsuccess) r.onsuccess({ target: r }); });
                  },
                  get(k) {
                    return makeReq((r) => { r.result = map.get(k); if (r.onsuccess) r.onsuccess({ target: r }); });
                  },
                  getAll() {
                    return makeReq((r) => { r.result = Array.from(map.values()); if (r.onsuccess) r.onsuccess({ target: r }); });
                  },
                  delete(k) {
                    map.delete(k);
                    finishTx();
                    return makeReq((r) => { if (r.onsuccess) r.onsuccess({ target: r }); });
                  },
                  clear() {
                    map.clear();
                    finishTx();
                    return makeReq((r) => { if (r.onsuccess) r.onsuccess({ target: r }); });
                  },
                  index() {
                    return {
                      openCursor() {
                        const vals = Array.from(map.values());
                        let i = 0;
                        const creq = { result: null, onsuccess: null, onerror: null };
                        const step = () => {
                          if (i < vals.length) {
                            creq.result = {
                              value: vals[i++],
                              continue: () => queueMicrotask(step),
                            };
                          } else {
                            creq.result = null;
                          }
                          if (creq.onsuccess) creq.onsuccess({ target: creq });
                        };
                        queueMicrotask(step);
                        return creq;
                      },
                    };
                  },
                };
              },
            };
          },
          close: () => {},
        };
        req.result = db;
        if (needsUpgrade && req.onupgradeneeded) req.onupgradeneeded({ target: req });
        if (req.onsuccess) req.onsuccess({ target: req });
      });
      return req;
    },
  };
}

const storage = new Map();
global.localStorage = {
  getItem: (k) => storage.get(k) || null,
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k),
  clear: () => storage.clear(),
};
Object.defineProperty(globalThis, 'navigator', {
  value: { onLine: true },
  configurable: true,
  writable: true,
});
global.window = {
  indexedDB: createMockIndexedDB(),
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => {},
};
global.indexedDB = global.window.indexedDB;

function loadTsModule(relPath) {
  const res = esbuild.buildSync({
    entryPoints: [path.resolve(__dirname, relPath)],
    bundle: true,
    format: 'cjs',
    platform: 'node',
    define: { 'import.meta.env': '{}' },
    write: false,
  });
  const mod = { exports: {} };
  const fn = new Function('module', 'exports', 'require', '__dirname', res.outputFiles[0].text);
  fn(mod, mod.exports, require, __dirname);
  return mod.exports;
}

const samwadStore = loadTsModule('../src/store/samwadStore.ts');
const mappers = loadTsModule('../src/utils/chatMessageMappers.ts');

async function run() {
  const events = [];
  const unsub = samwadStore.subscribeToSamwadDB((ev) => events.push(ev));

  // 1. Legacy #349 outbox item (no status/clientMsgId) drains with client_msg_id injected
  await samwadStore.queueOutboxMessage({
    tempId: 'temp-1764900001',
    conversationId: 'grp-legacy',
    endpoint: '/samwad/threads/grp-legacy/messages',
    payload: { text: 'Legacy 349 message', content: 'Legacy 349 message', type: 'text' },
    messageProps: {
      id: 'temp-1764900001',
      senderId: 'usr-1',
      senderName: 'Staff One',
      content: 'Legacy 349 message',
      timestamp: '12:00 PM',
      isSelf: true,
      status: 'pending',
    },
    createdAt: 1000,
  });

  const sentPayloads = [];
  const res1 = await samwadStore.flushOutbox(async (endpoint, payload) => {
    sentPayloads.push({ endpoint, payload });
    return {
      id: 'srv-msg-1',
      text: payload.text,
      sender_id: 'usr-1',
      sender_name: 'Staff One',
      client_msg_id: payload.client_msg_id,
      created_at: '2026-12-05T07:00:00Z',
    };
  });

  assert.strictEqual(res1.sent, 1);
  assert.strictEqual(res1.failed, 0);
  assert.strictEqual(sentPayloads[0].payload.client_msg_id, 'temp-1764900001');
  assert.strictEqual((await samwadStore.getPendingOutboxMessages()).length, 0);
  assert.ok(events.some((e) => e.type === 'OUTBOX_DELIVERED' && e.data?.realId === 'srv-msg-1'));
  console.log('1. Legacy #349 outbox record drained with client_msg_id & OUTBOX_DELIVERED');

  // 2. Head-of-line blocking immunity: 400 in Group A & 524 in Group B must NOT block Group A#2 or Group C
  const items = [
    { tempId: 'temp-a-bad', conversationId: 'grp-a', text: 'A bad 400', createdAt: 2000 },
    { tempId: 'temp-a-ok', conversationId: 'grp-a', text: 'A ok 200', createdAt: 2001 },
    { tempId: 'temp-b-524', conversationId: 'grp-b', text: 'B timeout 524', createdAt: 2002 },
    { tempId: 'temp-b-next', conversationId: 'grp-b', text: 'B ordered second', createdAt: 2003 },
    { tempId: 'temp-c-ok', conversationId: 'grp-c', text: 'C ok 200', createdAt: 2004 },
  ];
  for (const it of items) {
    await samwadStore.queueOutboxMessage({
      tempId: it.tempId,
      conversationId: it.conversationId,
      endpoint: `/samwad/threads/${it.conversationId}/messages`,
      payload: { text: it.text, content: it.text, type: 'text', client_msg_id: it.tempId },
      messageProps: {
        id: it.tempId,
        senderId: 'usr-1',
        senderName: 'Staff One',
        content: it.text,
        timestamp: '12:05 PM',
        isSelf: true,
        status: 'pending',
      },
      createdAt: it.createdAt,
    });
  }

  let failB = true;
  const attemptsOrder = [];
  const res2 = await samwadStore.flushOutbox(async (_ep, payload) => {
    attemptsOrder.push(payload.client_msg_id);
    if (payload.client_msg_id === 'temp-a-bad') {
      const err = new Error('Bad request');
      err.response = { status: 400, data: { error: { message: 'Invalid thread' } } };
      throw err;
    }
    if (payload.client_msg_id === 'temp-b-524' && failB) {
      const err = new Error('Gateway Timeout');
      err.response = { status: 524 };
      throw err;
    }
    return { id: `srv-${payload.client_msg_id}`, text: payload.text, client_msg_id: payload.client_msg_id };
  });

  assert.strictEqual(res2.sent, 2, 'Group A#2 and Group C must still succeed');
  assert.strictEqual(res2.failed, 2);
  assert.strictEqual(res2.skipped, 1, 'Group B#2 skipped to preserve Group B ordering');
  assert.deepStrictEqual(attemptsOrder, ['temp-a-bad', 'temp-a-ok', 'temp-b-524', 'temp-c-ok']);

  const summaryAfterErr = await samwadStore.getOutboxSummary();
  assert.deepStrictEqual(summaryAfterErr, { total: 3, pending: 2, failed: 1 });
  console.log('2. Non-blocking flush verified (400 failed isolated, 524 preserves per-conv order, other groups sent)');

  // 3. Non-forced tick respects backoff & skips failed; forced retry after recovery drains Group B in order
  const resBackoff = await samwadStore.flushOutbox(async () => ({ id: 'should-not-run' }), { forceAll: false });
  assert.strictEqual(resBackoff.sent, 0);
  assert.strictEqual(resBackoff.skipped, 3);

  failB = false;
  await samwadStore.retryFailedOutboxMessages('grp-b');
  const bOrder = [];
  const res3 = await samwadStore.flushOutbox(
    async (_ep, payload) => {
      bOrder.push(payload.client_msg_id);
      return { id: `srv-${payload.client_msg_id}`, text: payload.text, client_msg_id: payload.client_msg_id };
    },
    { forceAll: true, conversationId: 'grp-b' }
  );
  assert.strictEqual(res3.sent, 2);
  assert.deepStrictEqual(bOrder, ['temp-b-524', 'temp-b-next']);
  assert.strictEqual((await samwadStore.getOutboxSummary('grp-b')).total, 0);
  console.log('3. Backoff & forced recovery drain verified for Group B');

  // 4. Outbox visibility & client_msg_id dedup in mergeAndDeduplicateMessages
  const pendingOutboxProp = {
    id: 'temp-visible-1',
    senderId: 'usr-self',
    senderName: 'Staff One',
    content: 'Still waiting',
    timestamp: '12:10 PM',
    isSelf: true,
    status: 'pending',
    _createdAt: 5000,
  };
  const serverList = [
    {
      id: 'srv-old',
      senderId: 'usr-2',
      senderName: 'Colleague',
      content: 'Earlier msg',
      timestamp: '11:59 AM',
      isSelf: false,
      status: 'sent',
      _createdAt: 1000,
    },
  ];
  const mergedWithPending = mappers.mergeAndDeduplicateMessages([...serverList, pendingOutboxProp], [], 'grp-b');
  assert.strictEqual(mergedWithPending.length, 2);
  assert.strictEqual(mergedWithPending[1].status, 'pending');

  const mergedAfterConfirm = mappers.mergeAndDeduplicateMessages(
    [
      ...serverList,
      pendingOutboxProp,
      {
        id: 'srv-confirmed-1',
        senderId: 'usr-real-uuid',
        senderName: 'Staff One',
        content: 'Still waiting',
        timestamp: '12:10 PM',
        isSelf: true,
        status: 'sent',
        clientMsgId: 'temp-visible-1',
        _createdAt: 5001,
      },
    ],
    [],
    'grp-b'
  );
  assert.strictEqual(mergedAfterConfirm.length, 2);
  assert.strictEqual(mergedAfterConfirm[1].id, 'srv-confirmed-1');
  assert.strictEqual(mergedAfterConfirm[1].status, 'sent');
  console.log('4. Outbox UI persistence & clientMsgId deduplication verified');

  // 5. Legacy created_at preservation, active vs stale 'sending' gating, and per-message targeted retry
  const historicalTs = 1712000123000;
  const historicalIso = new Date(historicalTs).toISOString();
  await samwadStore.queueOutboxMessage({
    tempId: 'legacy-stuck-1',
    conversationId: 'grp-ts',
    endpoint: '/api/v1/samwad/messages',
    payload: { thread_id: 'grp-ts', text: 'Legacy stuck msg' }, // no created_at in legacy payload
    createdAt: historicalTs,
    messageProps: { id: 'legacy-stuck-1', content: 'Legacy stuck msg', status: 'pending' },
  });

  // Active in-flight 'sending' (< 15s) must NOT appear in summary or be flushed prematurely
  await samwadStore.queueOutboxMessage({
    tempId: 'inflight-fresh-1',
    conversationId: 'grp-inflight',
    endpoint: '/api/v1/samwad/messages',
    payload: { thread_id: 'grp-inflight', text: 'Fresh sending' },
    createdAt: Date.now(),
    messageProps: { id: 'inflight-fresh-1', content: 'Fresh sending', status: 'pending' },
  });
  await samwadStore.updateOutboxMessage({
    tempId: 'inflight-fresh-1',
    conversationId: 'grp-inflight',
    endpoint: '/api/v1/samwad/messages',
    payload: { thread_id: 'grp-inflight', text: 'Fresh sending' },
    createdAt: Date.now(),
    attempts: 0,
    status: 'sending',
    lastAttemptAt: Date.now(),
    messageProps: { id: 'inflight-fresh-1', content: 'Fresh sending', status: 'pending' },
  });

  // Stale 'sending' (> 15s, e.g. tab closed mid-request) MUST appear in summary and be flushed
  await samwadStore.queueOutboxMessage({
    tempId: 'inflight-stale-1',
    conversationId: 'grp-stale',
    endpoint: '/api/v1/samwad/messages',
    payload: { thread_id: 'grp-stale', text: 'Stale sending' },
    createdAt: historicalTs + 5000,
    messageProps: { id: 'inflight-stale-1', content: 'Stale sending', status: 'pending' },
  });
  await samwadStore.updateOutboxMessage({
    tempId: 'inflight-stale-1',
    conversationId: 'grp-stale',
    endpoint: '/api/v1/samwad/messages',
    payload: { thread_id: 'grp-stale', text: 'Stale sending' },
    createdAt: historicalTs + 5000,
    attempts: 0,
    status: 'sending',
    lastAttemptAt: Date.now() - 25000,
    messageProps: { id: 'inflight-stale-1', content: 'Stale sending', status: 'pending' },
  });

  const inflightSummary = await samwadStore.getOutboxSummary();
  assert.deepStrictEqual(inflightSummary, { total: 3, pending: 2, failed: 1 });
  assert.deepStrictEqual(await samwadStore.getOutboxSummary('grp-inflight'), { total: 0, pending: 0, failed: 0 });
  assert.deepStrictEqual(await samwadStore.getOutboxSummary('grp-stale'), { total: 1, pending: 1, failed: 0 });

  const step5Payloads = [];
  const res5 = await samwadStore.flushOutbox(
    async (_ep, payload) => {
      step5Payloads.push(payload);
      return { id: `srv-${payload.client_msg_id}`, client_msg_id: payload.client_msg_id };
    },
    { forceAll: false }
  );
  assert.strictEqual(res5.sent, 2);
  assert.strictEqual(res5.skipped, 2, 'Failed temp-a-bad + fresh in-flight sending item must both be skipped');

  const legacyPayload = step5Payloads.find((p) => p.text === 'Legacy stuck msg');
  assert.ok(legacyPayload, 'Legacy stuck msg should have been flushed');
  assert.strictEqual(legacyPayload.created_at, historicalIso, 'Original createdAt must be sent as created_at');

  // Targeted retryFailedOutboxMessages must reset only the specified tempId
  await samwadStore.queueOutboxMessage({
    tempId: 'retry-target-a',
    conversationId: 'grp-retry',
    endpoint: '/api/v1/samwad/messages',
    payload: { thread_id: 'grp-retry', text: 'Fail A' },
    createdAt: Date.now() - 2000,
    messageProps: { id: 'retry-target-a', content: 'Fail A', status: 'failed' },
  });
  await samwadStore.updateOutboxMessage({
    tempId: 'retry-target-a',
    conversationId: 'grp-retry',
    endpoint: '/api/v1/samwad/messages',
    payload: { thread_id: 'grp-retry', text: 'Fail A' },
    createdAt: Date.now() - 2000,
    status: 'failed',
    attempts: 5,
    lastError: 'Server error',
    messageProps: { id: 'retry-target-a', content: 'Fail A', status: 'failed' },
  });
  await samwadStore.queueOutboxMessage({
    tempId: 'retry-target-b',
    conversationId: 'grp-retry',
    endpoint: '/api/v1/samwad/messages',
    payload: { thread_id: 'grp-retry', text: 'Fail B' },
    createdAt: Date.now() - 1000,
    messageProps: { id: 'retry-target-b', content: 'Fail B', status: 'failed' },
  });
  await samwadStore.updateOutboxMessage({
    tempId: 'retry-target-b',
    conversationId: 'grp-retry',
    endpoint: '/api/v1/samwad/messages',
    payload: { thread_id: 'grp-retry', text: 'Fail B' },
    createdAt: Date.now() - 1000,
    status: 'failed',
    attempts: 5,
    lastError: 'Server error',
    messageProps: { id: 'retry-target-b', content: 'Fail B', status: 'failed' },
  });
  const targetedResetCount = await samwadStore.retryFailedOutboxMessages('grp-retry', 'retry-target-a');
  assert.strictEqual(targetedResetCount, 1);
  const retryPending = await samwadStore.getPendingOutboxMessages('grp-retry');
  assert.strictEqual(retryPending.find((m) => m.tempId === 'retry-target-a').status, 'pending');
  assert.strictEqual(retryPending.find((m) => m.tempId === 'retry-target-b').status, 'failed');
  console.log('5. Legacy created_at preservation, fresh/stale sending gating & targeted retry verified');

  unsub();
  console.log('✅ ALL ISSUE #351 OUTBOX VERIFICATIONS PASSED');
}

run().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
