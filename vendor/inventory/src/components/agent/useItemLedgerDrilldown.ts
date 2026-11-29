import React, { useState, useMemo } from 'react';
import { uploadMediaFile, isMessageFromSelf, getCurrentUser } from '@geeksman/core-ui';
import { AgentChatMessage } from './AgentChatStream';
import { ItemLedgerDrilldownProps } from './ItemLedgerDrilldown.types';
import { deduplicatePhotoUrls } from '../../utils/mediaUtils';
import { isOptimisticConfirmed } from '../../utils/stockVoucherHelpers';

export interface ItemLedgerDrilldownViewProps extends ItemLedgerDrilldownProps {
  selectedZoomPhoto: string | null;
  zoomPhotoGallery: string[];
  zoomPhotoInitialIndex: number;
  handleOpenPhotoZoom: (url: string, allPhotos?: string[], index?: number) => void;
  handleClosePhotoZoom: () => void;
  handleSelectZoomIndex: (idx: number) => void;
  detailsDrawerOpen: boolean;
  setDetailsDrawerOpen: (open: boolean) => void;
  headerMenuOpen: boolean;
  setHeaderMenuOpen: (open: boolean) => void;
  chatInput: string;
  setChatInput: (val: string) => void;
  chatPhotos: string[];
  sendingChat: boolean;
  handlePhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleRemovePhoto: (idx: number) => void;
  handleSendChatMessage: (e: React.FormEvent) => Promise<void>;
  handleBackClick: () => void;
  productMessages: AgentChatMessage[];
  isAvailable: boolean;
}

export function useItemLedgerDrilldown(props: ItemLedgerDrilldownProps): ItemLedgerDrilldownViewProps {
  const {
    product,
    ledgerEntries,
    onClose,
    messages = [],
    onPostMovementToChat,
    locationsList = [],
  } = props;

  const [selectedZoomPhoto, setSelectedZoomPhoto] = useState<string | null>(null);
  const [zoomPhotoGallery, setZoomPhotoGallery] = useState<string[]>([]);
  const [zoomPhotoInitialIndex, setZoomPhotoInitialIndex] = useState<number>(0);
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatPhotos, setChatPhotos] = useState<string[]>([]);
  const [sendingChat, setSendingChat] = useState(false);

  const handleOpenPhotoZoom = (url: string, allPhotos?: string[], index?: number) => {
    setSelectedZoomPhoto(url);
    if (allPhotos && allPhotos.length > 0) {
      setZoomPhotoGallery(allPhotos);
      setZoomPhotoInitialIndex(typeof index === 'number' ? index : allPhotos.indexOf(url));
    } else {
      setZoomPhotoGallery([url]);
      setZoomPhotoInitialIndex(0);
    }
  };

  const handleClosePhotoZoom = () => {
    setSelectedZoomPhoto(null);
    setZoomPhotoGallery([]);
  };

  const handleSelectZoomIndex = (idx: number) => {
    setZoomPhotoInitialIndex(idx);
    if (zoomPhotoGallery[idx]) {
      setSelectedZoomPhoto(zoomPhotoGallery[idx]);
    }
  };

  const handleBackClick = () => {
    if (detailsDrawerOpen) {
      setDetailsDrawerOpen(false);
      return;
    }
    if (typeof window !== 'undefined' && window.history.state?.agentLayer === 'drilldown') {
      window.history.back();
    } else {
      onClose();
    }
  };

  // Map and sort product messages chronologically
  const productMessages: AgentChatMessage[] = useMemo(() => {
    const currentUsr = getCurrentUser();
    const currentUserName = currentUsr?.userName || '';
    const cachedAvatar = (currentUsr?.userId && typeof localStorage !== 'undefined' && localStorage.getItem(`user_photo_${currentUsr.userId}`)) ||
      (typeof localStorage !== 'undefined' ? localStorage.getItem('user_avatar') || localStorage.getItem('avatar_url') || localStorage.getItem('user_photo') : null) ||
      null;

    const ledgerMsgs: AgentChatMessage[] = ledgerEntries.map((entry) => {
      const recordedBy = entry.recorded_by || (entry.metadata as any)?.recorded_by || '';
      const isSelf = Boolean(
        (recordedBy && currentUserName && recordedBy.toLowerCase() === currentUserName.toLowerCase()) ||
        !recordedBy
      );
      const senderName = recordedBy || currentUserName || 'You';
      const senderAvatar = isSelf ? cachedAvatar : null;

      const rawPhotos = entry.photos || (entry.metadata as any)?.photos;
      const photos = Array.isArray(rawPhotos) ? rawPhotos : (typeof rawPhotos === 'string' ? [rawPhotos] : []);

      const rawBalancePhotos = (entry as any).balance_photos ||
        (entry.metadata as any)?.balance_photos ||
        (entry.metadata as any)?.balance_stock_proof;
      const balancePhotos = deduplicatePhotoUrls(rawBalancePhotos);

      return {
        id: `ledger-${entry.id}`,
        type: 'stock_voucher',
        voucher_number: entry.voucher_number,
        operation: (entry.entry_type === 'DEBIT' ? 'STOCK_IN' : 'STOCK_OUT') as 'STOCK_IN' | 'STOCK_OUT',
        variant_id: product.variant_id,
        item_name: product.variant_name,
        sku_code: product.sku_code,
        quantity: entry.quantity,
        unit_name: product.unit_name,
        batch_code: entry.batch_code,
        running_balance: entry.running_balance,
        location_id: (entry as any).location_id,
        location_name: (entry as any).location_name,
        destination_location_id: (entry as any).destination_location_id,
        destination_location_name: (entry as any).destination_location_name,
        narration: entry.narration,
        reference_number: (entry as any).reference_number || (entry as any).reference || (entry.metadata as any)?.reference_number || (entry.metadata as any)?.reference,
        photos: photos,
        balance_photos: balancePhotos,
        recorded_by: recordedBy,
        sender_name: senderName,
        sender_avatar: senderAvatar,
        isSelf: isSelf,
        timestamp: entry.transaction_date,
      };
    });

    const relevantGlobalMsgs: AgentChatMessage[] = messages
      .filter((m) => {
        let meta: any = m.metadata;
        if (typeof meta === 'string') {
          try {
            meta = JSON.parse(meta);
          } catch {
            meta = null;
          }
        }
        const msgType = m.type || meta?.type;
        if (msgType === 'stock_breakdown_summary') {
          return false;
        }

        // Ephemeral cards for this specific product or generic ephemeral operations
        if (m.type === 'ephemeral_stock_operation' || m.type === 'ephemeral_live_stock') {
          const ephemeralProd = (m as any).product;
          const eId = ephemeralProd ? String(ephemeralProd.variant_id || ephemeralProd.id || '') : '';
          const pId = String(product.variant_id || (product as any).id || '');
          if (!ephemeralProd || !eId || !pId || eId === pId) {
            return true;
          }
        }

        return (
          String(meta?.variant_id) === String(product.variant_id) ||
          String(m.variant_id) === String(product.variant_id)
        );
      })
      .map((m, idx) => {
        let meta: any = m.metadata;
        if (typeof meta === 'string') {
          try {
            meta = JSON.parse(meta);
          } catch {
            meta = null;
          }
        }

        const rawPhotos = meta?.photos || m.photos;
        const fallbackUrl = (typeof m.media_url === 'object' ? (m.media_url as any)?.String : m.media_url) ||
                            (typeof meta?.media_url === 'object' ? meta.media_url?.String : meta?.media_url) ||
                            (m as any).mediaUrl;
        const photoList = deduplicatePhotoUrls(rawPhotos, fallbackUrl);

        const rawBalancePhotos = meta?.balance_photos || (m as any).balance_photos || meta?.balance_stock_proof;
        const balancePhotoList = deduplicatePhotoUrls(rawBalancePhotos);

        let parsedQty = meta?.quantity ?? m.quantity ?? meta?.qty ?? m.qty ?? meta?.amount ?? m.amount;
        const rawMsgText = m.content || m.text || '';
        if (parsedQty === undefined || parsedQty === null || isNaN(Number(parsedQty))) {
          const qtyMatch = rawMsgText.match(/(?:Added|Deducted|Transferred)\s*([+\-]?\d+(?:\.\d+)?)/i) ||
            rawMsgText.match(/\b([+\-]?\d+(?:\.\d+)?)\s*(?:units?|pcs?|kg|gm|pkgs?|boxes?)/i);
          if (qtyMatch) {
            parsedQty = Math.abs(parseFloat(qtyMatch[1]));
          }
        }

        const locId = meta?.location_id || m.location_id || meta?.account_code || m.account_code || meta?.warehouse_id;
        let parsedLocName = meta?.location_name || m.location_name || meta?.warehouse_name;
        if (!parsedLocName && locId && locationsList && locationsList.length > 0) {
          const matched = locationsList.find((l: any) => String(l.id) === String(locId) || String(l.code) === String(locId));
          if (matched) {
            parsedLocName = matched.name;
          }
        }
        if (!parsedLocName && rawMsgText) {
          const locMatch = rawMsgText.match(/Warehouse\*?:\s*([^\n\r]+)/i);
          if (locMatch) {
            parsedLocName = locMatch[1].trim();
          }
        }
        if (!parsedLocName && locId) {
          const clean = String(locId).replace(/^(loc_|loc-)/i, '').replace(/_/g, ' ');
          parsedLocName = clean.charAt(0).toUpperCase() + clean.slice(1);
        }

        return {
          id: m.id || `msg-${idx}`,
          type: m.type || (meta?.type === 'stock_voucher' ? 'stock_voucher' : 'text'),
          content: rawMsgText,
          sender_id: m.sender_id,
          sender_name: m.sender_name,
          isSelf: isMessageFromSelf ? isMessageFromSelf(m.sender_id) : m.isSelf,
          timestamp: m.created_at || m.timestamp,
          metadata: meta,
          media_url: fallbackUrl || photoList[0],
          photos: photoList,
          balance_photos: balancePhotoList,
          voucher_number: meta?.voucher_number || m.voucher_number,
          operation: (m as any).operation || meta?.operation || m.operation,
          product: (m as any).product,
          breakdown: (m as any).breakdown,
          isLoading: Boolean((m as any).isLoading),
          variant_id: meta?.variant_id || m.variant_id,
          item_name: meta?.item_name || m.item_name,
          sku_code: meta?.sku_code || m.sku_code,
          quantity: parsedQty,
          unit_name: meta?.unit_name || m.unit_name,
          batch_code: meta?.batch_code || m.batch_code,
          running_balance: meta?.running_balance ?? m.running_balance,
          location_id: meta?.location_id || m.location_id,
          location_name: parsedLocName,
          destination_location_id: meta?.destination_location_id || m.destination_location_id,
          destination_location_name: meta?.destination_location_name || m.destination_location_name,
          narration: meta?.narration || m.narration,
          recorded_by: meta?.recorded_by || m.recorded_by,
          status: m.status || meta?.status || 'confirmed',
        };
      });

    // Deduplicate vouchers using shared isOptimisticConfirmed helper
    const all: AgentChatMessage[] = [];

    ledgerMsgs.forEach((lm) => {
      const matchingMsg = relevantGlobalMsgs.find((rm) => isOptimisticConfirmed(lm, rm));
      all.push({
        ...lm,
        photos: lm.photos && lm.photos.length > 0 ? lm.photos : (matchingMsg?.photos || []),
        balance_photos: lm.balance_photos && lm.balance_photos.length > 0
          ? lm.balance_photos
          : ((matchingMsg as any)?.balance_photos || (matchingMsg?.metadata as any)?.balance_photos || []),
        isSelf: matchingMsg ? matchingMsg.isSelf : lm.isSelf,
        status: 'confirmed',
      });
    });

    relevantGlobalMsgs.forEach((rm) => {
      const isAlreadyInLedger = all.some((lm) => isOptimisticConfirmed(lm, rm));
      if (isAlreadyInLedger) {
        return;
      }
      all.push(rm);
    });

    const parseTime = (val: any): number => {
      if (!val) return 0;
      if (val instanceof Date) return val.getTime();
      if (typeof val === 'number') return val;
      const s = String(val).trim().replace(' ', 'T');
      const t = new Date(s).getTime();
      return isNaN(t) ? 0 : t;
    };

    all.sort((a, b) => {
      const aIsEphemeral = Boolean(a.type?.startsWith('ephemeral_'));
      const bIsEphemeral = Boolean(b.type?.startsWith('ephemeral_'));
      if (aIsEphemeral && !bIsEphemeral) return 1;
      if (!aIsEphemeral && bIsEphemeral) return -1;
      const timeA = parseTime(a.timestamp || a.created_at);
      const timeB = parseTime(b.timestamp || b.created_at);
      return timeA - timeB;
    });

    return all;
  }, [product, ledgerEntries, messages, locationsList]);

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() && chatPhotos.length === 0) return;
    if (!onPostMovementToChat) return;

    setSendingChat(true);
    try {
      const prodContext = ` [${product.variant_name} - SKU: ${product.sku_code || 'N/A'}]`;
      await onPostMovementToChat(`${chatInput.trim()}${prodContext}`, {
        type: 'stock_chat_comment',
        variant_id: product.variant_id,
        photos: chatPhotos,
        timestamp: new Date().toISOString(),
      });
      setChatInput('');
      setChatPhotos([]);
    } catch (err) {
      console.warn('Failed to post remark in item ledger chat:', err);
    } finally {
      setSendingChat(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      try {
        const uploadedUrl = await uploadMediaFile(file, 'stock');
        if (uploadedUrl) {
          setChatPhotos((prev) => [...prev, uploadedUrl]);
        }
      } catch (err) {
        console.warn('Item ledger photo upload failed:', err);
      }
    }
  };

  const handleRemovePhoto = (idx: number) => {
    setChatPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const isAvailable = product.available_quantity > 0;

  return {
    ...props,
    selectedZoomPhoto,
    zoomPhotoGallery,
    zoomPhotoInitialIndex,
    handleOpenPhotoZoom,
    handleClosePhotoZoom,
    handleSelectZoomIndex,
    detailsDrawerOpen,
    setDetailsDrawerOpen,
    headerMenuOpen,
    setHeaderMenuOpen,
    chatInput,
    setChatInput,
    chatPhotos,
    sendingChat,
    handlePhotoUpload,
    handleRemovePhoto,
    handleSendChatMessage,
    handleBackClick,
    productMessages,
    isAvailable,
  };
}
