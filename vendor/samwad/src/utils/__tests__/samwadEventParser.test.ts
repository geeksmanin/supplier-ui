import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSamwadNotificationEvent, stripKnownChannelPrefix } from '../samwadEventParser.ts';

test('stripKnownChannelPrefix removes all UI channel prefixes consistently', () => {
  assert.equal(stripKnownChannelPrefix('room-abc'), 'abc');
  assert.equal(stripKnownChannelPrefix('thr-abc'), 'abc');
  assert.equal(stripKnownChannelPrefix('tkt-123'), '123');
  assert.equal(stripKnownChannelPrefix('ticket-123'), '123');
});

test('parseSamwadNotificationEvent parses standardized thread and thread_message CRUD metadata', () => {
  const createdThr = parseSamwadNotificationEvent({
    type: 'silent_sync',
    link: '/samwad/threads/room-t1',
    metadata: JSON.stringify({
      entity: 'thread',
      event_action: 'create',
      canonical_event: 'samwad.thread.created',
      thread_id: 't1',
      title: 'Ops Group',
    }),
  });
  assert.equal(createdThr.entity, 'thread');
  assert.equal(createdThr.action, 'create');
  assert.equal(createdThr.cleanThreadId, 't1');
  assert.equal(createdThr.isNonMessageLifecycle, true);

  const deletedThr = parseSamwadNotificationEvent({
    type: 'silent_sync',
    metadata: {
      entity: 'thread',
      event_action: 'delete',
      canonical_event: 'samwad.thread.deleted',
      thread_id: 'room-t2',
    },
  });
  assert.equal(deletedThr.entity, 'thread');
  assert.equal(deletedThr.action, 'delete');
  assert.equal(deletedThr.cleanThreadId, 't2');
  assert.equal(deletedThr.isNonMessageLifecycle, true);

  const deletedMsg = parseSamwadNotificationEvent({
    type: 'silent_sync',
    metadata: JSON.stringify({
      entity: 'thread_message',
      event_action: 'delete',
      canonical_event: 'samwad.message.deleted',
      action: 'message_deleted',
      thread_id: 't3',
      message_id: 'm-99',
    }),
  });
  assert.equal(deletedMsg.entity, 'thread_message');
  assert.equal(deletedMsg.action, 'delete');
  assert.equal(deletedMsg.cleanThreadId, 't3');
  assert.equal(deletedMsg.messageId, 'm-99');
  assert.equal(deletedMsg.isNonMessageLifecycle, true);

  const createdMsg = parseSamwadNotificationEvent({
    type: 'samwad_message',
    metadata: JSON.stringify({
      entity: 'thread_message',
      event_action: 'create',
      canonical_event: 'samwad.message.created',
      thread_id: 't4',
      message_id: 'm-100',
      content: 'Hello team',
    }),
  });
  assert.equal(createdMsg.entity, 'thread_message');
  assert.equal(createdMsg.action, 'create');
  assert.equal(createdMsg.isNonMessageLifecycle, false);
});

test('parseSamwadNotificationEvent falls back cleanly to legacy aliases', () => {
  const legacyUpd = parseSamwadNotificationEvent({
    type: 'thread_updated',
    metadata: { conversation_id: 'room-t9', title: 'Renamed Group' },
  });
  assert.equal(legacyUpd.entity, 'thread');
  assert.equal(legacyUpd.action, 'update');
  assert.equal(legacyUpd.cleanThreadId, 't9');
  assert.equal(legacyUpd.isNonMessageLifecycle, true);

  const legacyRead = parseSamwadNotificationEvent({
    type: 'samwad_thread_read',
    metadata: { thread_id: 'thr-r1' },
  });
  assert.equal(legacyRead.action, 'read');
  assert.equal(legacyRead.cleanThreadId, 'r1');
  assert.equal(legacyRead.isNonMessageLifecycle, true);
});
