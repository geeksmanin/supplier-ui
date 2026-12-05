import test from 'node:test';
import assert from 'node:assert/strict';
import { ReadReceiptBatcher, normalizeReadEntityId } from '../src/eventstream/readReceiptBatcher.ts';

test('normalizeReadEntityId strips known Samwad prefixes cleanly', () => {
  assert.equal(normalizeReadEntityId('room-abc-123'), 'abc-123');
  assert.equal(normalizeReadEntityId('tkt-456'), '456');
  assert.equal(normalizeReadEntityId('ticket-789'), '789');
  assert.equal(normalizeReadEntityId('thr-001'), '001');
  assert.equal(normalizeReadEntityId('  ord-xyz  '), 'xyz');
});

test('ReadReceiptBatcher coalesces burst notifications & enforces 10s cooldown', async () => {
  const calls: Array<{ url: string; payload: any }> = [];
  const batcher = new ReadReceiptBatcher({
    apiClient: {
      post: async (url: string, data: any) => {
        calls.push({ url, payload: data });
        return { data: { ok: true } };
      },
    },
    debounceMs: 30,
    entityCooldownMs: 5000,
    maxBatchSize: 100,
  });

  // Burst enqueue same thread with prefixes + multiple IDs
  assert.equal(batcher.enqueue({ ids: ['n1', 'n2'], entityIds: ['room-thr-A'] }), true);
  assert.equal(batcher.enqueue({ ids: ['n2', 'n3'], entityIds: ['thr-thr-A'] }), true);

  await new Promise((r) => setTimeout(r, 80));

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, '/read-batch');
  assert.deepEqual(calls[0].payload.ids, ['n1', 'n2', 'n3']);
  assert.deepEqual(calls[0].payload.entity_ids, ['thr-A']);

  // Replay within cooldown window must NOT trigger another API call
  assert.equal(batcher.enqueue({ ids: ['n1'], entityIds: ['room-thr-A'] }), false);
  await batcher.flush();
  assert.equal(calls.length, 1);

  batcher.dispose();
});

test('ReadReceiptBatcher chunks bursts exceeding maxBatchSize and requeues on transient 500', async () => {
  const calls: any[] = [];
  let shouldFail = true;
  const batcher = new ReadReceiptBatcher({
    apiClient: {
      post: async (_url: string, data: any) => {
        calls.push(data);
        if (shouldFail) {
          shouldFail = false;
          const err: any = new Error('temporary 500');
          err.response = { status: 500 };
          throw err;
        }
        return { data: { ok: true } };
      },
    },
    debounceMs: 10,
    entityCooldownMs: 1000,
    maxBatchSize: 2,
  });

  batcher.enqueue({ ids: ['a', 'b', 'c'] });
  await batcher.flush();
  // Chunk 1 [a,b] failed 500 & re-queued; chunk 2 [c] succeeded; await flush() drained re-queued [a,b]
  assert.equal(calls.length, 3);
  assert.deepEqual(calls[0].ids, ['a', 'b']);
  assert.deepEqual(calls[1].ids, ['c']);
  assert.deepEqual(calls[2].ids, ['a', 'b']);

  batcher.dispose();
});
