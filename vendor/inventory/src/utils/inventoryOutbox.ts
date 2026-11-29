/**
 * Inventory Stock Movement Outbox
 *
 * Thin, typed adapter around @geeksman/core-ui's durable IndexedDB outbox.
 * Ensures stock movement payloads + client capture timestamps (transaction_date)
 * are durably persisted before any HTTP call.
 *
 * Database: GeeksmanErpLocalStore  Store: outbox
 * Discriminator: outbox_type === 'stock_movement'
 */

import {
  enqueueTypedOutboxItem,
  getPendingTypedOutboxItems,
  markTypedOutboxSending,
  markTypedOutboxFailed,
  removeTypedOutboxItem,
  TypedOutboxEntry,
} from '@geeksman/core-ui';

export interface StockMovementOutboxPayload {
  operation: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER' | 'DAMAGED';
  variant_id: string;
  quantity: number;
  unit_name?: string;
  item_name?: string;
  sku_code?: string;
  location_id?: string;
  location_name?: string;
  destination_location_id?: string;
  destination_location_name?: string;
  batch_code?: string;
  narration?: string;
  reference_number?: string;
  photos?: string[];
  balance_photos?: string[];
  client_msg_id: string;
  transaction_date?: string;
  /** Summary text shown on the optimistic card while pending */
  _optimistic_summary: string;
  /** Captured at enqueue time for display on rehydrated cards */
  _item_name_display: string;
  _quantity_display: number;
  _unit_display: string;
  _enqueued_at: string;
}

export interface StockMovementOutboxEntry extends TypedOutboxEntry<StockMovementOutboxPayload> {
  outbox_type: 'stock_movement';
}

const STOCK_MOVEMENT_ENDPOINT = '/inventory/stock-movement';
const MAX_ATTEMPTS = 5;

export async function enqueueStockMovement(
  clientMsgId: string,
  payload: Omit<StockMovementOutboxPayload, 'client_msg_id'>,
): Promise<StockMovementOutboxEntry> {
  const txDate = payload.transaction_date || payload._enqueued_at || new Date().toISOString();
  return enqueueTypedOutboxItem<StockMovementOutboxPayload>({
    outboxType: 'stock_movement',
    endpoint: STOCK_MOVEMENT_ENDPOINT,
    method: 'POST',
    maxAttempts: MAX_ATTEMPTS,
    clientMsgId,
    payload: {
      ...payload,
      client_msg_id: clientMsgId,
      transaction_date: txDate,
    },
  }) as Promise<StockMovementOutboxEntry>;
}

export async function getPendingStockMovements(): Promise<StockMovementOutboxEntry[]> {
  return getPendingTypedOutboxItems<StockMovementOutboxPayload>(
    'stock_movement',
  ) as Promise<StockMovementOutboxEntry[]>;
}

export async function markStockMovementSending(
  item: StockMovementOutboxEntry,
): Promise<StockMovementOutboxEntry> {
  return markTypedOutboxSending(item);
}

export async function markStockMovementFailed(
  item: StockMovementOutboxEntry,
  error: string,
): Promise<void> {
  await markTypedOutboxFailed(item, error);
}

export async function removeStockOutboxItem(clientMsgId: string): Promise<void> {
  await removeTypedOutboxItem(clientMsgId);
}
