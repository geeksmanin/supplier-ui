import { useState, useEffect, useCallback, useRef } from 'react';
import { useAppVersion } from '../../hooks/useAppVersion';
import { getCurrentUser } from '../../utils/auth';
import { clearMediaCache } from '../../utils/mediaCache';
import {
  CrashEntryKind,
  CrashLogEntry,
  clearCrashEntries,
  initCrashLogger,
  recordCrashEntry,
  subscribeCrashEntries,
} from '../../utils/crashLogger';
import {
  CachedMediaEntry,
  IndexedDbInfo,
  MediaCacheInspectionResult,
  OpfsInspectionResult,
  ServiceWorkerInspection,
  SqliteQueryResult,
  SqliteTableInfo,
  deleteMediaCacheItem,
  formatBytes,
  getMediaCachePreviewUrl,
  inspectIndexedDBs,
  inspectMediaCache,
  inspectOpfsFiles,
  inspectServiceWorkers,
  listOpfsSqliteTables,
  runOpfsSqliteQuery,
} from '../../utils/devStorageInspector';
import {
  DevAssistantTab,
  DevAssistantViewMode,
  DevChatCardType,
  DevChatMessage,
} from './DevAssistantModal.types';

let msgSeq = 0;
function nextMsgId(): string {
  msgSeq += 1;
  return `gdev-msg-${Date.now()}-${msgSeq}`;
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function useDevAssistant(isOpen: boolean, initialTab: DevAssistantTab = 'version') {
  const [viewMode, setViewMode] = useState<DevAssistantViewMode>('chat');
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<DevAssistantTab>(initialTab);
  const appVersion = useAppVersion();

  const [messages, setMessages] = useState<DevChatMessage[]>(() => [
    {
      id: nextMsgId(),
      sender: 'assistant',
      text: 'Hi! I am your Geeksman Dev Assistant. Ask me about SQLite databases & sizes, cached media, app version, or browser crashes & errors — or type any SQL query!',
      timestamp: nowTimeLabel(),
      cardType: 'help',
    },
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const lastInitialTabRef = useRef<DevAssistantTab>(initialTab);

  // Version & SW state
  const [swInfo, setSwInfo] = useState<ServiceWorkerInspection>({
    supported: false,
    controllerUrl: null,
    registrations: [],
  });
  const [bundleMetaVersion, setBundleMetaVersion] = useState<string>('');

  // SQLite & OPFS state
  const [opfs, setOpfs] = useState<OpfsInspectionResult | null>(null);
  const [indexedDbs, setIndexedDbs] = useState<IndexedDbInfo[]>([]);
  const [selectedDbPath, setSelectedDbPath] = useState<string>('');
  const [tables, setTables] = useState<SqliteTableInfo[]>([]);
  const [tablesError, setTablesError] = useState<string>('');
  const [querySql, setQuerySql] = useState<string>('SELECT name, type FROM sqlite_master ORDER BY name;');
  const [queryResult, setQueryResult] = useState<SqliteQueryResult | null>(null);
  const [isLoadingSqlite, setIsLoadingSqlite] = useState<boolean>(false);
  const [isRunningQuery, setIsRunningQuery] = useState<boolean>(false);

  // Media Cache state
  const [mediaCache, setMediaCache] = useState<MediaCacheInspectionResult | null>(null);
  const [mediaSearch, setMediaSearch] = useState<string>('');
  const [isLoadingMedia, setIsLoadingMedia] = useState<boolean>(false);
  const [previewEntry, setPreviewEntry] = useState<CachedMediaEntry | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isClearMediaConfirmOpen, setIsClearMediaConfirmOpen] = useState<boolean>(false);

  // Crashes & Errors state
  const [crashes, setCrashes] = useState<CrashLogEntry[]>([]);
  const [crashFilter, setCrashFilter] = useState<'all' | CrashEntryKind>('all');
  const [expandedCrashId, setExpandedCrashId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string>('');

  const appendAssistantMessage = useCallback((text: string, cardType?: DevChatCardType) => {
    setMessages((prev) => [
      ...prev,
      { id: nextMsgId(), sender: 'assistant', text, timestamp: nowTimeLabel(), cardType },
    ]);
  }, []);

  useEffect(() => {
    initCrashLogger();
    return subscribeCrashEntries(setCrashes);
  }, []);

  useEffect(() => {
    if (initialTab && initialTab !== lastInitialTabRef.current) {
      lastInitialTabRef.current = initialTab;
      setActiveTab(initialTab);
      setIsMinimized(false);
      if (initialTab === 'crashes') {
        appendAssistantMessage('Showing captured App Crashes & Runtime Errors:', 'crashes');
      }
    }
  }, [initialTab, appendAssistantMessage]);

  const refreshVersion = useCallback(async () => {
    const meta = document.querySelector('meta[name="app-bundle-version"]')?.getAttribute('content') || '';
    setBundleMetaVersion(meta);
    const sw = await inspectServiceWorkers();
    setSwInfo(sw);
  }, []);

  const selectOpfsDb = useCallback(async (path: string) => {
    setSelectedDbPath(path);
    setTables([]);
    setTablesError('');
    setQueryResult(null);
    if (!path) return;
    setIsLoadingSqlite(true);
    try {
      const res = await listOpfsSqliteTables(path);
      setTables(res.tables);
      if (res.error) setTablesError(res.error);
      if (res.tables.length > 0) {
        const safeTbl = res.tables[0].name.replace(/"/g, '""');
        const initialSql = `SELECT * FROM "${safeTbl}" LIMIT 50;`;
        setQuerySql(initialSql);
        const queryRes = await runOpfsSqliteQuery(path, initialSql);
        setQueryResult(queryRes);
      }
    } finally {
      setIsLoadingSqlite(false);
    }
  }, []);

  const refreshSqlite = useCallback(async () => {
    setIsLoadingSqlite(true);
    try {
      const [opfsRes, idbRes] = await Promise.all([inspectOpfsFiles(), inspectIndexedDBs()]);
      setOpfs(opfsRes);
      setIndexedDbs(idbRes);

      const firstSqlite = opfsRes.files.find((f) => f.kind === 'db');
      if (firstSqlite && !selectedDbPath) {
        await selectOpfsDb(firstSqlite.path);
      }
      return { opfsRes, idbRes };
    } finally {
      setIsLoadingSqlite(false);
    }
  }, [selectedDbPath, selectOpfsDb]);

  const inspectTable = useCallback(
    async (tableName: string) => {
      if (!selectedDbPath) return;
      const safeTbl = tableName.replace(/"/g, '""');
      const sql = `SELECT * FROM "${safeTbl}" LIMIT 50;`;
      setQuerySql(sql);
      setIsRunningQuery(true);
      try {
        const res = await runOpfsSqliteQuery(selectedDbPath, sql);
        setQueryResult(res);
      } finally {
        setIsRunningQuery(false);
      }
    },
    [selectedDbPath]
  );

  const executeSql = useCallback(
    async (overrideSql?: string) => {
      const targetSql = (overrideSql ?? querySql).trim();
      if (!selectedDbPath || !targetSql) return null;
      setIsRunningQuery(true);
      try {
        const res = await runOpfsSqliteQuery(selectedDbPath, targetSql);
        setQueryResult(res);
        return res;
      } finally {
        setIsRunningQuery(false);
      }
    },
    [selectedDbPath, querySql]
  );

  const refreshMedia = useCallback(async () => {
    setIsLoadingMedia(true);
    try {
      const res = await inspectMediaCache();
      setMediaCache(res);
      return res;
    } finally {
      setIsLoadingMedia(false);
    }
  }, []);

  const openMediaPreview = useCallback(
    async (entry: CachedMediaEntry) => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewEntry(entry);
      const url = await getMediaCachePreviewUrl(entry);
      setPreviewUrl(url);
    },
    [previewUrl]
  );

  const closeMediaPreview = useCallback(() => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewEntry(null);
    setPreviewUrl(null);
  }, [previewUrl]);

  const deleteMediaItem = useCallback(
    async (entry: CachedMediaEntry) => {
      await deleteMediaCacheItem(entry);
      if (previewEntry?.id === entry.id) {
        closeMediaPreview();
      }
      await refreshMedia();
      setStatusBanner(`Removed cached item (${entry.source})`);
    },
    [previewEntry, closeMediaPreview, refreshMedia]
  );

  const confirmClearAllMedia = useCallback(async () => {
    setIsClearMediaConfirmOpen(false);
    await clearMediaCache();
    closeMediaPreview();
    await refreshMedia();
    setStatusBanner('Cleared all cached media');
    appendAssistantMessage('All cached media (IndexedDB, CacheStorage, and in-memory blobs) has been cleared.');
  }, [closeMediaPreview, refreshMedia, appendAssistantMessage]);

  const triggerTestError = useCallback(() => {
    recordCrashEntry({
      kind: 'error',
      message: 'Dev Assistant Diagnostic Test Error',
      stack: new Error('Diagnostic test stack trace').stack,
      source: 'DevAssistant.test',
    });
    setStatusBanner('Recorded diagnostic test error');
  }, []);

  const clearCrashes = useCallback(() => {
    clearCrashEntries();
    setExpandedCrashId(null);
    setStatusBanner('Cleared crash & error log');
  }, []);

  const sendMessage = useCallback(
    async (rawText?: string) => {
      const text = (rawText ?? chatInput).trim();
      if (!text) return;
      if (!rawText) setChatInput('');

      setMessages((prev) => [
        ...prev,
        { id: nextMsgId(), sender: 'user', text, timestamp: nowTimeLabel() },
      ]);

      const q = text.toLowerCase();
      const looksLikeSql = /^(select|pragma|with|explain)\b/i.test(text);

      if (looksLikeSql) {
        if (!selectedDbPath) {
          const fresh = await refreshSqlite();
          const firstDb = fresh?.opfsRes.files.find((f) => f.kind === 'db');
          if (!firstDb) {
            appendAssistantMessage('No OPFS SQLite database found to run that query against.', 'sqlite');
            return;
          }
          setQuerySql(text);
          const res = await runOpfsSqliteQuery(firstDb.path, text);
          setQueryResult(res);
          appendAssistantMessage(`Executed SQL on ${firstDb.path}:`, 'sql_result');
          return;
        }
        setQuerySql(text);
        const res = await executeSql(text);
        appendAssistantMessage(
          res?.error ? `SQL error on ${selectedDbPath}: ${res.error}` : `Query result on ${selectedDbPath}:`,
          'sql_result'
        );
        return;
      }

      if (q.includes('clear media')) {
        setIsClearMediaConfirmOpen(true);
        appendAssistantMessage('Please confirm clearing all cached media in the dialog.');
        return;
      }

      if (q.includes('clear crash') || q.includes('clear error')) {
        clearCrashes();
        appendAssistantMessage('Cleared all captured crash and error logs.', 'crashes');
        return;
      }

      if (q.includes('test error')) {
        triggerTestError();
        appendAssistantMessage('Triggered a diagnostic test error and logged it:', 'crashes');
        return;
      }

      if (q.includes('sqlite') || q.includes('db') || q.includes('database') || q.includes('table') || q.includes('size')) {
        setActiveTab('sqlite');
        const fresh = await refreshSqlite();
        const sqlBytes = fresh?.opfsRes.sqliteBytes || 0;
        const dbCount = fresh?.opfsRes.files.filter((f) => f.isSqlite).length || 0;
        appendAssistantMessage(
          `Found ${dbCount} SQLite file(s) (${formatBytes(sqlBytes)}) and ${fresh?.idbRes.length || 0} IndexedDB store(s):`,
          'sqlite'
        );
        return;
      }

      if (q.includes('media') || q.includes('cache') || q.includes('image')) {
        setActiveTab('media');
        const fresh = await refreshMedia();
        appendAssistantMessage(
          `Cached media: ${fresh?.entries.length || 0} item(s), total ${formatBytes(fresh?.totalBytes || 0)}.`,
          'media'
        );
        return;
      }

      if (q.includes('version') || q.includes('ota') || q.includes('sw') || q.includes('env') || q.includes('build')) {
        setActiveTab('version');
        await refreshVersion();
        appendAssistantMessage(
          `Current App Version: ${bundleMetaVersion || appVersion.webVersion} (${appVersion.activePlatform.toUpperCase()}):`,
          'version'
        );
        return;
      }

      if (q.includes('crash') || q.includes('error') || q.includes('bug') || q.includes('log')) {
        setActiveTab('crashes');
        appendAssistantMessage(`Captured ${crashes.length} crash/error entry(ies) in this browser:`, 'crashes');
        return;
      }

      appendAssistantMessage(
        'Here are the diagnostics I can inspect for you — tap any quick command or type a SQL query:',
        'help'
      );
    },
    [
      chatInput,
      selectedDbPath,
      refreshSqlite,
      executeSql,
      appendAssistantMessage,
      clearCrashes,
      triggerTestError,
      refreshMedia,
      refreshVersion,
      bundleMetaVersion,
      appVersion.webVersion,
      appVersion.activePlatform,
      crashes.length,
    ]
  );

  const copyDiagnosticsReport = useCallback(async () => {
    const user = getCurrentUser();
    const report = {
      generatedAt: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      user: user ? { userId: user.userId, tenantCode: user.tenantCode } : null,
      version: {
        webVersion: appVersion.webVersion,
        bundleMetaVersion,
        swCacheId: appVersion.swCacheId,
        androidVersion: appVersion.androidVersion,
        androidBuild: appVersion.androidBuild,
        desktopVersion: appVersion.desktopVersion,
        backendVersion: appVersion.backendVersion,
      },
      storage: {
        opfsTotalBytes: opfs?.totalBytes || 0,
        opfsSqliteBytes: opfs?.sqliteBytes || 0,
        opfsFilesCount: opfs?.files.length || 0,
        indexedDbCount: indexedDbs.length,
        mediaCacheTotalBytes: mediaCache?.totalBytes || 0,
        mediaCacheEntries: mediaCache?.entries.length || 0,
      },
      recentCrashes: crashes.slice(0, 20),
    };
    const json = JSON.stringify(report, null, 2);
    try {
      await navigator.clipboard?.writeText(json);
      setStatusBanner('Copied full diagnostics JSON to clipboard');
    } catch {
      setStatusBanner('Clipboard permission unavailable');
    }
  }, [appVersion, bundleMetaVersion, opfs, indexedDbs, mediaCache, crashes]);

  useEffect(() => {
    if (!isOpen) return;
    setStatusBanner('');
    setIsMinimized(false);
    refreshVersion();
    refreshSqlite();
    refreshMedia();
  }, [isOpen, refreshVersion, refreshSqlite, refreshMedia]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const filteredMedia = (mediaCache?.entries || []).filter((entry) => {
    if (!mediaSearch.trim()) return true;
    const q = mediaSearch.toLowerCase();
    return (
      entry.key.toLowerCase().includes(q) ||
      entry.mimeType.toLowerCase().includes(q) ||
      entry.cacheName.toLowerCase().includes(q)
    );
  });

  const filteredCrashes = crashes.filter((c) => (crashFilter === 'all' ? true : c.kind === crashFilter));

  return {
    viewMode,
    setViewMode,
    isMinimized,
    setIsMinimized,
    activeTab,
    setActiveTab,
    messages,
    chatInput,
    setChatInput,
    sendMessage,
    appVersion,
    swInfo,
    bundleMetaVersion,
    refreshVersion,
    opfs,
    indexedDbs,
    selectedDbPath,
    tables,
    tablesError,
    querySql,
    setQuerySql,
    queryResult,
    isLoadingSqlite,
    isRunningQuery,
    refreshSqlite,
    selectOpfsDb,
    inspectTable,
    executeSql,
    mediaCache,
    filteredMedia,
    mediaSearch,
    setMediaSearch,
    isLoadingMedia,
    previewEntry,
    previewUrl,
    isClearMediaConfirmOpen,
    setIsClearMediaConfirmOpen,
    refreshMedia,
    openMediaPreview,
    closeMediaPreview,
    deleteMediaItem,
    confirmClearAllMedia,
    crashes,
    filteredCrashes,
    crashFilter,
    setCrashFilter,
    expandedCrashId,
    setExpandedCrashId,
    triggerTestError,
    clearCrashes,
    copyDiagnosticsReport,
    statusBanner,
  };
}
