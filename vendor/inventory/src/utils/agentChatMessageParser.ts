import { resolveItemUnit } from '../hooks/useInventoryAgent';
import { deduplicatePhotoUrls, getPhotoFingerprint } from './mediaUtils';
import { parseMetaJson } from './stockVoucherHelpers';
import type { AgentChatMessage } from '../components/agent/AgentChatStream.types';

export interface ParsedChatMessageCard {
  meta: any;
  fromSelf: boolean;
  photos: string[];
  balancePhotos: string[];
  photoRemarks: Record<string, string>;
  timeStr: any;
  textContent: string;
  hasTextMovementDetails: boolean;
  isVoucher: boolean;
  variantId: any;
  senderName: string;
  senderAvatar: string | null;
  isPending: boolean;
  isFailed: boolean;
  voucherStatus: 'pending' | 'confirmed' | 'failed';
  isInward: boolean;
  isOutward: boolean;
  isTransfer: boolean;
  qty: any;
  unit: string;
  itemName: string;
  locId: any;
  locationName: string;
  destLocId: any;
  destLocationName: string;
  batch: string;
  runningBal: number | undefined;
  refNumber: string;
  resolvedNarration: string;
  isRecent: boolean;
  errMsg: string | undefined;
  retryClientMsgId: string | undefined;
}

export function parseChatMessageCard(params: {
  msg: AgentChatMessage;
  productsList: any[];
  locationsList: any[];
  agentSettings: any;
  variantUnitCache: Map<string, string>;
  currentUserName: string;
  cachedUserAvatar: string | null;
}): ParsedChatMessageCard {
  const { msg, productsList, locationsList, agentSettings, variantUnitCache, currentUserName, cachedUserAvatar } = params;
  const meta = parseMetaJson(msg.metadata);
  const recordedBy = meta?.recorded_by || msg.recorded_by;
  const isSelfUser = Boolean(
    (recordedBy && currentUserName && recordedBy.toLowerCase() === currentUserName.toLowerCase()) ||
      (msg.sender_name && currentUserName && msg.sender_name.toLowerCase() === currentUserName.toLowerCase()),
  );
  const fromSelf = Boolean(msg.isSelf) || isSelfUser;

  const fallbackMedia =
    (typeof msg.media_url === 'object' ? (msg.media_url as any)?.String : msg.media_url) ||
    (typeof meta?.media_url === 'object' ? meta.media_url?.String : meta?.media_url) ||
    (msg as any).mediaUrl;
  const photos = deduplicatePhotoUrls(meta?.photos || msg.photos, fallbackMedia);
  const balancePhotos = deduplicatePhotoUrls(meta?.balance_photos || (msg as any).balance_photos);
  const photoRemarks: Record<string, string> = meta?.photo_remarks || (msg as any).photo_remarks || {};
  const timeStr = msg.timestamp || msg.created_at || meta?.timestamp;
  const rawContent = msg.content || msg.text || '';
  const isPhotoUrlOnly = photos.some((p) => {
    const fp = getPhotoFingerprint(p);
    return (
      rawContent.includes(fp) &&
      (rawContent === p ||
        rawContent === `📷 ${p}` ||
        rawContent.replace(/^📷\s*/, '').trim() === p ||
        rawContent.trim() === fp)
    );
  });
  const textContent = isPhotoUrlOnly ? '' : rawContent;

  const hasTextMovementDetails = Boolean(
    textContent &&
      (textContent.includes('[Stock Inward]') ||
        textContent.includes('[Stock Outward]') ||
        textContent.includes('[Stock Transfer]') ||
        textContent.includes('[Damaged') ||
        textContent.includes('Running Balance') ||
        textContent.includes('Warehouse') ||
        textContent.includes('Added +') ||
        textContent.includes('Deducted -') ||
        textContent.includes('Transferred')),
  );

  const isVoucher =
    (meta && meta.type === 'stock_voucher') ||
    msg.type === 'stock_voucher' ||
    Boolean(msg.voucher_number) ||
    Boolean(meta?.operation || msg.operation) ||
    hasTextMovementDetails;
  const variantId = meta?.variant_id || msg.variant_id;

  let senderName =
    msg.sender_name ||
    recordedBy ||
    meta?.user_name ||
    meta?.sender_name ||
    (fromSelf ? currentUserName || 'You' : 'Agent Stock');
  if (fromSelf && (senderName === 'You' || !senderName) && currentUserName) {
    senderName = currentUserName;
  }
  const senderAvatar =
    msg.sender_avatar ||
    (msg as any).avatar_url ||
    meta?.user_avatar ||
    meta?.avatar_url ||
    (fromSelf ? cachedUserAvatar : null);

  const isPending =
    msg.status === 'pending' ||
    meta?.status === 'pending' ||
    msg.voucher_number === 'PENDING...' ||
    msg.voucher_number === 'Sending…';
  const isFailed = msg.status === 'failed' || meta?.status === 'failed';
  const voucherStatus: 'pending' | 'confirmed' | 'failed' = isFailed ? 'failed' : isPending ? 'pending' : 'confirmed';

  const op = String(meta?.operation || msg.operation || '').toUpperCase();
  const isInward = op === 'STOCK_IN' || textContent.includes('[Stock Inward]') || textContent.includes('Added +');
  const isOutward = op === 'STOCK_OUT' || textContent.includes('[Stock Outward]') || textContent.includes('Deducted -');
  const isTransfer = op === 'STOCK_TRANSFER' || textContent.includes('[Stock Transfer]') || textContent.includes('Transferred');

  let qty =
    (msg as any).quantity ??
    meta?.quantity ??
    (msg as any).qty ??
    meta?.qty ??
    (msg as any).amount ??
    meta?.amount;
  if ((qty === undefined || qty === null || isNaN(Number(qty))) && textContent) {
    const qtyMatch =
      textContent.match(/(?:Added|Deducted|Transferred)\s*([+\-]?\d+(?:\.\d+)?)/i) ||
      textContent.match(/\b([+\-]?\d+(?:\.\d+)?)\s*(?:units?|pcs?|kg|gm|pkgs?|boxes?)/i);
    if (qtyMatch) qty = Math.abs(parseFloat(qtyMatch[1]));
  }

  const refMatch = textContent ? textContent.match(/•\s*\*Ref\*:\s*([^\n\r]+)/i) : null;
  const narrMatch = textContent ? textContent.match(/_[“"]([^”"]+)[”"]_/) : null;
  const itemMatch = textContent
    ? textContent.match(
        /(?:Added|Deducted|Transferred|[🟢🔴🔄]\s*[+\-➔]?)\s*[\d,]+(?:\.\d+)?\s+[A-Za-z0-9_\-\(\)\* ]*?\s+of\s+([^\n\r(]+?)(?:\s*\(Batch:|\s*\n|$)/i,
      )
    : null;
  const balMatch = textContent ? textContent.match(/•\s*\*Running Balance\*:\s*([0-9.,]+)/i) : null;

  const rawRef =
    msg.reference_number ||
    meta?.reference_number ||
    (msg as any).reference ||
    meta?.reference ||
    (refMatch ? refMatch[1].replace(/[`*]/g, '').trim() : '');
  const voucherNum = msg.voucher_number || meta?.voucher_number;
  const isVoucherFallback = Boolean(
    rawRef && (rawRef === voucherNum || /^STK-(?:STOCK_IN|STOCK_OUT|TRANSFER|INWARD|OUTWARD)-/i.test(rawRef) || /^VOU-/i.test(rawRef)),
  );
  const refNumber = isVoucherFallback ? '' : rawRef;
  const resolvedNarration = msg.narration || meta?.narration || (narrMatch ? narrMatch[1].trim() : '');

  let itemName = msg.item_name || meta?.item_name || (itemMatch ? itemMatch[1].trim() : '');
  if (!itemName && variantId && productsList.length > 0) {
    const matchedP = productsList.find((p) => String(p.variant_id || p.id) === String(variantId));
    if (matchedP) itemName = matchedP.variant_name || matchedP.name || matchedP.label || '';
  }
  const cleanItemName = itemName ? itemName.trim().toLowerCase() : '';
  const cacheKey = variantId ? String(variantId) : cleanItemName;

  let unit =
    (msg as any).unit_name || (msg as any).unit || (msg as any).base_unit || meta?.unit_name || meta?.unit || meta?.base_unit || '';
  if (!unit || unit.toLowerCase() === 'units') {
    if (cacheKey && variantUnitCache.has(cacheKey) && variantUnitCache.get(cacheKey)!.toLowerCase() !== 'units') {
      unit = variantUnitCache.get(cacheKey)!;
    } else if (cleanItemName && variantUnitCache.has(cleanItemName) && variantUnitCache.get(cleanItemName)!.toLowerCase() !== 'units') {
      unit = variantUnitCache.get(cleanItemName)!;
    }
  }
  if ((!unit || unit.toLowerCase() === 'units') && textContent) {
    const unitMatch = textContent.match(
      /(?:Added|Deducted|Transferred)\s*[+\-]?\d+(?:\.\d+)?\s+([A-Za-z0-9_\-\(\)\* ]+?)(?:\s+of|\s+from|\s+to|\n|$)/i,
    );
    if (unitMatch?.[1]?.trim() && !/^(units?|stock)$/i.test(unitMatch[1].trim())) {
      unit = unitMatch[1].trim();
      if (cacheKey) variantUnitCache.set(cacheKey, unit);
    }
  }
  if (!unit || unit.toLowerCase() === 'units') {
    const matchedProd = productsList.find(
      (p) =>
        (variantId && String(p.variant_id || p.id) === String(variantId)) ||
        (cleanItemName && p.variant_name?.toLowerCase().includes(cleanItemName)),
    );
    if (matchedProd) {
      const prodUnit = resolveItemUnit(matchedProd);
      if (prodUnit && prodUnit.toLowerCase() !== 'units') unit = prodUnit;
    }
  }
  if (!unit) unit = 'Units';

  const locId = (msg as any).location_id || meta?.location_id || (msg as any).account_code || meta?.account_code || meta?.warehouse_id;
  let locationName = (msg as any).location_name || meta?.location_name || meta?.warehouse_name || '';
  const destLocId = (msg as any).destination_location_id || meta?.destination_location_id;
  let destLocationName = (msg as any).destination_location_name || meta?.destination_location_name || '';

  if (!locationName && locId && locationsList.length > 0) {
    const matchedLoc = locationsList.find((l) => String(l.id) === String(locId) || String(l.code) === String(locId));
    if (matchedLoc) locationName = matchedLoc.name;
  }
  if (!locationName && textContent) {
    const locMatch = textContent.match(/Warehouse\*?:\s*([^\n\r]+)/i);
    if (locMatch) locationName = locMatch[1].trim();
  }
  if (!locationName && locId) {
    const clean = String(locId).replace(/^(loc_|loc-)/i, '').replace(/_/g, ' ');
    locationName = clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  if (!locationName && isVoucher && agentSettings) {
    const defaultId = agentSettings.default_storage_location_id || (agentSettings as any).default_location_id;
    if (defaultId) {
      const matchedDef = locationsList.find((l) => String(l.id) === String(defaultId) || String(l.code) === String(defaultId));
      locationName = matchedDef ? matchedDef.name : defaultId;
    }
  }
  if (!destLocationName && destLocId && locationsList.length > 0) {
    const matchedDest = locationsList.find((l) => String(l.id) === String(destLocId) || String(l.code) === String(destLocId));
    if (matchedDest) destLocationName = matchedDest.name;
  }
  if (!destLocationName && destLocId) {
    const cleanDest = String(destLocId).replace(/^(loc_|loc-)/i, '').replace(/_/g, ' ');
    destLocationName = cleanDest.charAt(0).toUpperCase() + cleanDest.slice(1);
  }

  const batch = (msg as any).batch_code || meta?.batch_code || '';
  const runningBal =
    (msg as any).running_balance !== undefined
      ? (msg as any).running_balance
      : meta?.running_balance !== undefined
        ? meta.running_balance
        : balMatch
          ? parseFloat(balMatch[1].replace(/,/g, ''))
          : undefined;

  const retryClientMsgId =
    msg.client_msg_id || meta?.client_msg_id || (typeof msg.id === 'string' && msg.id.startsWith('outbox-') ? msg.id : undefined);
  const isRecent = Boolean((msg.id && String(msg.id).startsWith('opt-')) || (timeStr && Date.now() - new Date(timeStr).getTime() < 8000));
  const errMsg = (msg as any).error || meta?.error;

  return {
    meta,
    fromSelf,
    photos,
    balancePhotos,
    photoRemarks,
    timeStr,
    textContent,
    hasTextMovementDetails,
    isVoucher,
    variantId,
    senderName,
    senderAvatar,
    isPending,
    isFailed,
    voucherStatus,
    isInward,
    isOutward,
    isTransfer,
    qty,
    unit,
    itemName,
    locId,
    locationName,
    destLocId,
    destLocationName,
    batch,
    runningBal,
    refNumber,
    resolvedNarration,
    isRecent,
    errMsg,
    retryClientMsgId,
  };
}
