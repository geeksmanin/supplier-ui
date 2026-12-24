import { useState, useEffect, useRef, useCallback } from 'react';
import { openEventStreamDB } from '@geeksman/core-ui';
import { TableData } from '../types/table';

export interface ComposeDraftPayload {
  text: string;
  tableData: TableData | null;
}

const DRAFT_STORE_NAME = 'chat_drafts';
const memoryDrafts = new Map<string, ComposeDraftPayload>();

export function buildDraftKey(channelId: string, userId?: string): string {
  if (!channelId) return '';
  return `wa_draft:${userId || 'anon'}:${channelId}`;
}

export function normalizeDraft(text: string, tableData: TableData | null): ComposeDraftPayload | null {
  const hasText = text.trim().length > 0;
  if (!hasText && !tableData) return null;
  return { text, tableData };
}

export function getCachedComposeDraft(channelId: string, userId?: string): ComposeDraftPayload | null {
  const key = buildDraftKey(channelId, userId);
  return key ? (memoryDrafts.get(key) ?? null) : null;
}

export function setCachedComposeDraft(
  channelId: string,
  userId: string | undefined,
  text: string,
  tableData: TableData | null = null
): ComposeDraftPayload | null {
  const key = buildDraftKey(channelId, userId);
  if (!key) return null;
  const normalized = normalizeDraft(text, tableData);
  if (normalized) {
    memoryDrafts.set(key, normalized);
  } else {
    memoryDrafts.delete(key);
  }
  return normalized;
}

async function readDraftFromIDB(draftKey: string): Promise<ComposeDraftPayload | null> {
  if (!draftKey) return null;
  try {
    const db = await openEventStreamDB();
    if (!db.objectStoreNames.contains(DRAFT_STORE_NAME)) return null;
    return await new Promise<ComposeDraftPayload | null>((resolve) => {
      const tx = db.transaction(DRAFT_STORE_NAME, 'readonly');
      const req = tx.objectStore(DRAFT_STORE_NAME).get(draftKey);
      req.onsuccess = () => {
        const res = req.result;
        if (!res) {
          resolve(null);
          return;
        }
        resolve(normalizeDraft(typeof res.text === 'string' ? res.text : '', res.tableData || null));
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function writeDraftToIDB(draftKey: string, payload: ComposeDraftPayload | null): Promise<void> {
  if (!draftKey) return;
  try {
    const db = await openEventStreamDB();
    if (!db.objectStoreNames.contains(DRAFT_STORE_NAME)) return;
    const tx = db.transaction(DRAFT_STORE_NAME, 'readwrite');
    const store = tx.objectStore(DRAFT_STORE_NAME);
    if (!payload) {
      store.delete(draftKey);
    } else {
      store.put({
        conversationId: draftKey,
        text: payload.text,
        tableData: payload.tableData || null,
        updatedAt: Date.now(),
      });
    }
  } catch {
    // IndexedDB unavailable (private mode / SSR); in-memory cache still isolates drafts per channel.
  }
}

/**
 * Isolates and persists unsent compose box drafts per user and channelId,
 * backed by a synchronous in-memory map and IndexedDB chat_drafts store.
 */
export function useWhatsAppComposeDraft(channelId: string, userId?: string) {
  const draftKey = buildDraftKey(channelId, userId);
  const initialDraft = draftKey ? memoryDrafts.get(draftKey) : undefined;

  const [inputText, setInputTextState] = useState<string>(() => initialDraft?.text ?? '');
  const [draftTableData, setDraftTableDataState] = useState<TableData | null>(
    () => initialDraft?.tableData ?? null
  );

  const latestTextRef = useRef<string>(inputText);
  const latestTableRef = useRef<TableData | null>(draftTableData);
  const hasLocalEditRef = useRef<boolean>(false);

  useEffect(() => {
    hasLocalEditRef.current = false;
    const cached = draftKey ? memoryDrafts.get(draftKey) : undefined;
    const nextText = cached?.text ?? '';
    const nextTable = cached?.tableData ?? null;
    latestTextRef.current = nextText;
    latestTableRef.current = nextTable;
    setInputTextState(nextText);
    setDraftTableDataState(nextTable);

    if (!draftKey || cached) return;

    let active = true;
    readDraftFromIDB(draftKey).then((stored) => {
      if (!active || hasLocalEditRef.current || !stored) return;
      memoryDrafts.set(draftKey, stored);
      latestTextRef.current = stored.text;
      latestTableRef.current = stored.tableData;
      setInputTextState(stored.text);
      setDraftTableDataState(stored.tableData);
    });

    return () => {
      active = false;
    };
  }, [draftKey]);

  const persistSnapshot = useCallback(
    (nextText: string, nextTable: TableData | null) => {
      if (!draftKey) return;
      const normalized = setCachedComposeDraft(channelId, userId, nextText, nextTable);
      writeDraftToIDB(draftKey, normalized);
    },
    [draftKey, channelId, userId]
  );

  const setInputText = useCallback(
    (next: string | ((prev: string) => string)) => {
      hasLocalEditRef.current = true;
      const resolved = typeof next === 'function' ? next(latestTextRef.current) : next;
      latestTextRef.current = resolved;
      setInputTextState(resolved);
      persistSnapshot(resolved, latestTableRef.current);
    },
    [persistSnapshot]
  );

  const setDraftTableData = useCallback(
    (next: TableData | null | ((prev: TableData | null) => TableData | null)) => {
      hasLocalEditRef.current = true;
      const resolved = typeof next === 'function' ? next(latestTableRef.current) : next;
      latestTableRef.current = resolved;
      setDraftTableDataState(resolved);
      persistSnapshot(latestTextRef.current, resolved);
    },
    [persistSnapshot]
  );

  const clearDraft = useCallback(() => {
    hasLocalEditRef.current = true;
    latestTextRef.current = '';
    latestTableRef.current = null;
    setInputTextState('');
    setDraftTableDataState(null);
    if (draftKey) {
      memoryDrafts.delete(draftKey);
      writeDraftToIDB(draftKey, null);
    }
  }, [draftKey]);

  return {
    inputText,
    setInputText,
    draftTableData,
    setDraftTableData,
    clearDraft,
  };
}
