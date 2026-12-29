import React from 'react';
import { X, RefreshCw, Copy, Send, Bot, BadgeCheck } from 'lucide-react';
import {
  OtaDiagnosticsPanel,
  SqliteDiagnosticsPanel,
  MediaDiagnosticsPanel,
} from './SystemDiagnosticsPanels';
import type { SystemDiagnosticsViewProps } from './SystemDiagnosticsModal.types';

const CHAT_BG_STYLE: React.CSSProperties = {
  backgroundColor: '#efeae2',
  backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.06) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
};

export const SystemDiagnosticsModalDesktop: React.FC<SystemDiagnosticsViewProps> = ({
  onClose, appVersion, cacheId, messages, inputText, setInputText, onSendCommand,
  isLoading, dbEntries, queryResult, isQuerying, mediaStats, mediaItems, otaInfo,
  onRefresh, onCopySnapshot, onInspectTable, onTriggerOtaCheck, onPurgeSW, onPurgeMedia,
}) => (
  <div style={{ position: 'fixed', inset: 0, zIndex: 35000, backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
    <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '820px', height: '86vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 60px rgba(2, 6, 23, 0.3)', color: '#0f172a' }}>
      <div style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', backgroundColor: '#f8fafc' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{ width: 38, height: 38, borderRadius: '50%', backgroundColor: '#dbeafe', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bot size={20} /></div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              System Assistant <BadgeCheck size={15} color="#2563eb" />
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{appVersion} • {otaInfo.nativeShell.toUpperCase()} • {otaInfo.origin}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button type="button" onClick={onCopySnapshot} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}><Copy size={13} /> Copy JSON</button>
          <button type="button" onClick={onRefresh} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}><RefreshCw size={13} /> Refresh</button>
          <button type="button" onClick={onClose} aria-label="Close diagnostics" style={{ padding: '6px', borderRadius: '8px', border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}><X size={18} /></button>
        </div>
      </div>

      <div style={{ ...CHAT_BG_STYLE, flex: 1, overflowY: 'auto', padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {isLoading && <div style={{ alignSelf: 'center', fontSize: '0.72rem', backgroundColor: '#ffffff', padding: '4px 10px', borderRadius: '999px', color: '#64748b' }}>Inspecting runtime...</div>}
        {messages.map((msg) => (
          <div key={msg.id} style={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: msg.cardType ? '92%' : '78%', backgroundColor: msg.sender === 'user' ? '#d9fdd3' : '#ffffff', borderRadius: '12px', padding: '0.65rem 0.85rem', boxShadow: '0 1px 2px rgba(15, 23, 42, 0.08)', fontSize: '0.82rem' }}>
            <div style={{ marginBottom: msg.cardType ? '0.65rem' : 0 }}>{msg.text}</div>
            {msg.cardType === 'ota' && <OtaDiagnosticsPanel appVersion={appVersion} cacheId={cacheId} otaInfo={otaInfo} onTriggerOtaCheck={onTriggerOtaCheck} onPurgeSW={onPurgeSW} />}
            {msg.cardType === 'sqlite' && <SqliteDiagnosticsPanel dbEntries={dbEntries} queryResult={queryResult} isQuerying={isQuerying} onInspectTable={onInspectTable} />}
            {msg.cardType === 'media' && <MediaDiagnosticsPanel mediaStats={mediaStats} mediaItems={mediaItems} onPurgeMedia={onPurgeMedia} />}
            <div style={{ fontSize: '0.66rem', color: '#64748b', textAlign: 'right', marginTop: '0.35rem' }}>{msg.timestamp}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: '0.6rem 1.25rem 0.75rem', borderTop: '1px solid #e2e8f0', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Versions & OTA', cmd: 'ota' },
            { label: `Local SQLite (${dbEntries.length})`, cmd: 'sqlite' },
            { label: `Media & Cache (${mediaStats.count})`, cmd: 'media' },
          ].map((chip) => (
            <button key={chip.cmd} type="button" onClick={() => onSendCommand(chip.cmd)} style={{ padding: '4px 10px', borderRadius: '999px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#1e293b', fontSize: '0.73rem', fontWeight: 600, cursor: 'pointer' }}>{chip.label}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSendCommand(); } }}
            placeholder="Ask System Assistant (ota, sqlite, media)..."
            style={{ flex: 1, padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.82rem', outline: 'none' }}
          />
          <button type="button" onClick={() => onSendCommand()} aria-label="Send command" style={{ padding: '8px 14px', borderRadius: '10px', border: 'none', backgroundColor: '#2563eb', color: '#ffffff', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}><Send size={14} /> Send</button>
        </div>
      </div>
    </div>
  </div>
);
