/**
 * useStockTabOutbox
 *
 * Domain service hook that wires IndexedDB outbox drain callbacks to
 * a component's `localMessages` state setter.
 *
 * Usage:
 *   const { drainNow } = useStockTabOutbox(setLocalMessages);
 */

import { useCallback } from 'react';
import { useStockOutboxDrain } from './useStockOutboxDrain';
import { buildRehydratedVoucherMsg } from '../utils/stockVoucherHelpers';
import type { StockMovementOutboxEntry } from '../utils/inventoryOutbox';

type LocalMessagesSetter = React.Dispatch<React.SetStateAction<any[]>>;

export function useStockTabOutbox(setLocalMessages: LocalMessagesSetter): { drainNow: () => Promise<void> } {
  const onRehydrated = useCallback(
    (entry: StockMovementOutboxEntry) => {
      setLocalMessages((prev) => {
        const alreadyPresent = prev.some((m) => m.id === entry.id || m.client_msg_id === entry.id);
        if (alreadyPresent) return prev;
        return [...prev, buildRehydratedVoucherMsg(entry)];
      });
    },
    [setLocalMessages],
  );

  const onDelivered = useCallback(
    (clientMsgId: string, voucherNumber: string) => {
      setLocalMessages((prev) =>
        prev.map((m) =>
          m.id === clientMsgId || m.client_msg_id === clientMsgId || m.metadata?.client_msg_id === clientMsgId
            ? {
                ...m,
                status: 'confirmed',
                error: undefined,
                voucher_number: voucherNumber,
                metadata: {
                  ...m.metadata,
                  status: 'confirmed',
                  error: undefined,
                  voucher_number: voucherNumber,
                },
              }
            : m,
        ),
      );
    },
    [setLocalMessages],
  );

  const onFailed = useCallback(
    (clientMsgId: string, error: string) => {
      setLocalMessages((prev) =>
        prev.map((m) =>
          m.id === clientMsgId || m.client_msg_id === clientMsgId || m.metadata?.client_msg_id === clientMsgId
            ? { ...m, status: 'failed', error, metadata: { ...m.metadata, status: 'failed', error } }
            : m,
        ),
      );
    },
    [setLocalMessages],
  );

  return useStockOutboxDrain({ onRehydrated, onDelivered, onFailed });
}
