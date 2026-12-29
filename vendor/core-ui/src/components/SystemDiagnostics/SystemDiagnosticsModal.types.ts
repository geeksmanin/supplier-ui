import type {
  DiagnosticDBEntry,
  DiagnosticDBScope,
  DiagnosticOtaInfo,
  DiagnosticQueryResult,
} from '../../hooks/useSystemDiagnostics';
import type { CachedMediaEntry } from '../../utils/mediaCache';

export type DiagTab = 'ota' | 'sqlite' | 'media';

export interface DiagChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  cardType?: DiagTab | null;
}

export interface SystemDiagnosticsViewProps {
  onClose: () => void;
  appVersion: string;
  cacheId: string;
  messages: DiagChatMessage[];
  inputText: string;
  setInputText: (v: string) => void;
  onSendCommand: (query?: string) => void;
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
