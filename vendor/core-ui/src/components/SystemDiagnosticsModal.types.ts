import type {
  DiagnosticDBEntry,
  DiagnosticDBScope,
  DiagnosticOtaInfo,
  DiagnosticQueryResult,
} from '../hooks/useSystemDiagnostics';
import type { CachedMediaEntry } from '../utils/mediaCache';

export type DiagTab = 'ota' | 'sqlite' | 'media';

export interface SystemDiagnosticsViewProps {
  onClose: () => void;
  appVersion: string;
  cacheId: string;
  activeTab: DiagTab;
  setActiveTab: (t: DiagTab) => void;
  isLoading: boolean;
  dbEntries: DiagnosticDBEntry[];
  queryResult: DiagnosticQueryResult | null;
  isQuerying: boolean;
  mediaStats: { count: number; totalBytes: number; driver: string };
  mediaItems: CachedMediaEntry[];
  otaInfo: DiagnosticOtaInfo;
  onRefresh: () => void;
  onCopySnapshot: () => void;
  onInspectTable: (scope: DiagnosticDBScope, tableName: string) => void;
  onTriggerOtaCheck: () => void;
  onPurgeSW: () => void;
  onPurgeMedia: () => void;
}
