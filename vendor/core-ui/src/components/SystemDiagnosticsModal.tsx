import React, { useState } from 'react';
import { useSystemDiagnostics } from '../hooks/useSystemDiagnostics';
import { useToast } from './Toast/Toast';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { SystemDiagnosticsModalDesktop } from './SystemDiagnosticsModal.desktop';
import { SystemDiagnosticsModalMobile } from './SystemDiagnosticsModal.mobile';
import type { DiagTab } from './SystemDiagnosticsModal.types';

export interface SystemDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  appVersion: string;
  cacheId: string;
}

export const SystemDiagnosticsModal: React.FC<SystemDiagnosticsModalProps> = ({
  isOpen,
  onClose,
  appVersion,
  cacheId,
}) => {
  const { showToast } = useToast();
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [activeTab, setActiveTab] = useState<DiagTab>('ota');
  const {
    isLoading,
    dbEntries,
    queryResult,
    isQuerying,
    mediaStats,
    mediaItems,
    otaInfo,
    refresh,
    inspectTable,
    purgeServiceWorkersAndCaches,
    purgeMediaCache,
    triggerOtaCheck,
  } = useSystemDiagnostics(isOpen);

  if (!isOpen) return null;

  const handleCopySnapshot = () => {
    const payload = {
      appVersion,
      cacheId,
      otaInfo,
      mediaStats,
      databases: dbEntries.map((d) => ({
        scope: d.scope,
        dbName: d.dbName,
        platform: d.platform,
        tableCount: d.tables.length,
        tables: d.tables,
        error: d.error,
      })),
    };
    navigator.clipboard?.writeText(JSON.stringify(payload, null, 2))
      .then(() => showToast('Diagnostics snapshot copied', 'success'))
      .catch(() => showToast('Unable to copy diagnostics', 'error'));
  };

  const viewProps = {
    onClose,
    appVersion,
    cacheId,
    activeTab,
    setActiveTab,
    isLoading,
    dbEntries,
    queryResult,
    isQuerying,
    mediaStats,
    mediaItems,
    otaInfo,
    onRefresh: () => { void refresh(); },
    onCopySnapshot: handleCopySnapshot,
    onInspectTable: (scope: Parameters<typeof inspectTable>[0], tableName: string) => { void inspectTable(scope, tableName); },
    onTriggerOtaCheck: () => {
      triggerOtaCheck();
      showToast('Checking for OTA updates...', 'info');
    },
    onPurgeSW: () => {
      void purgeServiceWorkersAndCaches().then(() => showToast('Service Workers and CacheStorage cleared', 'success'));
    },
    onPurgeMedia: () => {
      void purgeMediaCache().then(() => showToast('Media cache cleared', 'success'));
    },
  };

  return isMobile ? <SystemDiagnosticsModalMobile {...viewProps} /> : <SystemDiagnosticsModalDesktop {...viewProps} />;
};
