import React from 'react';
import { Button, RefreshIcon, XCircleIcon, DeleteIcon } from '@geeksman/core-ui';
import { WhatsAppConnectionInfo } from '../api/whatsappApi';
import { WhatsAppIntegrationViewProps } from './WhatsAppIntegrationPage.types';
import { WhatsAppSendTestPanel } from './WhatsAppSendTestPanel';
import { WhatsAppMessageLogPanel } from './WhatsAppMessageLogPanel';
import { WhatsAppPairingModal } from './WhatsAppPairingModal';
import { WhatsApp3DIcon } from './WhatsApp3DIcon';

export const WhatsAppIntegrationPageMobile: React.FC<WhatsAppIntegrationViewProps> = ({
  connections,
  isPairingOpen,
  setIsPairingOpen,
  deletingId,
  activeTab,
  setActiveTab,
  fetchConnections,
  handleDisconnect,
  handleReconnect,
  handleDelete,
}) => {
  const isStale = (c: WhatsAppConnectionInfo) =>
    c.status !== 'CONNECTED' && c.status !== 'PAIRING';

  return (
    <div style={{ padding: '16px', backgroundColor: 'var(--color-bg-subtle, #f8fafc)', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ backgroundColor: 'var(--color-surface, #ffffff)', padding: '16px', borderRadius: '12px', border: '1px solid var(--color-border, #e2e8f0)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <WhatsApp3DIcon size={28} />
          <h1 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, color: 'var(--color-text-primary, #0f172a)' }}>Integrations — WhatsApp</h1>
        </div>
        <Button variant="primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={() => setIsPairingOpen(true)}>
          + Pair
        </Button>
      </div>

      <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', borderBottom: '1px solid var(--color-border, #e2e8f0)', paddingBottom: '6px' }}>
        <button
          onClick={() => setActiveTab('connections')}
          style={{
            padding: '6px 12px',
            fontSize: '0.8rem',
            fontWeight: 600,
            borderRadius: '20px',
            border: 'none',
            backgroundColor: activeTab === 'connections' ? 'var(--color-primary, #2563eb)' : 'var(--color-bg-subtle, #e2e8f0)',
            color: activeTab === 'connections' ? 'var(--color-on-primary, #ffffff)' : 'var(--color-text-secondary, #475569)',
          }}
        >
          Connections ({connections.length})
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          style={{
            padding: '6px 12px',
            fontSize: '0.8rem',
            fontWeight: 600,
            borderRadius: '20px',
            border: 'none',
            backgroundColor: activeTab === 'logs' ? 'var(--color-primary, #2563eb)' : 'var(--color-bg-subtle, #e2e8f0)',
            color: activeTab === 'logs' ? 'var(--color-on-primary, #ffffff)' : 'var(--color-text-secondary, #475569)',
          }}
        >
          Audit Logs
        </button>
        <button
          onClick={() => setActiveTab('test')}
          style={{
            padding: '6px 12px',
            fontSize: '0.8rem',
            fontWeight: 600,
            borderRadius: '20px',
            border: 'none',
            backgroundColor: activeTab === 'test' ? 'var(--color-primary, #2563eb)' : 'var(--color-bg-subtle, #e2e8f0)',
            color: activeTab === 'test' ? 'var(--color-on-primary, #ffffff)' : 'var(--color-text-secondary, #475569)',
          }}
        >
          Test Console
        </button>
      </div>

      {activeTab === 'connections' && (
        <>
          <div style={{ backgroundColor: 'var(--color-warning-bg, #fffbeb)', border: '1px solid var(--color-warning-border, #fef08a)', borderRadius: '10px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1rem' }}>⚠️</span>
            <div>
              <span style={{ fontWeight: 700, fontSize: '0.78rem', color: 'var(--color-warning, #854d0e)', display: 'block' }}>Unofficial Integration</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-warning, #a16207)' }}>
                Operates via WhatsApp Web companion protocol (whatsmeow).
              </span>
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--color-surface, #ffffff)', borderRadius: '12px', border: '1px solid var(--color-border, #e2e8f0)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Active Connections ({connections.length})</h2>
            {connections.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--color-text-muted, #64748b)', padding: '24px 0', fontSize: '0.85rem' }}>
                No connections yet. Tap <strong>+ Pair</strong> to get started.
              </div>
            )}
            {connections.map((c) => (
              <div
                key={c.connection_id}
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  border: `1px solid ${isStale(c) ? 'var(--color-danger-border, #fecaca)' : 'var(--color-border, #e2e8f0)'}`,
                  backgroundColor: isStale(c) ? 'var(--color-danger-bg, #fff5f5)' : 'var(--color-bg-subtle, #fafafa)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>+{c.phone_number || c.connection_id}</span>
                  <span style={{ fontSize: '0.75rem', color: c.status === 'CONNECTED' ? 'var(--color-success, #15803d)' : 'var(--color-danger, #b91c1c)' }}>
                    ● {c.status}
                  </span>
                </div>
                {isStale(c) && (
                  <div style={{ fontSize: '0.7rem', color: 'var(--color-warning, #b45309)' }}>⚠️ Stale — delete to allow clean re-pairing</div>
                )}
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center' }}>
                  {c.status !== 'CONNECTED' && (
                    <Button variant="secondary" title="Reconnect" style={{ padding: '0.35rem', color: 'var(--color-primary, #2563eb)' }} onClick={() => { void handleReconnect(c.connection_id); }}>
                      <RefreshIcon size={15} strokeWidth={2.2} />
                    </Button>
                  )}
                  {c.status === 'CONNECTED' && (
                    <Button variant="secondary" title="Disconnect" style={{ padding: '0.35rem', color: 'var(--color-danger, #dc2626)' }} onClick={() => { void handleDisconnect(c.connection_id); }}>
                      <XCircleIcon size={15} strokeWidth={2.2} />
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    title="Delete"
                    style={{ padding: '0.35rem', color: 'var(--color-danger, #dc2626)' }}
                    onClick={() => { void handleDelete(c.connection_id); }}
                    disabled={deletingId === c.connection_id}
                  >
                    <DeleteIcon size={15} strokeWidth={2.5} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'logs' && <WhatsAppMessageLogPanel />}
      {activeTab === 'test' && <WhatsAppSendTestPanel connections={connections} />}

      <WhatsAppPairingModal
        isOpen={isPairingOpen}
        onClose={() => setIsPairingOpen(false)}
        onSuccess={fetchConnections}
      />
    </div>
  );
};
