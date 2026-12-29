import React, { useEffect, useRef } from 'react';
import { formatBytes } from '../../utils/devStorageInspector';
import { DevAssistantLogo } from './DevAssistantLogo';
import { DevAssistantState } from './DevAssistantPanels';

const QUICK_PROMPTS = [
  { label: 'App Version', cmd: 'version' },
  { label: 'SQLite & Sizes', cmd: 'sqlite' },
  { label: 'Cached Media', cmd: 'media' },
  { label: 'Crashes & Errors', cmd: 'crashes' },
  { label: '+ Test Error', cmd: 'test error' },
];

export const DevAssistantChatView: React.FC<{ state: DevAssistantState }> = ({ state }) => {
  const {
    messages,
    chatInput,
    setChatInput,
    sendMessage,
    appVersion,
    bundleMetaVersion,
    opfs,
    indexedDbs,
    selectedDbPath,
    tables,
    queryResult,
    mediaCache,
    crashes,
    selectOpfsDb,
    inspectTable,
    deleteMediaItem,
    setIsClearMediaConfirmOpen,
    clearCrashes,
  } = state;

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <div className="gdev-chat-stream" data-testid="dev-assistant-chat-stream">
        {messages.map((msg) => (
          <div key={msg.id} className={`gdev-msg-row ${msg.sender}`}>
            {msg.sender === 'assistant' && <DevAssistantLogo size={28} animated={false} />}
            <div className={`gdev-msg-bubble ${msg.sender}`}>
              <div>{msg.text}</div>

              {msg.cardType === 'help' && (
                <div className="gdev-pill-wrap" style={{ marginTop: '8px' }}>
                  {QUICK_PROMPTS.map((p) => (
                    <button key={p.cmd} type="button" className="gdev-pill" onClick={() => sendMessage(p.cmd)}>
                      {p.label}
                    </button>
                  ))}
                </div>
              )}

              {msg.cardType === 'version' && (
                <div className="gdev-kv-grid" style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #E2E8F0' }}>
                  <div><span>Web:</span> <strong data-testid="dev-assistant-web-version">{bundleMetaVersion || appVersion.webVersion}</strong></div>
                  <div><span>SW Cache:</span> <strong>{appVersion.swCacheId}</strong></div>
                  <div><span>Platform:</span> <strong>{appVersion.activePlatform.toUpperCase()}</strong></div>
                  <div><span>Backend:</span> <strong>{appVersion.backendVersion?.version || appVersion.backendVersion?.commit_hash?.slice(0, 8) || 'Unknown'}</strong></div>
                </div>
              )}

              {msg.cardType === 'sqlite' && (
                <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', marginBottom: '6px' }}>
                    SQLite: <strong data-testid="dev-assistant-sqlite-size">{formatBytes(opfs?.sqliteBytes || 0)}</strong> • Total OPFS: <strong>{formatBytes(opfs?.totalBytes || 0)}</strong> • IndexedDBs: <strong>{indexedDbs.length}</strong>
                  </div>
                  {(opfs?.files.filter((f) => f.kind === 'db') || []).map((f) => (
                    <div key={f.path} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                      <span style={{ fontSize: '11px', wordBreak: 'break-all' }}>{f.path} ({formatBytes(f.size)})</span>
                      <button type="button" className="gdev-btn-sm" onClick={() => selectOpfsDb(f.path)}>
                        {selectedDbPath === f.path ? 'Active' : 'Open'}
                      </button>
                    </div>
                  ))}
                  {tables.length > 0 && (
                    <div className="gdev-pill-wrap" style={{ marginTop: '6px' }}>
                      {tables.map((t) => (
                        <button key={t.name} type="button" className="gdev-pill" onClick={() => inspectTable(t.name)}>
                          {t.name} ({t.rowCount})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {msg.cardType === 'sql_result' && queryResult && (
                <div style={{ marginTop: '8px' }}>
                  {queryResult.error ? (
                    <div className="gdev-alert-err">{queryResult.error}</div>
                  ) : (
                    <div className="gdev-table-wrap">
                      <table className="gdev-table">
                        <thead>
                          <tr>{queryResult.columns.map((c) => <th key={c}>{c}</th>)}</tr>
                        </thead>
                        <tbody>
                          {queryResult.rows.slice(0, 20).map((r, idx) => (
                            <tr key={`chat-row-${idx}`}>
                              {queryResult.columns.map((c) => <td key={c}>{r[c] == null ? 'NULL' : String(r[c])}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {msg.cardType === 'media' && (
                <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #E2E8F0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px' }}>
                      Total: <strong data-testid="dev-assistant-media-size">{formatBytes(mediaCache?.totalBytes || 0)}</strong> ({mediaCache?.entries.length || 0} items)
                    </span>
                    <button type="button" className="gdev-btn-danger-sm" onClick={() => setIsClearMediaConfirmOpen(true)} disabled={!mediaCache?.entries.length}>
                      Clear All
                    </button>
                  </div>
                  {(mediaCache?.entries || []).slice(0, 5).map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginTop: '4px', fontSize: '11px' }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '190px' }}>{item.key}</span>
                      <button type="button" className="gdev-btn-danger-sm" onClick={() => deleteMediaItem(item)}>Del</button>
                    </div>
                  ))}
                </div>
              )}

              {msg.cardType === 'crashes' && (
                <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #E2E8F0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px' }} data-testid="dev-assistant-crash-count">
                      <strong>{crashes.length}</strong> captured error(s)
                    </span>
                    <button type="button" className="gdev-btn-danger-sm" onClick={clearCrashes} disabled={!crashes.length}>
                      Clear
                    </button>
                  </div>
                  {crashes.slice(0, 4).map((c) => (
                    <div key={c.id} className="gdev-crash-card" style={{ marginTop: '4px' }} data-testid="dev-assistant-crash-entry">
                      <span className={`gdev-badge gdev-badge-${c.kind}`}>{c.kind}</span>
                      <div style={{ fontSize: '11px', fontWeight: 600, marginTop: '3px', wordBreak: 'break-word' }}>{c.message}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="gdev-msg-time">{msg.timestamp}</div>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="gdev-chips">
        {QUICK_PROMPTS.map((p) => (
          <button key={p.cmd} type="button" className="gdev-chip" onClick={() => sendMessage(p.cmd)}>
            {p.label}
          </button>
        ))}
      </div>

      <form
        className="gdev-composer"
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
      >
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder="Ask sqlite, media, version, crashes, or SELECT..."
          className="gdev-composer-input"
          data-testid="dev-assistant-chat-input"
        />
        <button type="submit" className="gdev-btn-primary" data-testid="dev-assistant-chat-send">
          Send
        </button>
      </form>
    </div>
  );
};
