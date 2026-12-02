/**
 * useStockOutboxDrain
 *
 * Automatically retries pending stock movements from the IndexedDB outbox.
 *
 * Triggers:
 *   1. On component mount — catches leftover entries from crashed previous sessions
 *   2. On window 'online' event — drains immediately when network connectivity restores
 *
 * Callbacks:
 *   onDelivered(clientMsgId, voucherNumber) — called when a pending entry is confirmed by server
 *   onFailed(clientMsgId, error)            — called when an entry exceeds max_attempts
 */

import { useEffect, useRef, useCallback } from 'react';
import { postStockMovementApi } from './useStockAssistant';
import {
  getPendingStockMovements,
  markStockMovementSending,
  markStockMovementFailed,
  removeStockOutboxItem,
  StockMovementOutboxEntry,
} from '../utils/inventoryOutbox';

export interface StockOutboxDrainCallbacks {
  /** Called when outbox entry is confirmed by the server */
  onDelivered: (clientMsgId: string, voucherNumber: string) => void;
  /** Called when entry exceeds max_attempts or fails permanently */
  onFailed: (clientMsgId: string, error: string) => void;
  /** Optional: called for each entry found on mount rehydration */
  onRehydrated?: (entry: StockMovementOutboxEntry) => void;
}

export function useStockOutboxDrain({
  onDelivered,
  onFailed,
  onRehydrated,
}: StockOutboxDrainCallbacks): { drainNow: () => Promise<void> } {
  const isDraining = useRef(false);
  const mountedRef = useRef(true);

  const drain = useCallback(async () => {
    if (isDraining.current) return;
    isDraining.current = true;

    try {
      const pending = await getPendingStockMovements();
      if (pending.length === 0) return;

      for (const item of pending) {
        if (!mountedRef.current) break;

        const maxAttempts = item.max_attempts ?? 5;
        if (item.attempts >= maxAttempts) {
          // Permanently failed — notify UI, leave as 'failed' in outbox for user awareness
          const errMsg = item.error || `Max retry attempts (${maxAttempts}) reached`;
          await markStockMovementFailed(item, errMsg);
          onFailed(item.id, errMsg);
          continue;
        }

        try {
          await markStockMovementSending(item);

          const res = await postStockMovementApi({
            ...item.payload,
            client_msg_id: item.id,
            transaction_date: item.payload.transaction_date || item.payload._enqueued_at || item.created_at,
          });

          const voucherNumber =
            res?.data?.data?.voucher_number ||
            res?.data?.voucher_number ||
            `VCH-${Date.now().toString().slice(-6)}`;

          // Successfully delivered — remove from outbox
          await removeStockOutboxItem(item.id);

          if (mountedRef.current) {
            onDelivered(item.id, voucherNumber);
          }
        } catch (err: any) {
          const errorMsg = err?.response?.data?.message || err?.message || 'Network error';
          await markStockMovementFailed(item, errorMsg);

          if (mountedRef.current) {
            onFailed(item.id, errorMsg);
          }
        }
      }
    } catch (err) {
      console.warn('[useStockOutboxDrain] Drain failed unexpectedly:', err);
    } finally {
      isDraining.current = false;
    }
  }, [onDelivered, onFailed]);

  // Rehydrate pending cards into UI on mount
  const rehydrate = useCallback(async () => {
    if (!onRehydrated) return;
    try {
      const pending = await getPendingStockMovements();
      for (const entry of pending) {
        if (mountedRef.current) {
          onRehydrated(entry);
        }
      }
    } catch (err) {
      console.warn('[useStockOutboxDrain] Rehydration failed:', err);
    }
  }, [onRehydrated]);

  useEffect(() => {
    mountedRef.current = true;

    // Rehydrate pending cards into the UI from previous sessions
    rehydrate().then(() => {
      // Then try to drain immediately (may succeed if network is available)
      drain();
    });

    // Auto-drain whenever the device comes back online
    const handleOnline = () => {
      console.log('[useStockOutboxDrain] Device online — draining outbox...');
      drain();
    };

    window.addEventListener('online', handleOnline);

    return () => {
      mountedRef.current = false;
      window.removeEventListener('online', handleOnline);
    };
  }, [drain, rehydrate]);

  return { drainNow: drain };
}
