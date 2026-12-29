import React from 'react';
import { RefreshCw, Copy, Database, HardDrive, ShieldCheck } from 'lucide-react';
import { MobileBottomBanner } from './Mobile/MobileBottomBanner';
import {
  OtaDiagnosticsPanel,
  SqliteDiagnosticsPanel,
  MediaDiagnosticsPanel,
} from './SystemDiagnosticsPanels';
import type { SystemDiagnosticsViewProps } from './SystemDiagnosticsModal.types';

export const SystemDiagnosticsModalMobile: React.FC<SystemDiagnosticsViewProps> = ({
  onClose, appVersion, cacheId, activeTab, setActiveTab, isLoading,
  dbEntries, queryResult, isQuerying, mediaStats, mediaItems, otaInfo,
  onRefresh, onCopySnapshot, onInspectTable, onTriggerOtaCheck, onPurgeSW, onPurgeMedia,
}) => (
  <MobileBottomBanner isOpen={true} onClose={onClose} title="System Diagnostics" subtitle={`${appVersion} • ${otaInfo.nativeShell.toUpperCase()}`}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingBottom: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        <button type="button" onClick={onCopySnapshot} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '0.75rem', fontWeight: 600 }}><Copy size={13} /> Copy JSON</button>
        <button type="button" onClick={onRefresh} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '0.75rem', fontWeight: 600 }}><RefreshCw size={13} /> Refresh</button>
      </div>
      <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto' }}>
        {([
          { id: 'ota', label: 'OTA', icon: ShieldCheck },
          { id: 'sqlite', label: `SQLite (${dbEntries.length})`, icon: Database },
          { id: 'media', label: `Media (${mediaStats.count})`, icon: HardDrive },
        ] as const).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '6px 10px', borderRadius: '8px', border: active ? '1px solid #2563eb' : '1px solid #e2e8f0', backgroundColor: active ? '#eff6ff' : '#ffffff', color: active ? '#1d4ed8' : '#475569', fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
              <Icon size={13} /> {tab.label}
            </button>
          );
        })}
      </div>
      {isLoading && <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Inspecting runtime...</div>}
      {activeTab === 'ota' && <OtaDiagnosticsPanel appVersion={appVersion} cacheId={cacheId} otaInfo={otaInfo} onTriggerOtaCheck={onTriggerOtaCheck} onPurgeSW={onPurgeSW} />}
      {activeTab === 'sqlite' && <SqliteDiagnosticsPanel dbEntries={dbEntries} queryResult={queryResult} isQuerying={isQuerying} onInspectTable={onInspectTable} />}
      {activeTab === 'media' && <MediaDiagnosticsPanel mediaStats={mediaStats} mediaItems={mediaItems} onPurgeMedia={onPurgeMedia} />}
    </div>
  </MobileBottomBanner>
);
