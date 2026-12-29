import React from 'react';
import {
  Button,
  ArrowLeftIcon,
  RefreshIcon,
  QrCodeIcon,
  XCircleIcon,
  DeleteIcon,
  MessageIcon,
  SearchIcon,
  SendIcon,
  AlertCircleIcon,
} from '@geeksman/core-ui';
import { WhatsAppConnectionInfo } from './WhatsAppIntegrationPage.desktop';
import { WhatsApp3DIcon } from './WhatsApp3DIcon';
import { WhatsAppPairingModal } from './WhatsAppPairingModal';
import { WhatsAppMessageLogPanel } from './WhatsAppMessageLogPanel';
import { useWhatsAppDetailView, SAMPLE_WHATSAPP_TEMPLATES } from '../hooks/useWhatsAppDetailView';
import { waDetailStyles } from './WhatsAppDetailView.styles';
import { WhatsAppTelemetryStrip, WhatsAppGatewaySpecsColumn } from './WhatsAppDetailSpecsPanel';

interface WhatsAppDetailViewProps {
  connection: WhatsAppConnectionInfo;
  onBack: () => void;
  onRefresh: () => void;
  onDisconnect: (id: string) => Promise<void>;
  onReconnect: (id: string) => Promise<void>;
  onDelete: (id: string) => void;
}

export const WhatsAppDetailView: React.FC<WhatsAppDetailViewProps> = ({
  connection,
  onBack,
  onRefresh,
  onDisconnect,
  onReconnect,
  onDelete,
}) => {
  const s = useWhatsAppDetailView({ connection, onDisconnect, onReconnect });

  return (
    <div style={waDetailStyles.page}>
      <div style={waDetailStyles.toolbar}>
        <div style={waDetailStyles.toolbarLeft}>
          <button onClick={onBack} style={waDetailStyles.backBtn}>
            <ArrowLeftIcon size={14} strokeWidth={2.4} />
            Connections
          </button>

          <div style={waDetailStyles.divider} />

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <WhatsApp3DIcon size={36} />
            <span
              style={{
                position: 'absolute',
                bottom: '-2px',
                right: '-2px',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: s.isConnected ? 'var(--color-success, #10b981)' : 'var(--color-danger, #ef4444)',
                border: '2px solid var(--color-surface, #ffffff)',
              }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={waDetailStyles.titleHeading}>
                +{connection.phone_number || connection.connection_id}
              </h1>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  backgroundColor: s.isConnected ? 'var(--color-success-bg, #ecfdf5)' : 'var(--color-danger-bg, #fef2f2)',
                  color: s.isConnected ? 'var(--color-success, #059669)' : 'var(--color-danger, #dc2626)',
                  border: `1px solid ${s.isConnected ? 'var(--color-success-border, #a7f3d0)' : 'var(--color-danger-border, #fecaca)'}`,
                }}
              >
                {s.isConnected ? 'Connected & Live' : 'Disconnected'}
              </span>
            </div>

            <div style={waDetailStyles.subMetaRow}>
              <span>Alias: <strong style={{ color: 'var(--color-text-secondary, #334155)' }}>{connection.display_name || 'Primary Device'}</strong></span>
              <span>•</span>
              <span>ID: <code style={{ backgroundColor: 'var(--color-bg-subtle, #f1f5f9)', padding: '1px 5px', borderRadius: '4px' }}>{connection.connection_id}</code></span>
              <span>•</span>
              <span style={{ color: 'var(--color-primary, #0284c7)' }}>Baileys MD v6</span>
            </div>
          </div>
        </div>

        <div style={waDetailStyles.toolbarRight}>
          <Button
            variant="secondary"
            onClick={() => { void s.handleReconnectClick(); }}
            disabled={s.reconnecting}
            style={waDetailStyles.actionBtn}
          >
            <RefreshIcon size={13} strokeWidth={2.4} />
            {s.reconnecting ? 'Connecting...' : 'Sync Session'}
          </Button>

          <Button
            variant="primary"
            onClick={() => s.setIsPairingOpen(true)}
            style={waDetailStyles.actionBtn}
          >
            <QrCodeIcon size={13} strokeWidth={2.4} />
            Re-pair QR
          </Button>

          <Button
            variant="secondary"
            onClick={() => { void s.handleDisconnectClick(); }}
            disabled={s.disconnecting}
            style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--color-danger, #dc2626)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <XCircleIcon size={13} strokeWidth={2.4} />
            {s.disconnecting ? 'Disconnecting...' : 'Disconnect'}
          </Button>

          <Button
            variant="danger"
            onClick={() => onDelete(connection.connection_id)}
            title="Delete Connection and Purge Keys"
            style={{ padding: '6px 9px', display: 'inline-flex', alignItems: 'center' }}
          >
            <DeleteIcon size={14} strokeWidth={2.2} />
          </Button>
        </div>
      </div>

      <WhatsAppTelemetryStrip
        isConnected={s.isConnected}
        totalDispatches={s.totalDispatches}
        pingLatency={s.pingLatency}
        pinging={s.pinging}
        onPingTest={() => { void s.handlePingTest(); }}
      />

      <div style={waDetailStyles.dualGrid}>
        <div style={{ ...waDetailStyles.card, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={waDetailStyles.sectionHeader}>
            <div>
              <h2 style={waDetailStyles.sectionTitle}>
                <MessageIcon size={16} color="var(--color-primary, #2563eb)" strokeWidth={2.4} />
                Outbound Message Dispatcher
              </h2>
              <span style={{ fontSize: '0.74rem', color: 'var(--color-text-muted, #64748b)' }}>
                Simulate transactional notifications or test live delivery from this WhatsApp channel
              </span>
            </div>

            <div style={waDetailStyles.segmentWrap}>
              {(['text', 'image', 'pdf'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => s.setMediaType(t)}
                  style={{
                    border: 'none',
                    padding: '3px 10px',
                    borderRadius: '6px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    backgroundColor: s.mediaType === t ? 'var(--color-primary, #2563eb)' : 'transparent',
                    color: s.mediaType === t ? 'var(--color-on-primary, #ffffff)' : 'var(--color-text-muted, #64748b)',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', fontWeight: 600, color: 'var(--color-text-secondary, #334155)', marginBottom: '5px' }}>
              <span>Target Phone Number</span>
              {s.checkResult && (
                <span style={{ fontSize: '0.72rem', color: s.checkResult.exists ? 'var(--color-success, #059669)' : 'var(--color-danger, #dc2626)', fontWeight: 600 }}>
                  {s.checkResult.exists ? '✓ Verified on WhatsApp' : '✕ Unregistered Number'}
                </span>
              )}
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={waDetailStyles.phoneInputWrap}>
                <span style={waDetailStyles.phonePrefix}>
                  +
                </span>
                <input
                  type="text"
                  placeholder="919876543210 (Country code + phone)"
                  value={s.toPhone}
                  onChange={(e) => s.setToPhone(e.target.value.replace(/[^0-9]/g, ''))}
                  style={{ flex: 1, border: 'none', padding: '7px 10px', fontSize: '0.84rem', outline: 'none' }}
                />
              </div>

              <Button
                variant="secondary"
                onClick={() => { void s.handleCheckNumber(); }}
                disabled={s.checking || !s.isConnected}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap' }}
              >
                <SearchIcon size={13} strokeWidth={2.2} />
                {s.checking ? 'Checking...' : 'Verify'}
              </Button>
            </div>
          </div>

          {s.mediaType === 'text' ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted, #64748b)', fontWeight: 600 }}>Quick Templates:</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {SAMPLE_WHATSAPP_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl.title}
                      type="button"
                      onClick={() => s.setText(tmpl.text)}
                      style={{
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        backgroundColor: 'var(--color-bg-subtle, #f8fafc)',
                        border: '1px dashed var(--color-border, #cbd5e1)',
                        color: 'var(--color-primary, #2563eb)',
                        cursor: 'pointer',
                      }}
                    >
                      +{tmpl.title}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ position: 'relative' }}>
                <textarea
                  rows={3}
                  placeholder="Enter message text here... Markdown formatting like *bold*, _italic_ supported."
                  value={s.text}
                  onChange={(e) => s.setText(e.target.value)}
                  style={{ ...waDetailStyles.textInput, fontFamily: 'inherit', resize: 'vertical', minHeight: '72px' }}
                />
                <span style={waDetailStyles.charCounter}>
                  {s.text.length} chars
                </span>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <label style={waDetailStyles.inputLabel}>Select {s.mediaType.toUpperCase()} File</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="file"
                    accept={s.mediaType === 'image' ? 'image/*' : 'application/pdf'}
                    onChange={(e) => { void s.handleFileChange(e); }}
                    style={{ fontSize: '0.78rem' }}
                  />
                  {s.mediaName && (
                    <span style={{ fontSize: '0.74rem', color: 'var(--color-success, #059669)', fontWeight: 600 }}>
                      ✓ {s.mediaName}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label style={waDetailStyles.inputLabel}>Caption (Optional)</label>
                <input
                  type="text"
                  placeholder="Add file caption..."
                  value={s.caption}
                  onChange={(e) => s.setCaption(e.target.value)}
                  style={waDetailStyles.textInput}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginTop: '2px' }}>
            <Button
              variant="primary"
              onClick={() => { void s.handleSend(); }}
              disabled={s.sending || !s.isConnected}
              style={waDetailStyles.sendBtn}
            >
              <SendIcon size={14} strokeWidth={2.4} />
              {s.sending ? 'Dispatching Message...' : 'Send WhatsApp Message'}
            </Button>

            {!s.isConnected && (
              <span style={{ fontSize: '0.74rem', color: 'var(--color-danger, #dc2626)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <AlertCircleIcon size={13} color="var(--color-danger, #dc2626)" strokeWidth={2.2} />
                Channel Offline
              </span>
            )}
          </div>

          {s.lastResult && (
            <div style={waDetailStyles.consoleBox}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: s.lastResult.status === 'success' ? 'var(--color-success, #34d399)' : 'var(--color-danger, #f87171)' }}>
                  {s.lastResult.status === 'success' ? '✓ Dispatch Succeeded' : '✕ Dispatch Error'} • {s.lastResult.timestamp}
                </span>
                <button
                  onClick={() => s.setLastResult(null)}
                  style={{ background: 'none', border: 'none', color: 'var(--color-text-muted, #94a3b8)', cursor: 'pointer', fontSize: '0.7rem' }}
                >
                  Clear
                </button>
              </div>
              <pre style={waDetailStyles.consolePre}>
                {s.lastResult.payload}
              </pre>
            </div>
          )}
        </div>

        <WhatsAppGatewaySpecsColumn connection={connection} />
      </div>

      <WhatsAppMessageLogPanel connectionId={connection.connection_id} fromPhone={connection.phone_number} />

      <WhatsAppPairingModal
        isOpen={s.isPairingOpen}
        initialPhone={connection.phone_number || connection.connection_id}
        initialPairing={true}
        onClose={() => s.setIsPairingOpen(false)}
        onSuccess={() => {
          s.setIsPairingOpen(false);
          onRefresh();
        }}
      />
    </div>
  );
};
