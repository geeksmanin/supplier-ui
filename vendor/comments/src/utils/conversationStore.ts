import { openEventStreamDB } from '@geeksman/core-ui';

// IndexedDB Conversation Store with Reactive Subscription & Cross-Tab BroadcastChannel
export interface DBConversation {
  id: string;
  name?: string;
  title?: string;
  description?: string;
  status?: string;
  payment_status?: string;
  ticket_type?: string;
  reference_type?: string;
  reference_id?: string;
  owner_id?: string;
  owner_name?: string;
  unread_count?: number;
  last_message?: string;
  last_message_time?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface DBMessage {
  id: string;
  conversation_id: string;
  sender_id?: string;
  sender_name?: string;
  content: string;
  images?: { url: string }[];
  attachments?: string[];
  created_at: string;
  status?: 'sending' | 'sent' | 'failed';
  parent_comment_id?: string;
  [key: string]: any;
}

export type DBMutationType =
  | 'CONVERSATION_UPSERTED'
  | 'CONVERSATION_DELETED'
  | 'MESSAGE_INSERTED'
  | 'MESSAGE_UPDATED'
  | 'MESSAGE_DELETED'
  | 'UNREAD_UPDATED'
  | 'BULK_SYNC';

export interface DBMutationEvent {
  type: DBMutationType;
  dbName: string;
  entityId?: string;
  data?: any;
}

const DB_VERSION = 1;
const subscribers = new Set<(event: DBMutationEvent) => void>();

let broadcastChannel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    broadcastChannel = new BroadcastChannel('geeksman_conversation_sync');
    broadcastChannel.onmessage = (e) => {
      if (e.data && e.data.type) {
        subscribers.forEach((cb) => {
          try {
            cb(e.data);
          } catch (err) {
            console.warn('Error in conversation subscriber:', err);
          }
        });
      }
    };
  } catch (err) {
    console.warn('Failed to initialize BroadcastChannel:', err);
  }
}

export function emitDBMutation(event: DBMutationEvent): void {
  // 1. Notify current tab subscribers
  subscribers.forEach((cb) => {
    try {
      cb(event);
    } catch (err) {
      console.warn('Error in conversation subscriber:', err);
    }
  });

  // 2. Broadcast to other open browser tabs
  if (broadcastChannel) {
    try {
      broadcastChannel.postMessage(event);
    } catch (err) {
      console.warn('Failed to broadcast DB mutation event:', err);
    }
  }
}

export function subscribeToDB(
  dbName: string,
  callback: (event: DBMutationEvent) => void
): () => void {
  const handler = (event: DBMutationEvent) => {
    if (event.dbName === dbName || !event.dbName) {
      callback(event);
    }
  };
  subscribers.add(handler);
  return () => {
    subscribers.delete(handler);
  };
}

export function openConversationDB(dbName: string = 'GeeksmanErpLocalStore'): Promise<IDBDatabase> {
  return openEventStreamDB();
}

export async function saveCachedConversations(
  conversations: DBConversation[],
  dbName: string,
  notify = true
): Promise<void> {
  try {
    const db = await openConversationDB(dbName);
    const tx = db.transaction('conversations', 'readwrite');
    const store = tx.objectStore('conversations');
    for (const c of conversations) {
      store.put(c);
    }
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    if (notify) {
      emitDBMutation({
        type: 'BULK_SYNC',
        dbName,
        data: conversations,
      });
    }
  } catch (e) {
    console.warn('Failed to save conversations to IndexedDB:', e);
  }
}

export async function upsertCachedConversation(
  conversation: DBConversation,
  dbName: string,
  notify = true
): Promise<void> {
  try {
    const db = await openConversationDB(dbName);
    const tx = db.transaction('conversations', 'readwrite');
    const store = tx.objectStore('conversations');
    store.put(conversation);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    if (notify) {
      emitDBMutation({
        type: 'CONVERSATION_UPSERTED',
        dbName,
        entityId: conversation.id,
        data: conversation,
      });
    }
  } catch (e) {
    console.warn('Failed to upsert conversation to IndexedDB:', e);
  }
}

export async function getCachedConversations(dbName: string): Promise<DBConversation[]> {
  try {
    const db = await openConversationDB(dbName);
    return new Promise((resolve, reject) => {
      const tx = db.transaction('conversations', 'readonly');
      const store = tx.objectStore('conversations');
      const request = store.getAll();
      request.onsuccess = () => {
        const results = (request.result || []) as DBConversation[];
        results.sort((a, b) => {
          const aTime = a.updated_at || a.created_at ? new Date(a.updated_at || a.created_at!).getTime() : 0;
          const bTime = b.updated_at || b.created_at ? new Date(b.updated_at || b.created_at!).getTime() : 0;
          return bTime - aTime;
        });
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.warn('Failed to get conversations from IndexedDB:', e);
    return [];
  }
}

export async function getCachedConversationById(
  id: string,
  dbName: string
): Promise<DBConversation | null> {
  try {
    const db = await openConversationDB(dbName);
    return new Promise((resolve, reject) => {
      const tx = db.transaction('conversations', 'readonly');
      const store = tx.objectStore('conversations');
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.warn('Failed to get conversation by id from IndexedDB:', e);
    return null;
  }
}

export async function deleteCachedConversation(
  id: string,
  dbName: string,
  notify = true
): Promise<void> {
  try {
    const db = await openConversationDB(dbName);
    const tx = db.transaction('conversations', 'readwrite');
    const store = tx.objectStore('conversations');
    store.delete(id);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    if (notify) {
      emitDBMutation({
        type: 'CONVERSATION_DELETED',
        dbName,
        entityId: id,
      });
    }
  } catch (e) {
    console.warn('Failed to delete conversation from IndexedDB:', e);
  }
}

export async function saveCachedMessages(
  messages: DBMessage[],
  dbName: string,
  notify = true
): Promise<void> {
  try {
    const db = await openConversationDB(dbName);
    const tx = db.transaction('messages', 'readwrite');
    const store = tx.objectStore('messages');
    for (const msg of messages) {
      store.put(msg);
    }
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    if (notify && messages.length > 0) {
      emitDBMutation({
        type: 'MESSAGE_UPDATED',
        dbName,
        entityId: messages[0].conversation_id,
        data: messages,
      });
    }
  } catch (e) {
    console.warn('Failed to save messages to IndexedDB:', e);
  }
}

export async function insertCachedMessage(
  message: DBMessage,
  dbName: string,
  notify = true
): Promise<void> {
  try {
    const db = await openConversationDB(dbName);
    const tx = db.transaction('messages', 'readwrite');
    const store = tx.objectStore('messages');
    store.put(message);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    if (notify) {
      emitDBMutation({
        type: 'MESSAGE_INSERTED',
        dbName,
        entityId: message.conversation_id,
        data: message,
      });
    }
  } catch (e) {
    console.warn('Failed to insert message into IndexedDB:', e);
  }
}

export async function getCachedMessages(
  conversationId: string,
  dbName: string
): Promise<DBMessage[]> {
  try {
    const db = await openConversationDB(dbName);
    return new Promise((resolve, reject) => {
      const tx = db.transaction('messages', 'readonly');
      const store = tx.objectStore('messages');
      const index = store.index('conversation_id');
      const request = index.getAll(IDBKeyRange.only(conversationId));
      request.onsuccess = () => {
        const sorted = (request.result || []).sort((a: any, b: any) => {
          const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
          const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
          return aTime - bTime;
        });
        resolve(sorted);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.warn('Failed to get cached messages from IndexedDB:', e);
    return [];
  }
}
