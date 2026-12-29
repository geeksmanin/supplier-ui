import React from 'react';
import { useSystemDiagnostics } from '../../hooks/useSystemDiagnostics';
import { useToast } from '../Toast/Toast';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { SystemDiagnosticsModalDesktop } from './SystemDiagnosticsModal.desktop';
import { SystemDiagnosticsModalMobile } from './SystemDiagnosticsModal.mobile';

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
  const diag = useSystemDiagnostics(isOpen, appVersion, cacheId);

  if (!isOpen) return null;

  const viewProps = {
    onClose,
    appVersion,
    cacheId,
    messages: diag.messages,
    inputText: diag.inputText,
    setInputText: diag.setInputText,
    onSendCommand: diag.sendCommand,
    isLoading: diag.isLoading,
    dbEntries: diag.dbEntries,
    queryResult: diag.queryResult,
    isQuerying: diag.isQuerying,
    mediaStats: diag.mediaStats,
    mediaItems: diag.mediaItems,
    otaInfo: diag.otaInfo,
    onRefresh: () => { void diag.refresh(); },
    onCopySnapshot: () => {
      navigator.clipboard?.writeText(diag.buildSnapshotJson())
        .then(() => showToast('Diagnostics snapshot copied', 'success'))
        .catch(() => showToast('Unable to copy diagnostics', 'error'));
    },
    onInspectTable: (scope: Parameters<typeof diag.inspectTable>[0], tableName: string) => { void diag.inspectTable(scope, tableName); },
    onTriggerOtaCheck: () => { diag.triggerOtaCheck(); showToast('Checking for OTA updates...', 'info'); },
    onPurgeSW: () => { void diag.purgeServiceWorkersAndCaches().then(() => showToast('Service Workers and CacheStorage cleared', 'success')); },
    onPurgeMedia: () => { void diag.purgeMediaCache().then(() => showToast('Media cache cleared', 'success')); },
  };

  return isMobile ? <SystemDiagnosticsModalMobile {...viewProps} /> : <SystemDiagnosticsModalDesktop {...viewProps} />;
};
