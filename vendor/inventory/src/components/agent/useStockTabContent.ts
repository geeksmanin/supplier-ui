import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { uploadMediaFile, useToast, getCurrentUser, getActiveTenant, registerNotificationConsumer } from '@geeksman/core-ui';
import { useInventoryAgent, AgentProductItem, StockMovementPayload, AgentStockSettings, AgentLocation, AgentLedgerEntry, AgentBatchItem } from '../../hooks/useInventoryAgent';
import { useStockAssistant } from '../../hooks/useStockAssistant';
import { clearLiveInventoryCache, bulkUpsertLiveStocks } from '../../utils/inventoryDB';
import { subscribeConnectionStatus, isInventorySSEConnected } from '../../utils/inventorySSEClient';
import { enqueueStockMovement, removeStockOutboxItem, markStockMovementFailed } from '../../utils/inventoryOutbox';
import { useStockTabOutbox } from '../../hooks/useStockTabOutbox';
import { buildOptimisticVoucherMsg, buildProductLedgerMessages, buildVoucherSummary, getCachedSelfAvatar, isOptimisticConfirmed, isRealProductObject, nextStockClientMsgId, normalizeFeedMessage, resolveAgentProductStub } from '../../utils/stockVoucherHelpers';
import type { StockTabContentProps } from './StockTabContent.types';

export interface StockTabContentViewProps extends StockTabContentProps {
  products: AgentProductItem[];
  loadingProducts: boolean;
  loadingMore: boolean;
  productsError: string | null;
  isOnline: boolean;
  loadMoreProducts: () => void;
  totalResults: number;
  hasMore: boolean;
  locations: AgentLocation[];
  loadLocations: () => Promise<any>;
  selectedLocation: string;
  setSelectedLocation: (loc: string) => void;
  selectedProduct: AgentProductItem | null;
  drilldownOpen: boolean;
  closeProductDrilldown: () => void;
  activeDrilldownTab: 'all_entries' | 'batch_stock' | 'batch_entries';
  switchDrilldownTab: (tab: 'all_entries' | 'batch_stock' | 'batch_entries') => void;
  selectedBatchCode: string;
  filterByBatch: (batchCode: string) => void;
  ledgerEntries: AgentLedgerEntry[];
  loadingLedger: boolean;
  batches: AgentBatchItem[];
  loadingBatches: boolean;
  searchCatalogueStocks: (query: string) => Promise<AgentProductItem[]>;
  fetchStockBreakdown: (variantId: string) => Promise<any>;
  searchTerm: string;
  isSearchFocused: boolean;
  setIsSearchFocused: (focused: boolean) => void;
  handleSearchChange: (val: string) => void;
  recordingMovement: boolean;
  assistantProcessing: boolean;
  agentSettings: AgentStockSettings | null;
  chatInput: string;
  setChatInput: (val: string) => void;
  chatPhotos: string[];
  setChatPhotos: React.Dispatch<React.SetStateAction<string[]>>;
  brokenImages: Record<string, boolean>;
  markImageBroken: (id: string) => void;
  selectedZoomPhoto: string | null;
  zoomPhotoGallery: string[];
  zoomPhotoInitialIndex: number;
  handleOpenPhotoZoom: (url: string, allPhotos?: string[], index?: number) => void;
  setZoomPhotoIndex: (idx: number) => void;
  closeZoomPhoto: () => void;
  detailsDrawerOpen: boolean;
  setDetailsDrawerOpen: (open: boolean) => void;
  commonFeedOpen: boolean;
  setCommonFeedOpen: (open: boolean) => void;
  headerMenuOpen: boolean;
  setHeaderMenuOpen: (open: boolean) => void;
  scannerOpen: boolean;
  setScannerOpen: (open: boolean) => void;
  isCameraModalOpen: boolean;
  setIsCameraModalOpen: (open: boolean) => void;
  editingPhoto: { file: File; blobUrl: string } | null;
  closeEditingPhoto: () => void;
  isLive: boolean;
  allMessages: any[];
  productMessages: any[];
  commonMessages: any[];
  handleExecuteMovement: (payload: StockMovementPayload) => Promise<any>;
  handleOpenInChatSettings: () => void;
  handleSendChatMessage: (e: React.FormEvent) => void;
  handlePhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleCameraCapture: (file: File, openEditor?: boolean) => void;
  handleApplyEditedPhoto: (editedBlob: Blob, editedFile?: File) => void;
  handleOpenMovement: (op: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER', product?: AgentProductItem | null, openFeedIfClosed?: boolean) => void;
  handleOpenProductDetails: (item: AgentProductItem) => void;
  handlePostLiveStockBreakdown: (productToQuery?: AgentProductItem | null, openFeedIfClosed?: boolean) => void;
  handleSaveSettings: (newSettings: AgentStockSettings) => Promise<boolean>;
  handleDismissEphemeral: (id: string | number) => void;
  handleOpenProductDrilldown: (varId: string | number, fallbackName?: string, fallbackSku?: string, fallbackUnit?: string, closeCommonFeed?: boolean) => void;
  handleRefresh: () => void;
  handleCommonFeedBack: () => void;
  handleScanSuccess: (decodedText: any) => void;
}

export function useStockTabContent(props: StockTabContentProps): StockTabContentViewProps {
  const { onPostMovementToChat, onOpenLedgerInChat, messages = [], initialFeedOpen, onRefreshMessages } = props;
  const { showToast } = useToast();
  const inv = useInventoryAgent();
  const { processing: assistantProcessing, handleQuery: handleAssistantQuery } = useStockAssistant(onPostMovementToChat);

  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [recordingMovement, setRecordingMovement] = useState(false);
  const [agentSettings, setAgentSettings] = useState<AgentStockSettings | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatPhotos, setChatPhotos] = useState<string[]>([]);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [selectedZoomPhoto, setSelectedZoomPhoto] = useState<string | null>(null);
  const [zoomPhotoGallery, setZoomPhotoGallery] = useState<string[]>([]);
  const [zoomPhotoInitialIndex, setZoomPhotoInitialIndex] = useState<number>(0);
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [commonFeedOpen, setCommonFeedOpen] = useState(
    initialFeedOpen !== undefined ? initialFeedOpen : typeof window !== 'undefined' && (window.location.search.includes('view=common') || window.location.hash.includes('view=common')),
  );
  const [localMessages, setLocalMessages] = useState<any[]>([]);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<{ file: File; blobUrl: string } | null>(null);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [isLive, setIsLive] = useState(isInventorySSEConnected());
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasDrilldownPushedRef = useRef(false);
  const ignoringNextPopRef = useRef(false);

  useStockTabOutbox(setLocalMessages);

  useEffect(() => subscribeConnectionStatus(setIsLive), []);

  useEffect(() => {
    inv.fetchAgentStockSettings().then((s) => { if (s) setAgentSettings(s); });
  }, [inv.fetchAgentStockSettings]);

  useEffect(() => {
    const handleNotification = (notif: any) => {
      if (!notif) return;
      let meta = notif.metadata;
      if (typeof meta === 'string') {
        try { meta = JSON.parse(meta); } catch { meta = null; }
      }
      const isSilentSync = notif.type === 'silent_sync' || meta?.type === 'silent_sync' || meta?.silent_sync === true || meta?.is_silent_sync === true;
      if (!isSilentSync) return;
      const isSettingsEvt = meta?.action === 'agent_stock_settings_updated' || meta?.event === 'agent_stock_settings_updated' || (meta?.module === 'inventory' && meta?.settings);
      if (!isSettingsEvt) return;
      const incoming = meta?.settings?.settings || meta?.settings || null;
      if (incoming && typeof incoming === 'object') setAgentSettings(incoming);
      else inv.fetchAgentStockSettings().then((s) => { if (s) setAgentSettings(s); });
    };
    return registerNotificationConsumer('*', handleNotification);
  }, [inv.fetchAgentStockSettings]);

  useEffect(() => {
    const hasActiveLayer = isCameraModalOpen || Boolean(editingPhoto) || scannerOpen || inv.drilldownOpen || commonFeedOpen || Boolean(selectedZoomPhoto);
    if (hasActiveLayer && !wasDrilldownPushedRef.current) {
      try { window.history.pushState({ agentLayer: 'drilldown', ts: Date.now() }, ''); wasDrilldownPushedRef.current = true; } catch { }
    } else if (!hasActiveLayer && wasDrilldownPushedRef.current) {
      wasDrilldownPushedRef.current = false;
      if (window.history.state?.agentLayer === 'drilldown') {
        ignoringNextPopRef.current = true;
        try { window.history.back(); } catch { ignoringNextPopRef.current = false; }
      }
    }
  }, [isCameraModalOpen, editingPhoto, inv.drilldownOpen, commonFeedOpen, selectedZoomPhoto, scannerOpen]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (ignoringNextPopRef.current) {
        ignoringNextPopRef.current = false;
        return;
      }
      // If returning to the drilldown history entry from a child modal (e.g. StockOperationCardMobile),
      // keep the active drilldown/common feed open so the user sees the voucher status card.
      if (event?.state?.agentLayer === 'drilldown') return;
      if (isCameraModalOpen) { setIsCameraModalOpen(false); return; }
      if (editingPhoto) { if (editingPhoto.blobUrl) URL.revokeObjectURL(editingPhoto.blobUrl); setEditingPhoto(null); return; }
      if (scannerOpen) { setScannerOpen(false); return; }
      if (selectedZoomPhoto) { setSelectedZoomPhoto(null); return; }
      if (commonFeedOpen) { setCommonFeedOpen(false); return; }
      if (inv.drilldownOpen) { inv.closeProductDrilldown(); }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isCameraModalOpen, editingPhoto, scannerOpen, selectedZoomPhoto, commonFeedOpen, inv.drilldownOpen, inv.closeProductDrilldown]);

  useEffect(() => {
    return () => { if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current); };
  }, []);

  useEffect(() => {
    if (localMessages.length === 0) return;
    setLocalMessages((prev) => {
      const remaining = prev.filter((lm) => lm.type?.startsWith('ephemeral_') || !messages.some((m) => isOptimisticConfirmed(lm, m)));
      return remaining.length !== prev.length ? remaining : prev;
    });
  }, [messages, localMessages.length]);

  const allMessages = useMemo(() => {
    const list = [...messages];
    localMessages.forEach((lm) => {
      if (lm.type?.startsWith('ephemeral_') || !list.some((m) => isOptimisticConfirmed(lm, m))) list.push(lm);
    });
    return list;
  }, [messages, localMessages]);

  const productMessages = useMemo(
    () => (inv.selectedProduct ? buildProductLedgerMessages(inv.selectedProduct, inv.ledgerEntries, allMessages) : []),
    [inv.selectedProduct, inv.ledgerEntries, allMessages],
  );

  const commonMessages = useMemo(
    () => allMessages.map((m, idx) => normalizeFeedMessage(m, idx, inv.products, agentSettings)),
    [allMessages, inv.products, agentSettings],
  );

  const handleOpenPhotoZoom = useCallback((url: string, allPhotos?: string[], index?: number) => {
    setSelectedZoomPhoto(url);
    if (allPhotos && allPhotos.length > 0) {
      setZoomPhotoGallery(allPhotos);
      setZoomPhotoInitialIndex(typeof index === 'number' ? index : allPhotos.indexOf(url));
    } else {
      setZoomPhotoGallery([url]);
      setZoomPhotoInitialIndex(0);
    }
  }, []);

  const handleSearchChange = useCallback((val: string) => {
    setSearchTerm(val);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => { inv.loadProducts(val, inv.selectedLocation, 1, false); }, 250);
  }, [inv.loadProducts, inv.selectedLocation]);

  const handleExecuteMovement = useCallback(async (payload: StockMovementPayload) => {
    setRecordingMovement(true);
    try {
      const clientMsgId = payload.client_msg_id || nextStockClientMsgId();
      const capturedAt = payload.transaction_date || new Date().toISOString();
      const moveQty = Number(payload.quantity || 0);
      const prod = inv.selectedProduct;
      const prodName = payload.item_name || prod?.variant_name || `Item #${payload.variant_id}`;
      const skuCode = payload.sku_code || prod?.sku_code || 'N/A';
      const unit = payload.unit_name || (prod as any)?.unit || (prod as any)?.base_unit || prod?.unit_name || 'Units';
      const latestBal = inv.ledgerEntries.length > 0 && (!inv.ledgerEntries[0].variant_id || String(inv.ledgerEntries[0].variant_id) === String(payload.variant_id)) && inv.ledgerEntries[0].running_balance !== undefined
        ? Number(inv.ledgerEntries[0].running_balance) : undefined;
      const currentAvail = latestBal !== undefined ? latestBal : (prod?.available_quantity || 0);
      const newBalance = payload.operation === 'STOCK_IN' ? currentAvail + moveQty : payload.operation === 'STOCK_OUT' ? Math.max(0, currentAvail - moveQty) : currentAvail;
      const resolvedLocName = payload.location_name || inv.locations.find((l) => l.id === payload.location_id)?.name || payload.location_id || '';
      const resolvedDestLocName = payload.destination_location_name || inv.locations.find((l) => l.id === payload.destination_location_id)?.name || payload.destination_location_id || '';
      const summaryText = buildVoucherSummary(payload.operation, moveQty, unit, prodName, payload.batch_code || 'DEFAULT', resolvedLocName, resolvedDestLocName, payload.narration, payload.reference_number, newBalance);
      const photoList = payload.photos || [];

      let outboxEntry: Awaited<ReturnType<typeof enqueueStockMovement>> | null = null;
      try {
        outboxEntry = await enqueueStockMovement(clientMsgId, {
          operation: payload.operation,
          variant_id: String(payload.variant_id),
          quantity: moveQty,
          unit_name: unit,
          item_name: prodName,
          sku_code: skuCode,
          location_id: payload.location_id,
          location_name: resolvedLocName,
          destination_location_id: payload.destination_location_id,
          destination_location_name: resolvedDestLocName,
          batch_code: payload.batch_code || 'DEFAULT',
          narration: payload.narration,
          reference_number: payload.reference_number,
          photos: photoList,
          balance_photos: payload.balance_photos || [],
          transaction_date: capturedAt,
          _optimistic_summary: summaryText,
          _item_name_display: prodName,
          _quantity_display: moveQty,
          _unit_display: unit,
          _enqueued_at: capturedAt,
        });
      } catch (outboxErr) {
        console.warn('[StockMovement] Outbox enqueue failed, continuing with direct API submission:', outboxErr);
      }

      const optVoucherMsg = buildOptimisticVoucherMsg({ clientMsgId, payload, summaryText, prodName, skuCode, moveQty, unit, newBalance, resolvedLocName, resolvedDestLocName, photoList });
      setLocalMessages((prev) => {
        const exists = prev.some((m) => m.id === clientMsgId || m.client_msg_id === clientMsgId || m.metadata?.client_msg_id === clientMsgId);
        return exists
          ? prev.map((m) => (m.id === clientMsgId || m.client_msg_id === clientMsgId || m.metadata?.client_msg_id === clientMsgId ? optVoucherMsg : m))
          : [...prev, optVoucherMsg];
      });

      const res = await inv.recordStockMovement({ ...payload, client_msg_id: clientMsgId, transaction_date: capturedAt });
      if (res?.success) {
        const vchNum = res.data?.voucher_number || `VCH-${Date.now().toString().slice(-6)}`;
        const resData = res.data as any;
        const confirmedPhotos = res.data?.photos?.length ? res.data.photos : photoList;
        const confirmedBalPhotos = resData?.balance_photos?.length ? resData.balance_photos : (payload.balance_photos || []);
        const serverBal = typeof res.data?.new_stock === 'number' ? res.data.new_stock : (typeof res.data?.running_balance === 'number' ? res.data.running_balance : undefined);
        if (outboxEntry) {
          try {
            await removeStockOutboxItem(clientMsgId);
          } catch (removeErr) {
            console.warn('[StockMovement] Failed to remove outbox item:', removeErr);
          }
        }
        setLocalMessages((prev) => prev.map((m) => {
          if (m.id !== clientMsgId && m.client_msg_id !== clientMsgId && m.metadata?.client_msg_id !== clientMsgId) return m;
          const updatedBal = serverBal !== undefined ? serverBal : m.running_balance;
          return {
            ...m, voucher_number: vchNum, status: 'confirmed', error: undefined, photos: confirmedPhotos, balance_photos: confirmedBalPhotos,
            location_name: resData?.location_name || resolvedLocName, location_id: resData?.location_id || payload.location_id, running_balance: updatedBal, reference_number: resData?.reference_number || payload.reference_number,
            metadata: { ...m.metadata, voucher_number: vchNum, status: 'confirmed', error: undefined, photos: confirmedPhotos, balance_photos: confirmedBalPhotos, location_name: resData?.location_name || resolvedLocName, location_id: resData?.location_id || payload.location_id, running_balance: updatedBal, reference_number: resData?.reference_number || payload.reference_number },
          };
        }));
      } else {
        const errorMsg = (res as any)?.error || (res as any)?.message || 'Failed to record stock movement';
        if (outboxEntry) {
          try {
            await markStockMovementFailed(outboxEntry, errorMsg);
          } catch (markErr) {
            console.warn('[StockMovement] Failed to mark outbox item failed:', markErr);
          }
        }
        setLocalMessages((prev) => prev.map((m) => (m.id === clientMsgId || m.client_msg_id === clientMsgId || m.metadata?.client_msg_id === clientMsgId ? { ...m, status: 'failed', error: errorMsg, voucher_number: 'Not saved', metadata: { ...m.metadata, status: 'failed', error: errorMsg } } : m)));
      }
      return res;
    } finally {
      setRecordingMovement(false);
    }
  }, [inv.selectedProduct, inv.ledgerEntries, inv.locations, inv.recordStockMovement]);

  const handleOpenInChatSettings = useCallback(() => {
    setCommonFeedOpen(true);
    setLocalMessages((prev) => [...prev.filter((m) => m.type !== 'ephemeral_settings'), { id: `ephemeral-settings-${Date.now()}`, type: 'ephemeral_settings', settings: agentSettings, timestamp: new Date().toISOString() }]);
  }, [agentSettings]);

  const handleSendChatMessage = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (['settings', '/settings', 'config', 'agent settings'].includes(trimmed.toLowerCase())) {
      setChatInput(''); handleOpenInChatSettings(); return;
    }
    if ((!trimmed && chatPhotos.length === 0) || !onPostMovementToChat) return;
    const text = inv.selectedProduct ? `${trimmed} [${inv.selectedProduct.variant_name} - SKU: ${inv.selectedProduct.sku_code || 'N/A'}]` : trimmed || 'Inspection photo proof attached';
    const meta = inv.selectedProduct ? { type: 'stock_chat_comment', variant_id: inv.selectedProduct.variant_id, photos: chatPhotos, timestamp: new Date().toISOString() } : { type: 'stock_chat_comment', photos: chatPhotos, timestamp: new Date().toISOString() };
    const optMsg = { id: `opt-chat-${Date.now()}`, content: text, sender_id: 'usr-self', sender_name: getCurrentUser()?.userName || 'You', sender_avatar: getCachedSelfAvatar() || undefined, isSelf: true, type: 'stock_chat_comment', variant_id: inv.selectedProduct?.variant_id, photos: chatPhotos, metadata: meta, timestamp: new Date().toISOString(), created_at: new Date().toISOString() };
    setLocalMessages((prev) => [...prev, optMsg]);
    setChatInput(''); setChatPhotos([]);
    try {
      if (!inv.selectedProduct && chatPhotos.length === 0 && handleAssistantQuery) await handleAssistantQuery(trimmed);
      else await onPostMovementToChat(text, meta);
      setLocalMessages((prev) => prev.filter((m) => m.id !== optMsg.id));
    } catch (err) {
      console.warn('Failed to post stock chat message:', err);
    }
  }, [chatInput, chatPhotos, inv.selectedProduct, onPostMovementToChat, handleAssistantQuery, handleOpenInChatSettings]);

  const handleApplyEditedPhoto = useCallback(async (editedBlob: Blob, editedFile?: File) => {
    const fileToUpload = editedFile || new File([editedBlob], `stock_photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
    try {
      const uploadedUrl = await uploadMediaFile(fileToUpload, 'stock');
      if (uploadedUrl) setChatPhotos((prev) => [...prev, uploadedUrl]);
    } catch {
      showToast('Failed to upload photo. Please retry.', 'error');
    } finally {
      if (editingPhoto?.blobUrl) URL.revokeObjectURL(editingPhoto.blobUrl);
      setEditingPhoto(null);
    }
  }, [editingPhoto, showToast]);

  const handleOpenMovement = useCallback((operation: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER', product?: AgentProductItem | null, openFeedIfClosed = false) => {
    if (openFeedIfClosed && !inv.drilldownOpen) setCommonFeedOpen(true);
    const target = isRealProductObject(product) ? product : null;
    setLocalMessages((prev) => [...prev.filter((m) => m.type !== 'ephemeral_stock_operation' && m.type !== 'ephemeral_live_stock'), { id: `ephemeral-op-${Date.now()}`, type: 'ephemeral_stock_operation', operation, product: target, timestamp: new Date().toISOString() }]);
  }, [inv.drilldownOpen]);

  const handleOpenProductDetails = useCallback(async (item: AgentProductItem) => {
    inv.openProductDrilldown(item);
    try { await inv.fetchStockBreakdown(String(item.variant_id)); } catch { }
  }, [inv.openProductDrilldown, inv.fetchStockBreakdown]);

  const handlePostLiveStockBreakdown = useCallback(async (productToQuery?: AgentProductItem | null, openFeedIfClosed = false) => {
    const item = productToQuery !== undefined ? productToQuery : (inv.selectedProduct || null);
    const cardId = `ephemeral-live-stock-${Date.now()}`;
    if (!item) {
      setLocalMessages((prev) => [...prev.filter((m) => m.type !== 'ephemeral_live_stock' && m.type !== 'ephemeral_stock_operation'), { id: cardId, type: 'ephemeral_live_stock', product: null, breakdown: null, isLoading: false, timestamp: new Date().toISOString(), isEphemeral: true }]);
      if (openFeedIfClosed && !inv.drilldownOpen) setCommonFeedOpen(true);
      return;
    }
    setLocalMessages((prev) => [...prev.filter((m) => m.type !== 'ephemeral_live_stock' && m.type !== 'ephemeral_stock_operation'), { id: cardId, type: 'ephemeral_live_stock', product: item, variant_id: String(item.variant_id || (item as any).id || ''), breakdown: null, isLoading: true, timestamp: new Date().toISOString(), isEphemeral: true }]);
    if (openFeedIfClosed && !inv.drilldownOpen && !productToQuery) setCommonFeedOpen(true);
    try {
      const breakdown = await inv.fetchStockBreakdown(String(item.variant_id || item.id), agentSettings?.branch_code);
      setLocalMessages((prev) => prev.map((m) => (m.id === cardId ? { ...m, breakdown: breakdown || null, isLoading: false } : m)));
      if (breakdown) {
        const tenantCode = getActiveTenant ? getActiveTenant() : '';
        bulkUpsertLiveStocks([{ tenant_code: tenantCode, location_id: 'default', variant_id: String(item.variant_id || item.id), batch_id: null, passed_quantity: Number(breakdown.storage ?? breakdown.total_stock ?? 0), failed_quantity: Number(breakdown.damaged ?? 0), updated_at: Date.now(), source: 'backend' }]).catch(() => { });
        const authQty = breakdown.storage ?? breakdown.total_stock ?? 0;
        const totQty = breakdown.total_stock ?? authQty;
        const status = authQty > 10 ? 'IN_STOCK' : authQty > 0 ? 'LOW_STOCK' : 'OUT_OF_STOCK';
        const matchP = (p: AgentProductItem) => String(p.variant_id) === String(item.variant_id || item.id) || String(p.id) === String(item.variant_id || item.id);
        inv.setProducts((prev) => prev.map((p) => (matchP(p) ? { ...p, available_quantity: authQty, on_hand_quantity: totQty, status } : p)));
        inv.setSelectedProduct((prev) => (prev && matchP(prev) ? { ...prev, available_quantity: authQty, on_hand_quantity: totQty, status } : prev));
      }
    } catch {
      setLocalMessages((prev) => prev.map((m) => (m.id === cardId ? { ...m, isLoading: false } : m)));
    }
  }, [inv, agentSettings]);

  const handleOpenProductDrilldown = useCallback((varId: string | number, fallbackName?: string, fallbackSku?: string, fallbackUnit?: string, closeCommonFeed = false) => {
    if (closeCommonFeed) setCommonFeedOpen(false);
    if (onOpenLedgerInChat) onOpenLedgerInChat(varId);
    const applyPatch = (p: AgentProductItem) => {
      if (fallbackName && (!p.variant_name || p.variant_name.startsWith('Item #') || p.variant_name.startsWith('Variant #'))) p.variant_name = fallbackName;
      if (fallbackSku && (!p.sku_code || p.sku_code === 'N/A')) p.sku_code = fallbackSku;
      return p;
    };
    const found = inv.products.find((p) => String(p.variant_id) === String(varId) || String(p.id) === String(varId));
    if (found) { handleOpenProductDetails(applyPatch(found)); return; }
    inv.searchCatalogueStocks(String(varId)).then((res) => {
      const matched = Array.isArray(res) && res.length > 0 ? (res.find((r) => String(r.variant_id || r.id) === String(varId)) || res[0]) : null;
      handleOpenProductDetails(matched ? applyPatch(matched) : resolveAgentProductStub(varId, fallbackName, fallbackSku, fallbackUnit));
    }).catch(() => handleOpenProductDetails(resolveAgentProductStub(varId, fallbackName, fallbackSku, fallbackUnit)));
  }, [inv.products, inv.searchCatalogueStocks, onOpenLedgerInChat, handleOpenProductDetails]);

  return {
    ...props,
    products: inv.products, loadingProducts: inv.loadingProducts, loadingMore: inv.loadingMore, productsError: inv.productsError, isOnline: inv.isOnline,
    loadMoreProducts: inv.loadMoreProducts, totalResults: inv.totalResults, hasMore: inv.hasMore, locations: inv.locations,
    loadLocations: inv.loadLocations, selectedLocation: inv.selectedLocation, setSelectedLocation: inv.setSelectedLocation, selectedProduct: inv.selectedProduct,
    drilldownOpen: inv.drilldownOpen, closeProductDrilldown: inv.closeProductDrilldown, activeDrilldownTab: inv.activeDrilldownTab,
    switchDrilldownTab: inv.switchDrilldownTab, selectedBatchCode: inv.selectedBatchCode, filterByBatch: inv.filterByBatch,
    ledgerEntries: inv.ledgerEntries, loadingLedger: inv.loadingLedger, batches: inv.batches, loadingBatches: inv.loadingBatches,
    searchCatalogueStocks: inv.searchCatalogueStocks, fetchStockBreakdown: inv.fetchStockBreakdown,
    searchTerm, isSearchFocused, setIsSearchFocused, handleSearchChange, recordingMovement, assistantProcessing,
    agentSettings, chatInput, setChatInput, chatPhotos, setChatPhotos, brokenImages,
    markImageBroken: (id) => setBrokenImages((prev) => ({ ...prev, [id]: true })),
    selectedZoomPhoto, zoomPhotoGallery, zoomPhotoInitialIndex, handleOpenPhotoZoom,
    setZoomPhotoIndex: (idx) => { setZoomPhotoInitialIndex(idx); if (zoomPhotoGallery[idx]) setSelectedZoomPhoto(zoomPhotoGallery[idx]); },
    closeZoomPhoto: () => { setSelectedZoomPhoto(null); setZoomPhotoGallery([]); },
    detailsDrawerOpen, setDetailsDrawerOpen, commonFeedOpen, setCommonFeedOpen, headerMenuOpen, setHeaderMenuOpen,
    scannerOpen, setScannerOpen, isCameraModalOpen, setIsCameraModalOpen, editingPhoto,
    closeEditingPhoto: () => { if (editingPhoto?.blobUrl) URL.revokeObjectURL(editingPhoto.blobUrl); setEditingPhoto(null); },
    isLive, allMessages, productMessages, commonMessages,
    handleExecuteMovement, handleOpenInChatSettings, handleSendChatMessage,
    handlePhotoUpload: (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      setEditingPhoto({ file: f, blobUrl: URL.createObjectURL(f) });
      e.target.value = '';
    },
    handleCameraCapture: (file, openEditor = true) => {
      setIsCameraModalOpen(false);
      if (openEditor) setEditingPhoto({ file, blobUrl: URL.createObjectURL(file) });
      else handleApplyEditedPhoto(file, file);
    },
    handleApplyEditedPhoto, handleOpenMovement, handleOpenProductDetails, handlePostLiveStockBreakdown,
    handleSaveSettings: async (newSettings) => {
      const ok = await inv.updateAgentStockSettings(newSettings);
      if (ok) setAgentSettings(newSettings);
      return ok;
    },
    handleDismissEphemeral: (id) => setLocalMessages((prev) => prev.filter((m) => (id ? m.id !== id : m.type !== 'ephemeral_stock_operation' && m.type !== 'ephemeral_live_stock'))),
    handleOpenProductDrilldown,
    handleRefresh: async () => {
      await clearLiveInventoryCache();
      inv.loadProducts(searchTerm, inv.selectedLocation, 1, false, true);
      if (onRefreshMessages) await onRefreshMessages();
      (window as any).__messagesRefreshed = true;
    },
    handleCommonFeedBack: () => {
      if (typeof window !== 'undefined' && window.history.state?.agentLayer === 'drilldown') window.history.back();
      else setCommonFeedOpen(false);
    },
    handleScanSuccess: (decodedText: any) => {
      setScannerOpen(false);
      if (!decodedText) return;
      const clean = (typeof decodedText === 'string' ? decodedText : (decodedText?.sku_code || decodedText?.raw_code || decodedText?.barcode || decodedText?.code || String(decodedText || ''))).trim();
      if (!clean || clean === '[object Object]') return;
      setSearchTerm(clean);
      inv.loadProducts(clean, inv.selectedLocation, 1, false);
    },
  };
}
