import React from 'react';
import { RefreshCw, Copy, Send } from 'lucide-react';
import { MobileBottomBanner } from '../Mobile/MobileBottomBanner';
import {
  OtaDiagnosticsPanel,
  SqliteDiagnosticsPanel,
  MediaDiagnosticsPanel,
} from './SystemDiagnosticsPanels';
import type { SystemDiagnosticsViewProps } from './SystemDiagnosticsModal.types';

export const SystemDiagnosticsModalMobile: React.FC<SystemDiagnosticsViewProps> = ({
  onClose, appVersion, cacheId, messages, inputText, setInputText, onSendCommand,
  isLoading, dbEntries, queryResult, isQuerying, mediaStats, mediaItems, otaInfo,
  onRefresh, onCopySnapshot, onInspectTable, onTriggerOtaCheck, onPurgeSW, onPurgeMedia,
}) => (
  <MobileBottomBanner isOpen={true} onClose={onClose} title="System Assistant" subtitle={`${appVersion} • ${otaInfo.nativeShell.toUpperCase()}`}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', paddingBottom: '0.75rem' }}>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        <button type="button" onClick={onCopySnapshot} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '5px 9px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '0.73rem', fontWeight: 600 }}><Copy size={12} /> Copy JSON</button>
        <button type="button" onClick={onRefresh} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '5px 9px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '0.73rem', fontWeight: 600 }}><RefreshCw size={12} /> Refresh</button>
      </div>
      <div style={{ backgroundColor: '#efeae2', borderRadius: '12px', padding: '0.65rem', maxHeight: '48vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
        {isLoading && <div style={{ alignSelf: 'center', fontSize: '0.7rem', color: '#64748b' }}>Inspecting runtime...</div>}
        {messages.map((msg) => (
          <div key={msg.id} style={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '94%', backgroundColor: msg.sender === 'user' ? '#d9fdd3' : '#ffffff', borderRadius: '10px', padding: '0.55rem 0.7rem', fontSize: '0.78rem' }}>
            <div style={{ marginBottom: msg.cardType ? '0.5rem' : 0 }}>{msg.text}</div>
            {msg.cardType === 'ota' && <OtaDiagnosticsPanel appVersion={appVersion} cacheId={cacheId} otaInfo={otaInfo} onTriggerOtaCheck={onTriggerOtaCheck} onPurgeSW={onPurgeSW} />}
            {msg.cardType === 'sqlite' && <SqliteDiagnosticsPanel dbEntries={dbEntries} queryResult={queryResult} isQuerying={isQuerying} onInspectTable={onInspectTable} />}
            {msg.cardType === 'media' && <MediaDiagnosticsPanel mediaStats={mediaStats} mediaItems={mediaItems} onPurgeMedia={onPurgeMedia} />}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto' }}>
        {[
          { label: 'OTA', cmd: 'ota' },
          { label: `SQLite (${dbEntries.length})`, cmd: 'sqlite' },
          { label: `Media (${mediaStats.count})`, cmd: 'media' },
        ].map((chip) => (
          <button key={chip.cmd} type="button" onClick={() => onSendCommand(chip.cmd)} style={{ padding: '5px 10px', borderRadius: '999px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap' }}>{chip.label}</button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '0.4rem' }}>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSendCommand(); } }}
          placeholder="Type ota, sqlite, or media..."
          style={{ flex: 1, padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.78rem' }}
        />
        <button type="button" onClick={() => onSendCommand()} aria-label="Send command" style={{ padding: '7px 12px', borderRadius: '8px', border: 'none', backgroundColor: '#2563eb', color: '#ffffff', display: 'inline-flex', alignItems: 'center' }}><Send size={14} /></button>
      </div>
    </div>
  </MobileBottomBanner>
);
