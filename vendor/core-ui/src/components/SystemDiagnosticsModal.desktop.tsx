import React from 'react';
import { X, RefreshCw, Copy, Database, HardDrive, ShieldCheck } from 'lucide-react';
import {
  OtaDiagnosticsPanel,
  SqliteDiagnosticsPanel,
  MediaDiagnosticsPanel,
} from './SystemDiagnosticsPanels';
import type { SystemDiagnosticsViewProps } from './SystemDiagnosticsModal.types';

export const SystemDiagnosticsModalDesktop: React.FC<SystemDiagnosticsViewProps> = ({
  onClose, appVersion, cacheId, activeTab, setActiveTab, isLoading,
  dbEntries, queryResult, isQuerying, mediaStats, mediaItems, otaInfo,
  onRefresh, onCopySnapshot, onInspectTable, onTriggerOtaCheck, onPurgeSW, onPurgeMedia,
}) => (
  <div style={{ position: 'fixed', inset: 0, zIndex: 35000, backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
    <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '760px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 60px rgba(2, 6, 23, 0.3)', color: '#0f172a' }}>
      <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1rem' }}>System Diagnostics</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{appVersion} • {otaInfo.nativeShell.toUpperCase()} • {otaInfo.origin}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button type="button" onClick={onCopySnapshot} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}><Copy size={13} /> Copy JSON</button>
          <button type="button" onClick={onRefresh} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}><RefreshCw size={13} /> Refresh</button>
          <button type="button" onClick={onClose} aria-label="Close diagnostics" style={{ padding: '6px', borderRadius: '8px', border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}><X size={18} /></button>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', padding: '0.65rem 1.25rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
        {([
          { id: 'ota', label: 'Versions & OTA', icon: ShieldCheck },
          { id: 'sqlite', label: `Local SQLite (${dbEntries.length})`, icon: Database },
          { id: 'media', label: `Media & Cache (${mediaStats.count})`, icon: HardDrive },
        ] as const).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '6px 12px', borderRadius: '8px', border: active ? '1px solid #2563eb' : '1px solid transparent', backgroundColor: active ? '#eff6ff' : 'transparent', color: active ? '#1d4ed8' : '#475569', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}>
              <Icon size={14} /> {tab.label}
            </button>
          );
        })}
      </div>
      <div style={{ padding: '1rem 1.25rem', overflowY: 'auto', flex: 1, fontSize: '0.8rem' }}>
        {isLoading && <div style={{ color: '#64748b', marginBottom: '0.75rem' }}>Inspecting runtime...</div>}
        {activeTab === 'ota' && <OtaDiagnosticsPanel appVersion={appVersion} cacheId={cacheId} otaInfo={otaInfo} onTriggerOtaCheck={onTriggerOtaCheck} onPurgeSW={onPurgeSW} />}
        {activeTab === 'sqlite' && <SqliteDiagnosticsPanel dbEntries={dbEntries} queryResult={queryResult} isQuerying={isQuerying} onInspectTable={onInspectTable} />}
        {activeTab === 'media' && <MediaDiagnosticsPanel mediaStats={mediaStats} mediaItems={mediaItems} onPurgeMedia={onPurgeMedia} />}
      </div>
    </div>
  </div>
);
