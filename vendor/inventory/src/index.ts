export { registerInventoryModule } from './register';
export { registerPurchaseOrderFetcher, registerPurchaseOrdersListFetcher } from './utils/purchaseOrderProvider';
export { BatchesList } from './components/BatchesList';
export { LedgerList } from './components/LedgerList';
export { GRNList } from './components/GRNList';
export { HubInventoryList } from './components/HubInventoryList';
export { LocationInventoryList } from './components/LocationInventoryList';
export { ItemList } from './components/ItemList';
export { ItemFormPage } from './components/ItemFormPage';
export { InventoryOrderList } from './components/InventoryOrderList';
export { InventoryOrderFormPage } from './components/InventoryOrderFormPage';
export { WarehouseHub } from './components/WarehouseHub';
export { WarehouseSettingsPage } from './components/WarehouseSettingsPage';
export { GRNCreatePage, GRNCreateClassicPage } from './components/GRNCreatePage';
export { GRNItemsPage } from './components/GRNItemsPage';
export { GrnFastFormPageDesktop } from './components/GrnFastFormPage.desktop';
export { StockLedgerView } from './components/StockLedgerView';
export { useStock } from './hooks/useStock';
export type { StockLevel, UseStockOptions } from './hooks/useStock';
export { useWarehouseHub } from './hooks/useWarehouseHub';
export type { UseWarehouseHubResult } from './hooks/useWarehouseHub';
export { useItemLocations, invalidateItemLocationsCache } from './hooks/useItemLocations';
export type { ItemLocationSlotting, PutawayResolutionResult } from './hooks/useItemLocations';
export { useItemSlotting } from './hooks/useItemSlotting';
export type { ItemSlottingRecord } from './hooks/useItemSlotting';
export { useItemSlottingForm } from './hooks/useItemSlottingForm';
export type { UseItemSlottingFormOptions, ProductSearchResult } from './hooks/useItemSlottingForm';
export { ItemSlottingPage, ItemSlottingPageDesktop, ItemSlottingPageMobile, ItemSlottingModal } from './components/ItemSlotting';
export type { ItemSlottingModalProps } from './components/ItemSlotting';
export { useLiveInventory } from './hooks/useLiveInventory';
export type { UseLiveInventoryOptions, UseLiveInventoryResult } from './hooks/useLiveInventory';
export { useSalespersonDamages } from './hooks/useSalespersonDamages';
export type {
  SalespersonDamageItem,
  ProductDamageAnalysisRow,
  RecordSalespersonDamageInput,
} from './hooks/useSalespersonDamages';
export {
  useInventoryStock,
  fetchStockBreakdown,
  fetchLiveStockLedgers,
  fetchHierarchicalStockBalance,
} from './hooks/useInventoryStock';
export type {
  StockSummaryRecord,
  BatchStockDetail,
  LiveLedgerQueryFilters,
  LiveLedgerEntry,
  StockBreakdownRecord,
  UseInventoryStockOptions,
} from './hooks/useInventoryStock';

// Agent Stock exports for Samwad
export { StockTabContent } from './components/agent/StockTabContent';
export type { StockTabContentProps } from './components/agent/StockTabContent.types';
export { StockOperationCard } from './components/agent/StockOperationCard';
export type { StockOperationCardProps } from './components/agent/StockOperationCard';
export {
  StockInButton,
  StockOutButton,
  StockTransferButton,
  LiveStockButton,
  StockActionBar,
} from './components/agent/buttons';
export type {
  StockOperationType,
  StockOperationButtonProps,
  LiveStockButtonProps,
  StockActionBarProps,
  LocationResolverFn,
  LocationResolutionResult,
} from './components/agent/buttons';
export {
  StockMovementSheet,
  StockMovementSheetDesktop,
  StockMovementSheetMobile,
} from './components/agent/StockMovementSheet';
export type { StockMovementSheetProps } from './components/agent/StockMovementSheet';
export { useStockMovementForm } from './hooks/useStockMovementForm';
export type { UseStockMovementFormProps, PhotoItem } from './hooks/useStockMovementForm';
export { AgentStockSettingsDrawer } from './components/agent/AgentStockSettingsDrawer';
export { AgentStockSettingsDrawerDesktop } from './components/agent/AgentStockSettingsDrawer.desktop';
export { AgentStockSettingsDrawerMobile } from './components/agent/AgentStockSettingsDrawer.mobile';
export { EphemeralLiveStockCard } from './components/agent/EphemeralLiveStockCard';
export type {
  EphemeralLiveStockProduct,
  EphemeralLiveStockBreakdown,
  EphemeralLiveStockCardProps,
} from './components/agent/EphemeralLiveStockCard';
export { EphemeralSettingsCard } from './components/agent/EphemeralSettingsCard';
export type { EphemeralSettingsCardProps } from './components/agent/EphemeralSettingsCard';
export { LiveStockProductSelectModal } from './components/agent/LiveStockProductSelectModal';
export type { LiveStockProductSelectModalProps } from './components/agent/LiveStockProductSelectModal';
export {
  ItemLedgerDrilldown,
  ItemLedgerDrilldownMobile,
  ItemLedgerDrilldownDesktop,
} from './components/agent/ItemLedgerDrilldown';
export type { ItemLedgerDrilldownProps } from './components/agent/ItemLedgerDrilldown';
export { LiveStockBreakdownModal } from './components/agent/LiveStockBreakdownModal';
export type { LiveStockBreakdownModalProps } from './components/agent/LiveStockBreakdownModal';

import { registerOperationalCard } from '@geeksman/core-ui';
import { EphemeralLiveStockCard } from './components/agent/EphemeralLiveStockCard';
import { StockOperationCard } from './components/agent/StockOperationCard';
import { EphemeralSettingsCard } from './components/agent/EphemeralSettingsCard';

// Self-register Agent Stock operational cards with core-ui registry
try {
  registerOperationalCard('live_stock', EphemeralLiveStockCard as any);
  registerOperationalCard('ephemeral_live_stock', EphemeralLiveStockCard as any);
  registerOperationalCard('stock_operation', StockOperationCard as any);
  registerOperationalCard('ephemeral_stock_operation', StockOperationCard as any);
  registerOperationalCard('stock_settings', EphemeralSettingsCard as any);
  registerOperationalCard('ephemeral_settings', EphemeralSettingsCard as any);
} catch {
  // Graceful no-op if core-ui registry is unavailable during isolated test runs
}
export { AgentStockHeaderMenu } from './components/agent/AgentStockHeaderMenu';
export type { AgentStockHeaderMenuProps } from './components/agent/AgentStockHeaderMenu';
export {
  ProductDetailsDrawer,
  ItemProfileDrawer,
  ItemProfileDrawerMobile,
  ItemProfileDrawerDesktop,
  ProductDetailsFullscreenMobile,
  ProductDetailsInspectorDesktop,
} from './components/agent/ProductDetailsDrawer';
export type {
  ProductDetailsDrawerProps,
  ItemProfileDrawerProps,
  ItemProfileProduct,
} from './components/agent/ProductDetailsDrawer';
export { AgentChatStream } from './components/agent/AgentChatStream';
export type { AgentChatMessage } from './components/agent/AgentChatStream';
export { stockAgentDefinition } from './components/agent/stockAgentConfig';
export { useInventoryAgent, resolveItemUnit } from './hooks/useInventoryAgent';
export type {
  AgentProductItem,
  AgentLedgerEntry,
  AgentBatchItem,
  StockStatus,
  AgentLocation,
  LocationStockBreakdown,
  StockBreakdownResponse,
  AgentStockSettings,
} from './hooks/useInventoryAgent';
export { useStockAssistant, mapVariantToEntity, parsePackingString } from './hooks/useStockAssistant';
export type {
  StockMovementPayload,
  StockVoucherMetadata,
  MappedCatalogueProduct,
  ParsedPacking,
} from './hooks/useStockAssistant';
export { deduplicatePhotoUrls, getPhotoFingerprint } from './utils/mediaUtils';

// Real-Time Live Inventory IndexedDB & SSE exports
export {
  openInventoryDB,
  upsertLiveStock,
  bulkUpsertLiveStocks,
  getLiveStock,
  getLiveStocksByVariant,
  clearLiveInventoryCache,
  buildLiveStockKey,
} from './utils/inventoryDB';
export type { LiveInventoryRecord } from './utils/inventoryDB';

export {
  initInventorySSE,
  closeInventorySSE,
  isInventorySSEConnected,
  subscribeStockUpdate,
  subscribeConnectionStatus,
  notifyCacheCleared,
  notifyStockChanged,
  INVENTORY_STOCK_UPDATED_EVENT,
  INVENTORY_BROADCAST_CHANNEL,
} from './utils/inventorySSEClient';
export type { StockUpdateListener, ConnectionStatusListener } from './utils/inventorySSEClient';

// Event-Driven Inventory Stock & Batch Request Queue
export {
  initInventoryStockQueue,
  dispatchInventoryStockRequest,
  dispatchInventoryBatchRequest,
  dispatchInventorySerialRequest,
  lookupAvailableSerialUnit,
  lookupAvailableBatches,
  fetchInventorySettings,
  requestInventoryEndpoint,
  subscribeVariantStock,
  subscribeVariantBatches,
  INVENTORY_STOCK_REQUEST_EVENT,
  INVENTORY_BATCH_REQUEST_EVENT,
  INVENTORY_BATCH_UPDATED_EVENT,
} from './utils/inventoryStockQueue';
export type {
  InventoryStockRequestDetail,
  InventoryBatchRequestDetail,
  InventorySerialRequestDetail,
  SerialUnitLookupMatch,
  BatchLookupMatch,
} from './utils/inventoryStockQueue';

export {
  parseDate,
  isSameDay,
  formatDateDivider,
  formatTime,
  formatCardTimestamp,
} from './utils/chatDateUtils';

export { useAgentStockSetting } from './hooks/useAgentStockSetting';
export type { OperationPlaceholders } from './hooks/useAgentStockSetting';

export { submitDirectReceive } from './services/directReceiveService';
export type { DirectReceivePayload } from './services/directReceiveService';

export {
  ENTITY_TYPE_PURCHASE_ORDER,
  PO_MEDIA_FOLDER,
  ENTITY_TYPE_GRN,
  GRN_MEDIA_FOLDER,
  MAX_ENTITY_ATTACHMENTS,
  createDraftToken,
  normalizeAttachmentUrl,
  attachmentUrlsMatch,
  resolveAttachmentMediaUrl,
  listDraftAttachments,
  listEntityAttachments,
  bindDraftAttachments,
  syncDraftAttachmentUrls,
  syncEntityAttachmentUrls,
} from './utils/entityAttachments';
export type { EntityAttachment } from './utils/entityAttachments';



