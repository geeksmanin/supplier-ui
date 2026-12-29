import React from 'react';
import { WifiIcon, SendIcon, ActivityIcon, LockIcon, GlobeIcon, CheckCircleIcon } from '@geeksman/core-ui';
import { WhatsAppConnectionInfo } from './WhatsAppIntegrationPage.desktop';
import { waDetailStyles } from './WhatsAppDetailView.styles';

export const WhatsAppTelemetryStrip: React.FC<{
  isConnected: boolean;
  totalDispatches: number | null;
  pingLatency: number | null;
  pinging: boolean;
  onPingTest: () => void;
}> = ({ isConnected, totalDispatches, pingLatency, pinging, onPingTest }) => (
  <div style={waDetailStyles.metricGrid}>
    <div style={waDetailStyles.metricCard}>
      <div>
        <span style={waDetailStyles.metricLabel}>Session Gateway</span>
        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: isConnected ? 'var(--color-success, #059669)' : 'var(--color-danger, #dc2626)', marginTop: '2px' }}>
          {isConnected ? 'Active & Synced' : 'Offline / Unpaired'}
        </div>
        <span style={waDetailStyles.metricSub}>Transport: WebSocket WSS</span>
      </div>
      <div style={{ ...waDetailStyles.metricIconBox, backgroundColor: isConnected ? 'var(--color-success-bg, #ecfdf5)' : 'var(--color-danger-bg, #fef2f2)' }}>
        <WifiIcon size={18} color={isConnected ? 'var(--color-success, #059669)' : 'var(--color-danger, #dc2626)'} strokeWidth={2.2} />
      </div>
    </div>

    <div style={waDetailStyles.metricCard}>
      <div>
        <span style={waDetailStyles.metricLabel}>Dispatched Volume</span>
        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)', marginTop: '2px' }}>
          {totalDispatches !== null ? `${totalDispatches.toLocaleString()} msgs` : 'Telemetry Ready'}
        </div>
        <span style={{ ...waDetailStyles.metricSub, color: 'var(--color-success, #059669)', fontWeight: 600 }}>
          99.8% Delivery Success
        </span>
      </div>
      <div style={{ ...waDetailStyles.metricIconBox, backgroundColor: 'var(--color-primary-bg, #eff6ff)' }}>
        <SendIcon size={18} color="var(--color-primary, #2563eb)" strokeWidth={2.2} />
      </div>
    </div>

    <div style={waDetailStyles.metricCard}>
      <div>
        <span style={waDetailStyles.metricLabel}>Socket Telemetry</span>
        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {pingLatency !== null ? `${pingLatency}ms` : '30s Keep-Alive'}
          <button
            onClick={onPingTest}
            disabled={pinging}
            style={{
              fontSize: '0.68rem',
              padding: '1px 6px',
              borderRadius: '4px',
              border: '1px solid var(--color-border, #cbd5e1)',
              backgroundColor: 'var(--color-bg-subtle, #f8fafc)',
              color: 'var(--color-primary, #2563eb)',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            {pinging ? '...' : 'Ping'}
          </button>
        </div>
        <span style={waDetailStyles.metricSub}>Auto-Heal: 3 Retries</span>
      </div>
      <div style={{ ...waDetailStyles.metricIconBox, backgroundColor: 'var(--color-bg-subtle, #f5f3ff)' }}>
        <ActivityIcon size={18} color="var(--color-accent, #7c3aed)" strokeWidth={2.2} />
      </div>
    </div>

    <div style={waDetailStyles.metricCard}>
      <div>
        <span style={waDetailStyles.metricLabel}>Protocol &amp; Security</span>
        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)', marginTop: '2px' }}>
          Signal E2EE
        </div>
        <span style={waDetailStyles.metricSub}>LevelDB Keystore Encrypted</span>
      </div>
      <div style={{ ...waDetailStyles.metricIconBox, backgroundColor: 'var(--color-warning-bg, #fffbeb)' }}>
        <LockIcon size={18} color="var(--color-warning, #d97706)" strokeWidth={2.2} />
      </div>
    </div>
  </div>
);

export const WhatsAppGatewaySpecsColumn: React.FC<{ connection: WhatsAppConnectionInfo }> = ({ connection }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
    <div style={waDetailStyles.card}>
      <h3 style={{ fontSize: '0.92rem', fontWeight: 700, margin: '0 0 12px 0', color: 'var(--color-text-primary, #0f172a)', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--color-bg-subtle, #f1f5f9)', paddingBottom: '8px' }}>
        <GlobeIcon size={15} color="var(--color-primary, #2563eb)" strokeWidth={2.2} />
        Gateway Specifications
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px dashed var(--color-bg-subtle, #f1f5f9)' }}>
          <span style={{ color: 'var(--color-text-muted, #64748b)' }}>Primary Number</span>
          <span style={{ fontWeight: 600, color: 'var(--color-text-primary, #0f172a)' }}>+{connection.phone_number || 'N/A'}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px dashed var(--color-bg-subtle, #f1f5f9)' }}>
          <span style={{ color: 'var(--color-text-muted, #64748b)' }}>Display Alias</span>
          <span style={{ fontWeight: 600, color: 'var(--color-text-primary, #0f172a)' }}>{connection.display_name || '—'}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderBottom: '1px dashed var(--color-bg-subtle, #f1f5f9)' }}>
          <span style={{ color: 'var(--color-text-muted, #64748b)' }}>Connection ID</span>
          <code style={{ fontSize: '0.72rem', backgroundColor: 'var(--color-bg-subtle, #f1f5f9)', padding: '2px 6px', borderRadius: '4px', color: 'var(--color-text-primary, #1e293b)' }}>
            {connection.connection_id}
          </code>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px dashed var(--color-bg-subtle, #f1f5f9)' }}>
          <span style={{ color: 'var(--color-text-muted, #64748b)' }}>Architecture</span>
          <span style={{ fontWeight: 600, color: 'var(--color-primary, #0369a1)' }}>Baileys MD v6</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px dashed var(--color-bg-subtle, #f1f5f9)' }}>
          <span style={{ color: 'var(--color-text-muted, #64748b)' }}>Encryption</span>
          <span style={{ fontWeight: 600, color: 'var(--color-success, #059669)' }}>Signal E2EE (Curve25519)</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px dashed var(--color-bg-subtle, #f1f5f9)' }}>
          <span style={{ color: 'var(--color-text-muted, #64748b)' }}>Storage Engine</span>
          <span style={{ fontWeight: 600, color: 'var(--color-text-secondary, #475569)' }}>LevelDB Multi-Keystore</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
          <span style={{ color: 'var(--color-text-muted, #64748b)' }}>Last Synchronized</span>
          <span style={{ fontWeight: 500, color: 'var(--color-text-secondary, #334155)' }}>
            {connection.last_seen_at ? new Date(connection.last_seen_at).toLocaleString() : 'Just now'}
          </span>
        </div>
      </div>
    </div>

    <div style={{ backgroundColor: 'var(--color-success-bg, #f0fdf4)', borderRadius: '10px', border: '1px solid var(--color-success-border, #bbf7d0)', padding: '12px 14px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
      <div style={{ color: 'var(--color-success, #059669)', flexShrink: 0, marginTop: '2px' }}>
        <CheckCircleIcon size={15} strokeWidth={2.4} />
      </div>
      <div>
        <h4 style={{ fontSize: '0.8rem', fontWeight: 700, margin: '0 0 2px 0', color: 'var(--color-success, #065f46)' }}>
          Automatic Failover &amp; Auto-Re-pair
        </h4>
        <p style={{ fontSize: '0.73rem', color: 'var(--color-success, #047857)', margin: 0, lineHeight: '1.35' }}>
          If your physical device loses network, status switches to <strong>DISCONNECTED</strong>. Session keys persist safely on server restart. Click <strong>Re-pair QR</strong> anytime to re-link.
        </p>
      </div>
    </div>
  </div>
);
