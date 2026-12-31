const assert = require('assert');
const path = require('path');
const esbuild = require('esbuild');

console.log('=== Verifying Issue #313: Samwad Mobile & Desktop Real-Time Message Deletion Sync ===');

// Mock IndexedDB and window environment for Node execution
const mockStore = new Map();

const mockIDB = {
  transaction: () => {
    const tx = {
      oncomplete: null,
      onerror: null,
      objectStore: () => ({
        get: (id) => ({
          set onsuccess(cb) {
            setTimeout(() => cb({ target: { result: mockStore.get(String(id)) } }), 0);
          },
        }),
        delete: (id) => {
          mockStore.delete(String(id));
          setTimeout(() => {
            if (tx.oncomplete) tx.oncomplete();
          }, 0);
          return {
            set onsuccess(cb) {
              setTimeout(() => cb({ target: {} }), 0);
            },
            set onerror(cb) {},
          };
        },
        put: (val) => {
          mockStore.set(String(val.id), val);
          setTimeout(() => {
            if (tx.oncomplete) tx.oncomplete();
          }, 0);
          return {
            set onsuccess(cb) {
              setTimeout(() => cb({ target: {} }), 0);
            },
            set onerror(cb) {},
          };
        },
        index: () => ({
          getAll: () => {
            const req = {
              result: null,
              set onsuccess(cb) {
                const arr = Array.from(mockStore.values());
                req.result = arr;
                setTimeout(() => cb({ target: req }), 0);
              },
            };
            return req;
          },
        }),
      }),
    };
    return tx;
  },
};

global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => {},
  indexedDB: {
    open: () => {
      const req = {
        result: mockIDB,
        set onsuccess(cb) {
          setTimeout(() => cb({ target: req }), 0);
        },
        set onupgradeneeded(cb) {},
        set onerror(cb) {},
      };
      return req;
    },
  },
};
global.indexedDB = global.window.indexedDB;
global.IDBKeyRange = { only: (val) => val };

const mockPlugin = {
  name: 'mock-imports',
  setup(build) {
    build.onResolve({ filter: /^@geeksman\// }, args => {
      return { path: args.path, namespace: 'mock-ns' };
    });
    build.onLoad({ filter: /.*/, namespace: 'mock-ns' }, () => {
      return {
        contents: `
          export const getCurrentUser = () => ({ id: 'test-user', name: 'Tester' });
          export const apiClient = { get: async () => ({ data: [] }), post: async () => ({ data: {} }) };
          export const useTenantUsers = () => ({ users: [] });
          export const requestSamwadThreads = async () => [];
          export const requestActiveThreadIDs = async () => [];
        `,
        loader: 'js',
      };
    });
  },
};

(async () => {
  // Bundle a unified entry that exports both consumer and samwadStore to share singleton state
  console.log('Bundling test harness with esbuild...');
  const harnessBundle = await esbuild.build({
    stdin: {
      contents: `
        export { handleSamwadNotificationEvent } from './src/consumer';
        export { deleteCachedMessage, subscribeToSamwadDB, saveCachedMessages } from './src/store/samwadStore';
      `,
      resolveDir: path.resolve(__dirname, '..'),
      loader: 'ts',
    },
    bundle: true,
    format: 'cjs',
    platform: 'node',
    write: false,
    plugins: [mockPlugin],
    external: ['react', 'react-dom'],
  });

  const harnessMod = { exports: {} };
  new Function('module', 'exports', 'require', '__dirname', harnessBundle.outputFiles[0].text)(
    harnessMod,
    harnessMod.exports,
    require,
    path.resolve(__dirname, '..')
  );

  const { handleSamwadNotificationEvent, deleteCachedMessage, subscribeToSamwadDB, saveCachedMessages } = harnessMod.exports;
  assert.strictEqual(typeof handleSamwadNotificationEvent, 'function', 'handleSamwadNotificationEvent must be exported');
  assert.strictEqual(typeof deleteCachedMessage, 'function', 'deleteCachedMessage must be exported');
  assert.strictEqual(typeof subscribeToSamwadDB, 'function', 'subscribeToSamwadDB must be exported');
  assert.strictEqual(typeof saveCachedMessages, 'function', 'saveCachedMessages must be exported');
  console.log('✅ Test 1 Passed: Modules bundled and exported correctly.');

  // Test 2: Verify deleteCachedMessage emits MESSAGE_DELETED
  console.log('Test 2: Verifying deleteCachedMessage & subscribeToSamwadDB...');
  let receivedMutation = null;
  const unsubscribe = subscribeToSamwadDB((event) => {
    receivedMutation = event;
  });

  await deleteCachedMessage('msg-target-777');
  assert.ok(receivedMutation, 'Subscriber must receive mutation event');
  assert.strictEqual(receivedMutation.type, 'MESSAGE_DELETED', 'DB subscriber must receive MESSAGE_DELETED event');
  assert.strictEqual(receivedMutation.entityId, 'msg-target-777', 'DB subscriber must receive target message ID');
  unsubscribe();
  console.log('✅ Test 2 Passed: deleteCachedMessage emits MESSAGE_DELETED event to subscribers.');

  // Test 3: Verify incoming silent_sync notification triggers message deletion sync
  console.log('Test 3: Verifying full event consumption flow for message deletion...');
  let notificationDeletedId = null;
  subscribeToSamwadDB((event) => {
    if (event.type === 'MESSAGE_DELETED') {
      notificationDeletedId = event.entityId;
    }
  });

  const sseNotification = {
    type: 'silent_sync',
    metadata: JSON.stringify({
      event_type: 'samwad_message_deleted',
      action: 'message_deleted',
      message_id: 'msg-remote-desktop-888',
      id: 'msg-remote-desktop-888',
      thread_id: 'thread-test-123',
      silent_sync: true,
      module: 'samwad',
    }),
  };

  handleSamwadNotificationEvent(sseNotification);
  // Wait a tick for async IndexedDB resolution
  await new Promise(r => setTimeout(r, 50));
  assert.strictEqual(
    notificationDeletedId,
    'msg-remote-desktop-888',
    'Notification event must trigger deleteCachedMessage and notify subscribers with deleted ID'
  );
  console.log('✅ Test 3 Passed: Incoming silent_sync notification triggers message deletion sync.');

  // Test 4: Verify cache reconciliation on fetch prunes deleted messages from local store
  console.log('Test 4: Verifying saveCachedMessages cache reconciliation...');
  mockStore.set('msg-stale-remote-deleted', {
    id: 'msg-stale-remote-deleted',
    conversation_id: 'reconcile-thread-99',
    content: 'Stale message deleted on other device',
  });
  mockStore.set('msg-persisted-live', {
    id: 'msg-persisted-live',
    conversation_id: 'reconcile-thread-99',
    content: 'Live message still present',
  });

  let reconciledDeletedId = null;
  subscribeToSamwadDB((event) => {
    if (event.type === 'MESSAGE_DELETED') {
      reconciledDeletedId = event.entityId;
    }
  });

  // Incoming fresh messages from server (only msg-persisted-live remains)
  const incomingMessages = [
    {
      id: 'msg-persisted-live',
      conversation_id: 'reconcile-thread-99',
      content: 'Live message still present',
    },
  ];

  await saveCachedMessages('reconcile-thread-99', incomingMessages, true, true);
  await new Promise(r => setTimeout(r, 50));

  assert.strictEqual(
    mockStore.has('msg-stale-remote-deleted'),
    false,
    'Stale deleted message must be purged from local cache during reconciliation'
  );
  assert.strictEqual(
    mockStore.has('msg-persisted-live'),
    true,
    'Valid server message must remain in cache'
  );
  assert.strictEqual(
    reconciledDeletedId,
    'msg-stale-remote-deleted',
    'Reconcile must notify subscribers to remove purged message from state'
  );
  console.log('✅ Test 4 Passed: Cache reconciliation successfully purges remotely deleted messages.');

  console.log('🎉 All Issue #313 client-side message deletion verification checks PASSED!');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
