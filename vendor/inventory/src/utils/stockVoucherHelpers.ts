/**
 * Shared pure helper functions for Agent Stock voucher cards, optimistic
 * deduplication, outbox message construction, and ledger stream mapping.
 */

import { getCurrentUser, isMessageFromSelf } from '@geeksman/core-ui';
import type { AgentProductItem, AgentLedgerEntry, StockMovementPayload } from '../hooks/useInventoryAgent';
import type { StockMovementOutboxEntry } from './inventoryOutbox';
import { deduplicatePhotoUrls, getPhotoFingerprint } from './mediaUtils';

let clientMsgCounter = 0;

export function nextStockClientMsgId(): string {
  clientMsgCounter = (clientMsgCounter + 1) % 100000;
  return `outbox-${Date.now()}-${clientMsgCounter}`;
}

export function getCachedSelfAvatar(): string | null {
  if (typeof localStorage === 'undefined') return null;
  const currentUsr = getCurrentUser();
  const userPhotoKey = currentUsr?.userId ? `user_photo_${currentUsr.userId}` : '';
  return (
    (userPhotoKey && localStorage.getItem(userPhotoKey)) ||
    localStorage.getItem('user_avatar') ||
    localStorage.getItem('avatar_url') ||
    localStorage.getItem('user_photo') ||
    null
  );
}

export function parseMetaJson(rawMeta: any): any {
  if (typeof rawMeta !== 'string') return rawMeta;
  try {
    return JSON.parse(rawMeta);
  } catch {
    return null;
  }
}

export function isRealProductObject(product: any): product is AgentProductItem {
  return Boolean(
    product &&
      typeof product === 'object' &&
      !('nativeEvent' in product) &&
      !('_reactName' in product) &&
      ('variant_id' in product || 'id' in product || 'variant_name' in product),
  );
}

export function resolveAgentProductStub(
  varId: string | number,
  fallbackName?: string,
  fallbackSku?: string,
  fallbackUnit?: string,
): AgentProductItem {
  return {
    id: varId,
    variant_id: varId,
    variant_name: fallbackName || `Item #${varId}`,
    sku_code: fallbackSku || 'N/A',
    available_quantity: 0,
    on_hand_quantity: 0,
    reserved_quantity: 0,
    damaged_quantity: 0,
    status: 'IN_STOCK',
    unit_name: fallbackUnit || 'Units',
  };
}

export function buildVoucherSummary(
  op: string,
  moveQty: number,
  unit: string,
  prodName: string,
  batchCode: string,
  srcLoc: string,
  destLoc: string,
  narration?: string,
  refNumber?: string,
  newBalance?: number,
): string {
  let opIcon = '🟢';
  let qtySign = '+';
  if (op === 'STOCK_OUT') {
    opIcon = '🔴';
    qtySign = '-';
  } else if (op === 'STOCK_TRANSFER') {
    opIcon = '🔄';
    qtySign = '➔';
  }

  let text = '';
  if (op === 'STOCK_TRANSFER') {
    text = `${opIcon} Transferred ${moveQty} ${unit} of ${prodName} (${srcLoc || 'Storage'} ➔ ${destLoc || 'Destination'})`;
  } else {
    text = `${opIcon} ${qtySign}${moveQty} ${unit} of ${prodName} (Batch: ${batchCode || 'DEFAULT'})`;
  }
  if (srcLoc && op !== 'STOCK_TRANSFER') {
    text += `\n• *Warehouse*: ${srcLoc}`;
  }
  if (newBalance !== undefined && newBalance !== null) {
    text += `\n• *Running Balance*: ${newBalance} ${unit}`;
  }
  if (refNumber && refNumber.trim()) {
    text += `\n• *Ref*: \`${refNumber.trim()}\``;
  }
  if (narration && narration.trim()) {
    text += `\n\n_“${narration.trim()}”_`;
  }
  return text;
}

function isTempVoucherLabel(v: string): boolean {
  const lower = v.trim().toLowerCase();
  return !lower || lower.startsWith('pending') || lower.startsWith('sending') || lower === 'not saved';
}

export function isOptimisticConfirmed(lm: any, m: any): boolean {
  if (!lm || !m) return false;
  if (m.id && lm.id && m.id === lm.id) return true;
  if (lm.type?.startsWith('ephemeral_')) return false;

  const lmMeta = parseMetaJson(lm.metadata);
  const mMeta = parseMetaJson(m.metadata);

  const lmClientMsgId = String(lm.client_msg_id || lmMeta?.client_msg_id || '').trim();
  const mClientMsgId = String(m.client_msg_id || mMeta?.client_msg_id || '').trim();
  if (lmClientMsgId && mClientMsgId) {
    return lmClientMsgId === mClientMsgId;
  }

  const lmVoucher = String(lm.voucher_number || lmMeta?.voucher_number || lm.voucher_id || lmMeta?.voucher_id || '').trim();
  const mVoucher = String(m.voucher_number || mMeta?.voucher_number || m.voucher_id || mMeta?.voucher_id || '').trim();
  const lmIsTempVoucher = isTempVoucherLabel(lmVoucher);
  const mIsTempVoucher = isTempVoucherLabel(mVoucher);
  if (lmVoucher && mVoucher && !lmIsTempVoucher && !mIsTempVoucher) {
    if (lmVoucher === mVoucher || lmVoucher.includes(mVoucher) || mVoucher.includes(lmVoucher)) return true;
  }

  const mText = String(m.content || m.text || '').trim();
  const lmText = String(lm.content || lm.text || '').trim();
  if (lmVoucher && !lmIsTempVoucher && mText.includes(lmVoucher)) return true;
  if (mVoucher && !mIsTempVoucher && lmText.includes(mVoucher)) return true;

  const lmPendingOrFailed =
    lm.status === 'pending' ||
    lm.status === 'failed' ||
    String(lm.id || '').startsWith('outbox-') ||
    String(lm.id || '').startsWith('opt-');
  const mPendingOrFailed =
    m.status === 'pending' ||
    m.status === 'failed' ||
    String(m.id || '').startsWith('outbox-') ||
    String(m.id || '').startsWith('opt-');
  if (lmPendingOrFailed && mPendingOrFailed) return false;

  const lmVar = lm.variant_id || lmMeta?.variant_id;
  const mVar = m.variant_id || mMeta?.variant_id;
  const lmQty = lm.quantity ?? lmMeta?.quantity ?? lm.qty ?? lmMeta?.qty ?? lm.amount ?? lmMeta?.amount;
  const mQty = m.quantity ?? mMeta?.quantity ?? m.qty ?? mMeta?.qty ?? m.amount ?? mMeta?.amount;
  const lmOp = String(lm.operation || lmMeta?.operation || '').toUpperCase();
  const mOp = String(m.operation || mMeta?.operation || '').toUpperCase();

  if (
    lmVar &&
    mVar &&
    String(lmVar) === String(mVar) &&
    lmQty !== undefined &&
    mQty !== undefined &&
    Math.abs(Number(lmQty)) === Math.abs(Number(mQty)) &&
    (!lmOp || !mOp || lmOp === mOp)
  ) {
    const lmPhotos = lm.photos || lmMeta?.photos || [];
    const mPhotos = m.photos || mMeta?.photos || [];
    const hasMatchingPhoto =
      Array.isArray(lmPhotos) &&
      Array.isArray(mPhotos) &&
      lmPhotos.some((p1: string) => mPhotos.some((p2: string) => getPhotoFingerprint(p1) === getPhotoFingerprint(p2)));
    if (hasMatchingPhoto) return true;

    const timeA = new Date(lm.timestamp || lm.created_at || Date.now()).getTime();
    const timeB = new Date(m.timestamp || m.created_at || Date.now()).getTime();
    if (!isNaN(timeA) && !isNaN(timeB) && Math.abs(timeA - timeB) < 5 * 60 * 1000) {
      return true;
    }
  }

  return false;
}

export function buildOptimisticVoucherMsg(params: {
  clientMsgId: string;
  payload: StockMovementPayload;
  summaryText: string;
  prodName: string;
  skuCode: string;
  moveQty: number;
  unit: string;
  newBalance: number;
  resolvedLocName: string;
  resolvedDestLocName: string;
  photoList: string[];
}) {
  const {
    clientMsgId,
    payload,
    summaryText,
    prodName,
    skuCode,
    moveQty,
    unit,
    newBalance,
    resolvedLocName,
    resolvedDestLocName,
    photoList,
  } = params;
  const now = new Date().toISOString();
  const currentUsr = getCurrentUser();
  const cachedAvatar = getCachedSelfAvatar() || undefined;

  return {
    id: clientMsgId,
    client_msg_id: clientMsgId,
    status: 'pending',
    error: undefined,
    type: 'stock_voucher',
    content: summaryText,
    sender_id: 'usr-self',
    sender_name: currentUsr?.userName || 'You',
    sender_avatar: cachedAvatar,
    isSelf: true,
    voucher_number: 'Sending…',
    operation: payload.operation,
    variant_id: payload.variant_id,
    item_name: prodName,
    sku_code: skuCode,
    quantity: moveQty,
    unit_name: unit,
    batch_code: payload.batch_code || 'DEFAULT',
    running_balance: newBalance,
    reference_number: payload.reference_number,
    location_id: payload.location_id,
    location_name: resolvedLocName,
    destination_location_id: payload.destination_location_id,
    destination_location_name: resolvedDestLocName,
    narration: payload.narration || '',
    media_url: photoList[0],
    photos: photoList,
    balance_photos: payload.balance_photos || [],
    timestamp: now,
    created_at: now,
    metadata: {
      type: 'stock_voucher',
      client_msg_id: clientMsgId,
      status: 'pending',
      error: undefined,
      voucher_number: 'Sending…',
      operation: payload.operation,
      variant_id: payload.variant_id,
      item_name: prodName,
      sku_code: skuCode,
      quantity: moveQty,
      unit_name: unit,
      batch_code: payload.batch_code || 'DEFAULT',
      running_balance: newBalance,
      reference_number: payload.reference_number,
      location_id: payload.location_id,
      location_name: resolvedLocName,
      destination_location_id: payload.destination_location_id,
      destination_location_name: resolvedDestLocName,
      narration: payload.narration,
      media_url: photoList[0],
      photos: photoList,
      balance_photos: payload.balance_photos || [],
      recorded_by: 'You',
      timestamp: now,
    },
  };
}

export function buildRehydratedVoucherMsg(entry: StockMovementOutboxEntry) {
  const isFailed = entry.status === 'failed' || (entry.attempts ?? 0) >= (entry.max_attempts ?? 5);
  const status = isFailed ? 'failed' : 'pending';
  const currentUsr = getCurrentUser();
  const cachedAvatar = getCachedSelfAvatar() || undefined;

  return {
    id: entry.id,
    client_msg_id: entry.id,
    status,
    error: entry.error,
    type: 'stock_voucher',
    content: entry.payload._optimistic_summary,
    sender_id: 'usr-self',
    sender_name: currentUsr?.userName || 'You',
    sender_avatar: cachedAvatar,
    isSelf: true,
    voucher_number: isFailed ? 'Not saved' : 'Sending…',
    operation: entry.payload.operation,
    variant_id: entry.payload.variant_id,
    item_name: entry.payload._item_name_display,
    sku_code: entry.payload.sku_code,
    quantity: entry.payload._quantity_display,
    unit_name: entry.payload._unit_display,
    batch_code: entry.payload.batch_code || 'DEFAULT',
    reference_number: entry.payload.reference_number,
    location_id: entry.payload.location_id,
    location_name: entry.payload.location_name,
    destination_location_id: entry.payload.destination_location_id,
    destination_location_name: entry.payload.destination_location_name,
    narration: entry.payload.narration,
    photos: entry.payload.photos || [],
    balance_photos: entry.payload.balance_photos || [],
    timestamp: entry.payload._enqueued_at,
    created_at: entry.payload._enqueued_at,
    metadata: {
      type: 'stock_voucher',
      client_msg_id: entry.id,
      status,
      error: entry.error,
      operation: entry.payload.operation,
      variant_id: entry.payload.variant_id,
      item_name: entry.payload._item_name_display,
      sku_code: entry.payload.sku_code,
      quantity: entry.payload._quantity_display,
      unit_name: entry.payload._unit_display,
      batch_code: entry.payload.batch_code || 'DEFAULT',
      reference_number: entry.payload.reference_number,
      location_id: entry.payload.location_id,
      location_name: entry.payload.location_name,
      destination_location_id: entry.payload.destination_location_id,
      destination_location_name: entry.payload.destination_location_name,
      narration: entry.payload.narration,
      photos: entry.payload.photos || [],
      balance_photos: entry.payload.balance_photos || [],
    },
  };
}

export function normalizeFeedMessage(m: any, idx: number, products: AgentProductItem[], agentSettings?: any) {
  const meta = parseMetaJson(m.metadata);
  const rawPhotos = meta?.photos || m.photos;
  const fallbackUrl =
    (typeof m.media_url === 'object' ? m.media_url?.String : m.media_url) ||
    (typeof meta?.media_url === 'object' ? meta.media_url?.String : meta?.media_url) ||
    m.mediaUrl;
  const photoList = deduplicatePhotoUrls(rawPhotos, fallbackUrl);
  const contentText = m.content || m.text || '';
  const refMatch = contentText ? contentText.match(/•\s*\*Ref\*:\s*([^\n\r]+)/i) : null;
  const narrMatch = contentText ? contentText.match(/_[“"]([^”"]+)[”"]_/) : null;
  const balMatch = contentText ? contentText.match(/•\s*\*Running Balance\*:\s*([0-9.,]+)/i) : null;
  const itemMatch = contentText
    ? contentText.match(/(?:Added|Deducted|Transferred)\s*[+\-]?\d+(?:\.\d+)?\s+[A-Za-z0-9_\-\(\)\* ]+?\s+of\s+([^\n\r(]+?)(?:\s*\(Batch:|\s*\n|$)/i)
    : null;

  const vId = meta?.variant_id || m.variant_id;
  const matchedProd =
    vId && products && products.length > 0
      ? products.find((p) => String(p.variant_id || p.id) === String(vId))
      : null;
  const resolvedItemName =
    meta?.item_name ||
    m.item_name ||
    matchedProd?.variant_name ||
    (matchedProd as any)?.name ||
    (itemMatch ? itemMatch[1].trim() : undefined);

  return {
    ...m,
    id: m.id || `feed-${idx}`,
    type: m.type?.startsWith('ephemeral_')
      ? m.type
      : m.type === 'stock_voucher' || meta?.type === 'stock_voucher' || m.voucher_number || meta?.voucher_number
        ? 'stock_voucher'
        : m.type || 'text',
    content: contentText,
    sender_id: m.sender_id,
    sender_name: m.sender_name || m.user_name || meta?.user_name || meta?.recorded_by,
    sender_avatar: m.sender_avatar || m.avatar_url || meta?.user_avatar || meta?.avatar_url || meta?.recorded_by_avatar,
    isSelf: isMessageFromSelf ? isMessageFromSelf(m.sender_id) : m.isSelf,
    timestamp: m.created_at || m.timestamp,
    metadata: meta,
    settings: agentSettings !== undefined ? m.settings || agentSettings : m.settings,
    media_url: fallbackUrl || photoList[0],
    photos: photoList,
    voucher_number: meta?.voucher_number || m.voucher_number,
    operation: m.operation || meta?.operation,
    product: m.product,
    breakdown: m.breakdown,
    isLoading: Boolean(m.isLoading),
    variant_id: vId,
    item_name: resolvedItemName,
    sku_code: meta?.sku_code || m.sku_code,
    quantity: meta?.quantity ?? m.quantity,
    unit_name: meta?.unit_name || m.unit_name,
    batch_code: meta?.batch_code || m.batch_code,
    running_balance:
      meta?.running_balance ?? m.running_balance ?? (balMatch ? parseFloat(balMatch[1].replace(/,/g, '')) : undefined),
    reference_number:
      meta?.reference_number ||
      meta?.reference ||
      m.reference_number ||
      m.reference ||
      (refMatch ? refMatch[1].replace(/[`*]/g, '').trim() : undefined),
    location_id: meta?.location_id || m.location_id,
    location_name: meta?.location_name || m.location_name,
    destination_location_id: meta?.destination_location_id || m.destination_location_id,
    destination_location_name: meta?.destination_location_name || m.destination_location_name,
    narration: meta?.narration || m.narration || (narrMatch ? narrMatch[1].trim() : undefined),
    recorded_by: meta?.recorded_by || m.recorded_by,
    balance_photos: m.balance_photos || meta?.balance_photos || [],
    status: m.status || meta?.status || 'confirmed',
  };
}

export function buildProductLedgerMessages(
  selectedProduct: AgentProductItem,
  ledgerEntries: AgentLedgerEntry[],
  allMessages: any[],
) {
  const currentUsr = getCurrentUser();
  const currentUserName = currentUsr?.userName || '';
  const cachedAvatar = getCachedSelfAvatar();

  const ledgerMsgs = ledgerEntries.map((entry) => {
    const recordedBy = entry.recorded_by || (entry.metadata as any)?.recorded_by || '';
    const isSelf = Boolean(
      (recordedBy && currentUserName && recordedBy.toLowerCase() === currentUserName.toLowerCase()) || !recordedBy,
    );
    return {
      id: `ledger-${entry.id}`,
      type: 'stock_voucher',
      voucher_number: entry.voucher_number,
      operation: (entry.entry_type === 'DEBIT' ? 'STOCK_IN' : 'STOCK_OUT') as 'STOCK_IN' | 'STOCK_OUT',
      variant_id: selectedProduct.variant_id,
      item_name: selectedProduct.variant_name,
      sku_code: selectedProduct.sku_code,
      quantity: entry.quantity,
      unit_name: selectedProduct.unit_name,
      batch_code: entry.batch_code,
      running_balance: entry.running_balance,
      location_id: (entry as any).location_id,
      location_name: (entry as any).location_name,
      destination_location_id: (entry as any).destination_location_id,
      destination_location_name: (entry as any).destination_location_name,
      narration: entry.narration,
      reference_number:
        (entry as any).reference_number ||
        (entry as any).reference ||
        (entry.metadata as any)?.reference_number ||
        (entry.metadata as any)?.reference,
      photos: entry.photos,
      balance_photos: (entry as any).balance_photos || (entry.metadata as any)?.balance_photos || [],
      recorded_by: recordedBy,
      sender_name: recordedBy || currentUserName || 'You',
      sender_avatar: isSelf ? cachedAvatar : null,
      isSelf,
      timestamp: entry.transaction_date,
      status: 'confirmed',
    };
  });

  const relevantGlobalMsgs = allMessages
    .filter((m) => {
      const meta = parseMetaJson(m.metadata);
      if (m.type === 'ephemeral_stock_operation' || m.type === 'ephemeral_live_stock') {
        const ephemeralProd = m.product;
        const eId = ephemeralProd ? String(ephemeralProd.variant_id || ephemeralProd.id || '') : '';
        const sId = String(selectedProduct.variant_id || (selectedProduct as any).id || '');
        if (!ephemeralProd || !eId || !sId || eId === sId) return true;
      }
      return (
        String(meta?.variant_id) === String(selectedProduct.variant_id) ||
        String(m.variant_id) === String(selectedProduct.variant_id)
      );
    })
    .map((m, idx) => normalizeFeedMessage(m, idx, [selectedProduct]));

  const all: any[] = [];
  ledgerMsgs.forEach((lm) => {
    const matchingMsg = relevantGlobalMsgs.find((rm) => isOptimisticConfirmed(rm, lm));
    all.push({
      ...lm,
      balance_photos:
        lm.balance_photos && lm.balance_photos.length > 0
          ? lm.balance_photos
          : matchingMsg?.balance_photos || matchingMsg?.metadata?.balance_photos || [],
      isSelf: matchingMsg ? matchingMsg.isSelf : lm.isSelf,
      status: 'confirmed',
    });
  });

  relevantGlobalMsgs.forEach((rm) => {
    if (!all.some((lm) => isOptimisticConfirmed(rm, lm))) {
      all.push(rm);
    }
  });

  const parseTime = (val: any): number => {
    if (!val) return 0;
    if (val instanceof Date) return val.getTime();
    if (typeof val === 'number') return val;
    const t = new Date(String(val).trim().replace(' ', 'T')).getTime();
    return isNaN(t) ? 0 : t;
  };

  all.sort((a, b) => {
    const aE = Boolean(a.type?.startsWith('ephemeral_'));
    const bE = Boolean(b.type?.startsWith('ephemeral_'));
    if (aE && !bE) return 1;
    if (!aE && bE) return -1;
    return parseTime(a.timestamp || a.created_at) - parseTime(b.timestamp || b.created_at);
  });

  return all;
}
