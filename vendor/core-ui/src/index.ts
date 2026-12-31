export { apiClient, getWorkspaceFromUrl, resolveTenantByCode, clearActiveWorkspace, createApiClient, getDefaultBackendUrl, getBaseUrl } from './api/client';
export { resolveTenantCodeFromServer } from './api/tenantResolution';
export { applyNativePackageTenantLock } from './native/tenantPackage';
export type { TenantMetadata } from './api/client';
export { fetchSelectOptions } from './api/selectService';
export type { FetchSelectOptionsParams } from './api/selectService';
export { registerThreadTransport, getThreadTransport } from './api/threadTransport';
export type { ThreadTransport } from './api/threadTransport';
export { useMediaQuery, useIsMobile } from './hooks/useMediaQuery';
export { useRefreshOnVisible } from './hooks/useRefreshOnVisible';
export { useClipboardImageUpload } from './hooks/useClipboardImageUpload';
export { useMediaUpload } from './hooks/useMediaUpload';
export type { UseMediaUploadOptions, UseMediaUploadReturn } from './hooks/useMediaUpload';
export { useMedia } from './hooks/useMedia';
export type { UseMediaOptions, UseMediaReturn } from './hooks/useMedia';

// Local-First SQLite Storage (@geeksman/core-ui/local-db)
export {
  BaseRepository,
  LocalDB,
  LocalDBFactory,
  initializeLocalDatabases,
  ensureLocalDatabasesBooted,
  registerLocalDatabaseBootTask,
  getDeviceSetting,
  setDeviceSetting,
  deleteDeviceSetting,
  Migrator,
  loadSqlMigrations,
  TauriSqliteDriver,
  CapacitorSqliteDriver,
  WebSqliteDriver,
  emitResourceEvent,
  subscribeResourceEvent,
  registerLoginCallback,
  registerLogoutCallback,
  emitLoginEvent,
  emitLogoutEvent,
} from './local-db';
export type {
  AuthLifecycleContext,
  AuthLifecycleCallback,
  ResourceEvent,
  ResourceEventType,
  RepositoryExecutor,
  OpfsWorkerBridge,
  DBScope,
  Migration,
  QueryResult,
  RuntimePlatform,
  StorageDriver,
  Transaction,
} from './local-db';
export { OutboxRepository } from './repositories/OutboxRepository';
export type { CoreOutboxRow } from './repositories/OutboxRepository';

// Native Bridge & Push Notifications (Capacitor)
export { usePushNotifications, unregisterPushNotifications, isNativePlatform, getNativePlatform, getCapacitor, checkNotificationPermission, useNotificationPermission } from './native/usePushNotifications';
export {
  shouldDisableServiceWorker,
  isDesktopPlatform,
  isWailsDesktop,
  isTauriDesktop,
  getDesktopShellInfo,
} from './native/platform';
export type { DesktopShellInfo } from './native/platform';
export { SystemDiagnosticsModal } from './components/SystemDiagnostics';
export type { SystemDiagnosticsModalProps } from './components/SystemDiagnostics';
export { useSystemDiagnostics } from './hooks/useSystemDiagnostics';
export { syncNativePushConfig, clearNativePushConfig } from './native/pushSyncBridge';
export type { NotificationPermissionState, UsePushNotificationsOptions } from './native/usePushNotifications';
export { useNativeDevice } from './native/useNativeDevice';
export type { UseNativeDeviceOptions } from './native/useNativeDevice';
export { useBarcodeScanner } from './native/useBarcodeScanner';
export type { BarcodeScanResult } from './native/useBarcodeScanner';
export { useAppUpdater, compareSemver } from './native/useAppUpdater';
export type { AppVersionInfo, UseAppUpdaterOptions } from './native/useAppUpdater';
export { AppUpdateModal } from './native/AppUpdateModal';
export type { AppUpdateModalProps } from './native/AppUpdateModal';
export { AppUpdateBanner } from './native/AppUpdateBanner';
export type { AppUpdateBannerProps } from './native/AppUpdateBanner';
export { PlayStoreUpdateBanner } from './native/PlayStoreUpdateBanner';
export type { PlayStoreUpdateBannerProps } from './native/PlayStoreUpdateBanner';
export { NativeStoreUpdateBanner } from './native/NativeStoreUpdateBanner';
export type { NativeStoreUpdateBannerProps } from './native/NativeStoreUpdateBanner';
export { WebBundleUpdateBanner } from './native/WebBundleUpdateBanner';
export type { WebBundleUpdateBannerProps } from './native/WebBundleUpdateBanner';
export { GooglePlayStyleUpdateSheet } from './native/GooglePlayStyleUpdateSheet';
export type { GooglePlayStyleUpdateSheetProps } from './native/GooglePlayStyleUpdateSheet';
export { WebAppUpdateBanner } from './components/WebAppUpdateBanner';
export type { WebAppUpdateBannerProps } from './components/WebAppUpdateBanner';
export { StorageExplorerPanel } from './components/StorageExplorer/StorageExplorerPanel';
export { useStorageExplorer } from './components/StorageExplorer/useStorageExplorer';
export type { DBExplorerEntry, DBQueryResult } from './components/StorageExplorer/useStorageExplorer';
export { SamwadFloatingBar } from './components/SamwadAssistant/SamwadFloatingBar';
export type { SamwadFloatingBarProps } from './components/SamwadAssistant/SamwadFloatingBar';
export { AppErrorBoundary } from './components/AppErrorBoundary';
export type { AppErrorBoundaryProps } from './components/AppErrorBoundary';
export { GlobalDevModeGesture } from './components/GlobalDevModeGesture';
export type { GlobalDevModeGestureProps } from './components/GlobalDevModeGesture';
export { GeeksmanAppShell } from './components/GeeksmanAppShell';
export type { GeeksmanAppShellProps } from './components/GeeksmanAppShell';
export { getNativeInstallSource, isPlayStoreInstall, checkPlayStoreUpdate, triggerPlayStoreUpdate } from './native/appInstallSource';
export type { InstallSourceResult, PlayStoreUpdateStatus } from './native/appInstallSource';
export { InstallChoiceModal } from './native/InstallChoiceModal';
export type { InstallChoiceModalProps } from './native/InstallChoiceModal';
export { NativeContainer } from './native/NativeContainer';
export type { NativeContainerProps } from './native/NativeContainer';
export type { DeviceRegistrationPayload, PushNotificationData, NativePlatform } from './native/types';

export { Button } from './components/Button';
export { Input } from './components/Input';
export { DecimalInput } from './components/DecimalInput';
export type { DecimalInputProps } from './components/DecimalInput';
export { SearchInput } from './components/SearchInput';
export type { SearchInputProps } from './components/SearchInput';
export { Layout, TabActiveContext, useIsTabActive, updateTabTitle, closeTab, closeAllTabs } from './components/Layout/Layout';
export type { LayoutProps, NavItem } from './components/Layout/Layout';
export { UIRegistry } from './registry/registry';
export type { RouteConfig, NavItemConfig, SearchItemConfig, PartyDataBridge } from './registry/registry';
export { DataTable } from './components/DataTable.desktop';
export type { Column } from './components/DataTable.desktop';
export { CardDataList } from './components/CardDataList';
export type { CardDataListProps } from './components/CardDataList';
export { CardDataListMobile } from './components/CardDataList.mobile';
export type { CardDataListMobileProps } from './components/CardDataList.mobile';
export { WhatsAppDataList, WhatsAppDataListDesktop, WhatsAppDataListMobile, WhatsAppListItem } from './components/WhatsAppDataList';
export type { WhatsAppDataListProps, WhatsAppListItemData, WhatsAppFilterPill } from './components/WhatsAppDataList';
export { ToastProvider, useToast, dispatchGlobalToast } from './components/Toast/Toast';
export type { ToastType } from './components/Toast/Toast';
export { Select } from './components/Select';
export type { SelectProps, SelectOption, SelectAsyncConfig } from './components/Select';
export { SearchableEntitySelect, normalizeSearchToken } from './components/SearchableEntitySelect';
export type { SearchableEntitySelectProps } from './components/SearchableEntitySelect';
export * from './icons';
export { TableRowActions } from './components/TableRowActions';
export type { TableRowActionsProps } from './components/TableRowActions';
export { ConfirmModal } from './components/ConfirmModal';
export { DocumentPreviewModal } from './components/DocumentPreviewModal';
export type { DocumentPreviewModalProps } from './components/DocumentPreviewModal';
export { ImageLightboxModal } from './components/ImageLightboxModal';
export type { ImageLightboxModalProps } from './components/ImageLightboxModal.types';
export {
  CameraCaptureModal,
  CameraCaptureModalDesktop,
  CameraCaptureModalMobile,
} from './components/CameraCaptureModal';
export type { CameraCaptureModalProps } from './components/CameraCaptureModal';
export {
  ImageEditorModal,
  ImageEditorModalDesktop,
  ImageEditorModalMobile,
  useImageEditor,
  COLOR_PALETTE,
  STROKE_WIDTH_MAP,
} from './components/ImageEditor';
export type {
  ImageEditorModalProps,
  ImageEditorResult,
  EditorToolMode,
  CropRect,
  AspectRatioOption,
  StrokeWidthPreset,
  EditorStroke,
  EditorShape,
  EditorTextItem,
} from './components/ImageEditor';
export { Profile } from './components/Profile';
export { ProfileMobile } from './components/ProfileMobile';
export { ImageUpload } from './components/ImageUpload';
export { useFormKeyboardShortcuts, useListKeyboardShortcuts, DEFAULT_SHORTCUTS, getShortcutBindings, matchShortcut } from './hooks/useKeyboardShortcuts';
export {
  shortcutManager,
  ShortcutProvider,
  ShortcutsHelpModal,
  useShortcutScope,
  useShortcutAction,
  useRegisteredActions,
  normalizeShortcut,
  matchSingleCombo,
  eventToComboString,
  isInputElement,
} from './shortcuts';
export type {
  ShortcutProviderProps,
  ShortcutScope,
  ActionDefinition,
  BoundHandlerOptions,
  ShortcutBindingMap,
} from './shortcuts';
export { SpreadsheetGrid } from './components/SpreadsheetGrid';
export type { SpreadsheetColumn } from './components/SpreadsheetGrid';
export { CommandPalette } from './components/CommandPalette';
export type { CommandItem } from './components/CommandPalette';
export { PortalConfigModal } from './components/PortalConfigModal';
export {
  getAppConfig,
  initAppConfig,
  initializeConfig,
  resolveAppConfig,
  isBusinessWorkspace,
  resolveTenantFromUrl,
} from './config';
export type { BaseAppConfig, AppConfig, EnvironmentType, EnvironmentConfigs } from './config';
export { useAppConfig } from './hooks/useAppConfig';
export type { UseAppConfigReturn } from './hooks/useAppConfig';
export { AboutApp } from './components/AboutApp';
export type { AboutAppProps } from './components/AboutApp';
export { VersionModal } from './components/VersionModal';
export type { VersionModalProps } from './components/VersionModal';
export { VersionBadge } from './components/VersionBadge';
export type { VersionBadgeProps } from './components/VersionBadge';
export { SystemVersionModal, SystemVersionBadge } from './components/SystemVersion';
export type { SystemVersionModalProps, SystemVersionBadgeProps } from './components/SystemVersion';
export { useAppVersion } from './hooks/useAppVersion';
export type { AppVersionState, BackendVersionData } from './hooks/useAppVersion';
export { useWebAppUpdater } from './hooks/useWebAppUpdater';
export type { UseWebAppUpdaterOptions, WebAppUpdaterState, BundleDownloadProgress } from './hooks/useWebAppUpdater';
export { useSystemVersion } from './hooks/useSystemVersion';
export type { SystemVersionInfo } from './hooks/useSystemVersion';
export { HelpGuide } from './components/HelpGuide';
export { STATES_MAP, INDIAN_STATES_GST_OPTIONS, INDIAN_STATES_OPTIONS, findMatchingStateOption } from './constants';
export { ImportWizard } from './components/ImportWizard/ImportWizard';
export { ImportHistoryPage } from './components/ImportWizard/ImportHistoryPage';
export type { ImportHistoryPageProps } from './components/ImportWizard/ImportHistoryPage';
export { useImportService } from './hooks/useImportService';
export { downloadFile, isDesktopEnvironment } from './utils/downloader';
export { Loader } from './components/Loader';
export type { LoaderProps } from './components/Loader';
export { GalaxyLoader } from './components/GalaxyLoader';
export type { GalaxyLoaderProps } from './components/GalaxyLoader';
export { GeeksmanOSLoader } from './components/GeeksmanOSLoader';
export type { GeeksmanOSLoaderProps } from './components/GeeksmanOSLoader';
export { SamwadAppLoader } from './components/SamwadAppLoader';
export type { SamwadAppLoaderProps } from './components/SamwadAppLoader';
export { SwipeableContainer } from './components/SwipeableContainer';
export type { SwipeableContainerProps } from './components/SwipeableContainer';
export { PrintPage } from './components/PrintPage';
export { printHTML } from './utils/printHelper';
export { BarcodeQRScannerModal } from './components/BarcodeQRScannerModal';
export type { BarcodeQRScannerModalProps } from './components/BarcodeQRScannerModal';
export { DocumentScannerModal, tryNativeCapacitorDocScan } from './components/DocumentScannerModal';
export type {
  DocumentScannerModalProps,
  Point2D,
  QuadPoints,
  ScanFilterMode,
} from './components/DocumentScannerModal';
export { useBarcodeLookup } from './hooks/useBarcodeLookup';
export type { UseBarcodeLookupOptions, UseBarcodeLookupReturn } from './hooks/useBarcodeLookup';
export { saveFormDraft, getFormDraft, clearFormDraft } from './utils/draftStore';
export { useFormDraft, DraftBanner, discardFormAndCloseTab } from './hooks/useFormDraft';
export type { UseFormDraftOptions, UseFormDraftReturn, DraftBannerProps } from './hooks/useFormDraft';
export { DraftBanner as DraftBannerComponent } from './components/DraftBanner';
export { isMobileDevice } from './utils/device';
export { resolveMediaUrl, uploadMediaFile, toRelativeMediaUrl, getActiveTenant, extractClipboardImageFiles } from './utils/media';
export {
  ENTITY_TYPE_PURCHASE_ORDER,
  PO_MEDIA_FOLDER,
  ENTITY_TYPE_GRN,
  GRN_MEDIA_FOLDER,
  MAX_ENTITY_ATTACHMENTS,
  registerEntityAttachmentBridge,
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
export type { EntityAttachment, EntityAttachmentBridge } from './utils/entityAttachments';
export {
  WhatsAppImageLightbox,
  WhatsAppImageLightboxDesktop,
  WhatsAppImageLightboxMobile,
} from './components/WhatsAppImageLightbox/WhatsAppImageLightbox';
export type {
  WhatsAppImageLightboxProps,
  LightboxImageItem,
} from './components/WhatsAppImageLightbox/WhatsAppImageLightbox.types';
export type { ResolveMediaOptions, UploadMediaOptions } from './utils/media';
export { compressImageFile } from './utils/imageCompressor';
export type { ImageCompressionOptions } from './utils/imageCompressor';
export { getDocTheme, getDocumentExtension, isDocumentFile, isUrlString, extractMediaUrl } from './utils/document';
export type { DocTheme, DocumentCategory } from './utils/document';
export {
  MEDIA_CACHE_NAME,
  LEGACY_MEDIA_CACHE_NAME,
  getMediaCacheKey,
  getMemoryCachedUrl,
  getCachedMediaUrl,
  saveBlobToMediaCache,
  preloadMediaUrl,
  preloadMediaBatch,
  useCachedMediaUrl,
  useCachedMedia,
  clearMediaCache,
  getMediaCacheStats,
  listCachedMedia,
  listCachedMediaFolders,
  getCachedMediaPreviewUrl,
  evictMediaCacheIfNeeded,
  removeCachedMedia,
} from './utils/mediaCache';
export type {
  CachedMediaEntry,
  CachedMediaFolder,
  MediaCacheSortField,
  MediaCacheSortDir,
} from './utils/mediaCache';
export {
  getMediaFileDriver,
  OpfsMediaFileDriver,
  CapacitorMediaFileDriver,
  TauriMediaFileDriver,
} from './utils/mediaFileDriver';
export type { MediaFileDriver, MediaDriverName } from './utils/mediaFileDriver';
export {
  kvGet,
  kvSet,
  kvDelete,
  kvClearNamespace,
  getKvDB,
} from './utils/kvStore';
export type { KvScope } from './utils/kvStore';
export { CachedImage } from './components/CachedImage';
export type { CachedImageProps } from './components/CachedImage';
export { ImageThumbnailWithZoom } from './components/ImageThumbnailWithZoom';
export type { ImageThumbnailWithZoomProps } from './components/ImageThumbnailWithZoom';

// Mobile Navigation, DataList & 3D Tab Switcher System
export { MobileTabSwitcher3D } from './components/Mobile/MobileTabSwitcher3D';
export type { MobileTabSwitcher3DProps } from './components/Mobile/MobileTabSwitcher3D';
export { MobileAppFolderModal } from './components/Mobile/MobileAppFolderModal';
export type { MobileAppFolderModalProps } from './components/Mobile/MobileAppFolderModal';
export { MobileBottomNavWithTabs } from './components/Mobile/MobileBottomNavWithTabs';
export type { MobileBottomNavWithTabsProps, MobileNavItemConfig } from './components/Mobile/MobileBottomNavWithTabs';
export { useMobileBottomNav, setMobileBottomNavVisibility } from './hooks/useMobileBottomNav';
export { MobileBottomBanner } from './components/Mobile/MobileBottomBanner';
export type { MobileBottomBannerProps } from './components/Mobile/MobileBottomBanner';
export { MobileTable } from './components/Mobile/MobileTable';
export type { MobileTableProps, MobileTableColumn } from './components/Mobile/MobileTable';
export { MobileSearchBar } from './components/Mobile/MobileSearchBar';
export type { MobileSearchBarProps } from './components/Mobile/MobileSearchBar';
export { MobileFAB } from './components/Mobile/MobileFAB';
export type { MobileFABProps } from './components/Mobile/MobileFAB';
export { DataListMobile } from './components/DataList/DataListMobile';
export type { DataListMobileProps, DataListFilterOption, DataListCardProps, DataListDetailSection, DataListDetailConfig } from './components/DataList/DataListMobile';
export { WhatsAppRecordChatView } from './components/DataList/WhatsAppRecordChatView';
export type { WhatsAppRecordChatViewProps } from './components/DataList/WhatsAppRecordChatView';
export type { AppTab, AppFolderItem, AppFolderGroup } from './types/MobileTabTypes';

// Form Defaults & Dynamic Configuration System (IndexedDB + API)
export { saveStoredFormDefaults, getStoredFormDefaults, clearStoredFormDefaults } from './utils/defaultsStore';
export { saveStoredSettings, getStoredSettings } from './utils/settingsStore';
export { migrateAllLegacyCoreIndexedDBs } from './utils/migrateLegacyCoreIDBs';
export { useFormDefaults } from './hooks/useFormDefaults';
export type { UseFormDefaultsOptions, UseFormDefaultsReturn } from './hooks/useFormDefaults';
export { FormDefaultsConfig } from './components/FormDefaults/FormDefaultsConfig';
export { fetchFormConfiguration, saveFormConfiguration } from './components/FormDefaults/useFormDefaultsConfig';
export type { FormDefaultFieldDefinition, FormDefaultsConfigProps } from './components/FormDefaults/FormDefaultsConfig';
export { QuickMasterModal } from './components/QuickMasterModal';
export type { QuickMasterModalProps } from './components/QuickMasterModal';
export {
  registerQuickModalRenderer,
  getQuickModalRenderer,
  QuickEntityModalHost,
} from './components/QuickModalRegistry';
export type {
  QuickModalEntityType,
  QuickModalBaseProps,
  QuickModalRenderer,
  QuickEntityModalHostProps,
} from './components/QuickModalRegistry';

// 3D Volumetric Vector Icons Suite
export * from './components/icons3d';

// Postal Code & Address Autofill Subsystem


// Local-First Event Stream, IndexedDB Store & Offline Outbox Engine
export * from './eventstream';

// Fast Keyboard-Centric Voucher & Billing Engine
export * from './components/FastVoucher';

// Multi-Branch Scoping, Switcher & Context Subsystem
export { BranchProvider, useBranch, performBranchSwitchReload } from './context/BranchContext';
export type { BranchInfo, BranchContextType } from './context/BranchContext';
export { BranchSelector } from './components/BranchSelector';
export type { BranchSelectorProps } from './components/BranchSelector';
export { BranchTeamStaffPicker } from './components/BranchTeamStaffPicker';
export type { BranchTeamStaffPickerProps } from './components/BranchTeamStaffPicker';

// Authentication & Current User Utilities
export {
  getCurrentUser,
  setCurrentUser,
  clearCurrentUser,
  isMessageFromSelf,
  getAuthToken,
  setAuthToken,
  clearAuthToken
} from './utils/auth';
export type { CurrentUser } from './utils/auth';
export { formatWhatsAppTime } from './utils/formatTime';

// Common App Installation & Update Notice System
export * from './components/AppNotice';

// Universal Document & Invoicing Template Engine
export * from './template-engine';

// Unified Multi-Tenant Login & Workspace Switching System
export * from './components/Login';
export { useLogin, useLogout } from './hooks/useAuth';
export type { LoginParams, LoginResult, UseLoginReturn, LogoutOptions, UseLogoutReturn, AuthRole } from './hooks/useAuth';

// Developer Options & Dynamic Server Configuration
export { DevServerModal } from './components/DevServerModal';
export type { DevServerModalProps } from './components/DevServerModal';
export { useDevModeTrigger } from './hooks/useDevModeTrigger';
export type { UseDevModeTriggerOptions } from './hooks/useDevModeTrigger';
export { usePlatformVersions } from './hooks/usePlatformVersions';
export type { PlatformVersionsState } from './hooks/usePlatformVersions';

// Conversational Agent Subsystem
export * from './agents/types';
export * from './agents/registry';
export { VerifiedBlueTick } from './components/agent/VerifiedBlueTick';
export type { VerifiedBlueTickProps } from './components/agent/VerifiedBlueTick';
export { AgentAvatar } from './components/agent/AgentAvatar';
export type { AgentAvatarProps } from './components/agent/AgentAvatar';
export { AgentRoomPage, SamwadAgentRoomPage } from './components/agent/AgentRoomPage';
export type { AgentRoomPageProps } from './components/agent/AgentRoomPage';
export { AgentInfoModal } from './components/agent/AgentInfoModal';
export type { AgentInfoModalProps } from './components/agent/AgentInfoModal';
export { AgentChatView } from './components/agent/AgentChatView';
export type { AgentChatViewProps } from './components/agent/AgentChatView';
export {
  OperationCardShell,
  OperationCardShellDesktop,
  OperationCardShellMobile,
} from './components/agent/OperationCardShell';
export type { OperationCardShellProps } from './components/agent/OperationCardShell';
export { CompactQuantityTaker } from './components/agent/CompactQuantityTaker';
export type { CompactQuantityTakerProps, MultiplierOption } from './components/agent/CompactQuantityTaker';
export { PhotoProofBar } from './components/agent/PhotoProofBar';
export type { PhotoProofBarProps } from './components/agent/PhotoProofBar';
export { useTenantUsers } from './hooks/useTenantUsers';
export type { TenantUserItem } from './hooks/useTenantUsers';

export { useCurrentUserPhoto } from './hooks/useCurrentUserPhoto';
export type { UseCurrentUserPhotoResult, UserPhotoCandidate } from './hooks/useCurrentUserPhoto';

export {
  formatSeriesPreview,
  fetchDocumentSeriesTypes,
  fetchDocumentSeriesList,
  createDocumentSeries,
  updateDocumentSeries,
  deleteDocumentSeries,
  setDefaultDocumentSeries,
} from './services/documentSeriesService';
export type {
  SeriesDomain,
  DocumentType,
  ResetPolicy,
  DocumentTypeMeta,
  DocumentSeries,
  ListSeriesParams,
  ListSeriesResponse,
  CreateSeriesPayload,
  UpdateSeriesPayload,
} from './services/documentSeriesService';
export { useDocumentSeries, dispatchDocumentSeriesUpdated, DOCUMENT_SERIES_UPDATED_EVENT } from './hooks/useDocumentSeries';
export type { UseDocumentSeriesOptions, UseDocumentSeriesResult } from './hooks/useDocumentSeries';
export { useDocumentSeriesManager } from './hooks/useDocumentSeriesManager';
export type { SeriesFormState, UseDocumentSeriesManagerOptions } from './hooks/useDocumentSeriesManager';
export {
  DocumentSeriesManager,
  DocumentSeriesManagerDesktop,
  DocumentSeriesManagerMobile,
  DocumentSeriesFormModal,
  SeriesPickerModal,
  SeriesSelectorPill,
} from './components/DocumentSeries';
export type {
  DocumentSeriesManagerProps,
  SeriesPickerModalProps,
  SeriesSelectorPillProps,
} from './components/DocumentSeries';
export * from './components/FastPayment';
export { Z_INDEX } from './constants';
export {
  useUnsavedChangesGuard,
  registerTabDirtyGuard,
  hasDirtyTabGuard,
  checkDirtyTabs,
} from './hooks/useUnsavedChangesGuard';
export type {
  DirtyGuardCheck,
  UseUnsavedChangesGuardOptions,
  UnsavedConfirmModalProps,
  UseUnsavedChangesGuardResult,
} from './hooks/useUnsavedChangesGuard';

// Canonical Date/Time Formatting & Durable Transactional Outbox Primitives
export {
  parseDate,
  isSameDay,
  formatDateDivider,
  formatTime,
  formatCardTimestamp,
  formatWhatsAppDate,
} from './utils/formatTime';
export {
  nextOutboxClientMsgId,
  enqueueTypedOutboxItem,
  getPendingTypedOutboxItems,
  markTypedOutboxSending,
  markTypedOutboxFailed,
  removeTypedOutboxItem,
} from './utils/outboxStore';
export type { TypedOutboxEntry } from './utils/outboxStore';
export { useOutboxMutation } from './hooks/useOutboxMutation';
export type {
  UseOutboxMutationOptions,
  UseOutboxMutationResult,
} from './hooks/useOutboxMutation';

// Register Fast Voucher as an operational card for conversational and chat views
import React from 'react';
import { registerOperationalCard } from './agents/registry';
import { FastVoucherCard } from './components/FastVoucher';

const FastVoucherOperationalCard: React.FC<any> = (props) => {
  const data = props.data || props.card?.data || {};
  return React.createElement(FastVoucherCard, {
    voucherType: data.voucherType || data.voucher_type || 'sales_voucher',
    documentTitle: data.documentTitle || data.document_title || data.title || 'Fast Voucher',
    fullWidth: true,
    maxWidth: '100%',
    ...data,
    ...props,
  });
};

if (typeof registerOperationalCard === 'function') {
  registerOperationalCard('fast_voucher', FastVoucherOperationalCard as any);
  registerOperationalCard('fast_voucher_card', FastVoucherOperationalCard as any);
  registerOperationalCard('operational_fast_voucher', FastVoucherOperationalCard as any);
}

export type {
  InventoryStockUpdatedDetail,
  InventoryBatchUpdatedItem,
  InventoryBatchUpdatedDetail,
  InventorySerialUpdatedItem,
  InventorySerialUpdatedDetail,
} from './types/inventoryEvents';
export { fetchAllPaginated, subscribeExportProgress } from './utils/paginationExport';
export type { ExportProgress } from './utils/paginationExport';

// Global Dev Assistant (SQLite, Media Cache, Version, Crash & Error Inspector)
export {
  DevAssistantModal,
  DevAssistantLogo,
  DevAssistantErrorBoundary,
  openDevAssistant,
  toggleDevAssistant,
} from './components/DevAssistant';
export type { DevAssistantModalProps, DevAssistantTab } from './components/DevAssistant';
export {
  initCrashLogger,
  recordCrashEntry,
  getCrashEntries,
  clearCrashEntries,
  subscribeCrashEntries,
} from './utils/crashLogger';
export type { CrashEntryKind, CrashLogEntry } from './utils/crashLogger';
export {
  formatBytes,
  inspectOpfsFiles,
  inspectIndexedDBs,
  inspectMediaCache,
  inspectServiceWorkers,
} from './utils/devStorageInspector';
export type {
  OpfsFileEntry,
  OpfsInspectionResult,
  IndexedDbInfo,
  SqliteTableInfo,
  SqliteQueryResult,
  MediaCacheInspectionResult,
  ServiceWorkerInspection,
} from './utils/devStorageInspector';

export { tasksLogoUrl, geeksmanLogoUrl } from './assets';



