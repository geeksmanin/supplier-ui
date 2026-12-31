import React from 'react';
import {
  DataTable,
  Column,
  Button,
  PhoneIcon,
  FileTextIcon,
  ActivityIcon,
  AlertTriangleIcon,
  DeleteIcon,
  PlusIcon,
  RefreshIcon,
  QrCodeIcon,
  XCircleIcon,
  MoreVerticalIcon as MoreVertical,
} from '@geeksman/core-ui';
import { WhatsAppConnectionInfo } from '../api/whatsappApi';
import { WhatsAppIntegrationViewProps } from './WhatsAppIntegrationPage.types';
import { WhatsAppSendTestPanel } from './WhatsAppSendTestPanel';
import { WhatsAppMessageLogPanel } from './WhatsAppMessageLogPanel';
import { WhatsAppPairingModal } from './WhatsAppPairingModal';
import { WhatsAppDetailModal } from './WhatsAppDetailModal';
import { WhatsAppDetailView } from './WhatsAppDetailView';
import { IntegrationsIcon } from './IntegrationsIcon';

export { waApiGet, waApiPost, waApiDelete, normalizeWaEndpoint } from '../api/whatsappApi';
export type { WhatsAppConnectionInfo } from '../api/whatsappApi';

export const WhatsAppIntegrationPageDesktop: React.FC<WhatsAppIntegrationViewProps> = ({
  connections,
  filteredConnections,
  loading,
  isPairingOpen,
  setIsPairingOpen,
  pairingPhone,
  setPairingPhone,
  deletingId,
  confirmDeleteId,
  setConfirmDeleteId,
  disconnectingId,
  reconnectingId,
  activeTab,
  setActiveTab,
  selectedConnection,
  setSelectedConnection,
  isDetailOpen,
  setIsDetailOpen,
  searchTerm,
  setSearchTerm,
  fetchConnections,
  handleDisconnect,
  handleReconnect,
  handleDelete,
}) => {
  const [openActionRowId, setOpenActionRowId] = React.useState<string | null>(null);
  const columns: Column<WhatsAppConnectionInfo>[] = [
    {
      key: 'phone_number',
      label: 'Phone Number',
      render: (_, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <IntegrationsIcon size={22} />
          <span style={{ fontWeight: 600, color: 'var(--color-text-primary, #0f172a)' }}>
            +{row.phone_number || row.connection_id}
          </span>
        </div>
      ),
    },
    {
      key: 'display_name',
      label: 'Name / Alias',
      render: (_, row) => (
        <span style={{ color: row.display_name ? 'var(--color-text-secondary, #334155)' : 'var(--color-text-muted, #94a3b8)', fontWeight: row.display_name ? 600 : 400 }}>
          {row.display_name || '—'}
        </span>
      ),
    },
    {
      key: 'connection_id',
      label: 'Connection ID',
      render: (_, row) => (
        <code style={{ fontSize: '0.75rem', backgroundColor: 'var(--color-bg-subtle, #f1f5f9)', color: 'var(--color-text-secondary, #475569)', padding: '3px 8px', borderRadius: '4px', border: '1px solid var(--color-border, #e2e8f0)', fontWeight: 600 }}>
          {row.connection_id}
        </code>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (_, row) => {
        const isConnected = row.status === 'CONNECTED';
        const isPairing = row.status === 'WAITING_FOR_QR' || row.status === 'PAIRING';
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: '12px',
              fontSize: '0.75rem',
              fontWeight: 600,
              backgroundColor: isConnected ? 'var(--color-success-bg, #dcfce7)' : isPairing ? 'var(--color-primary-bg, #dbeafe)' : 'var(--color-danger-bg, #fee2e2)',
              color: isConnected ? 'var(--color-success, #15803d)' : isPairing ? 'var(--color-primary, #1d4ed8)' : 'var(--color-danger, #b91c1c)',
              border: `1px solid ${isConnected ? 'var(--color-success-border, #bbf7d0)' : isPairing ? 'var(--color-primary-border, #bfdbfe)' : 'var(--color-danger-border, #fecaca)'}`,
            }}
          >
            {isConnected ? 'Connected' : isPairing ? 'Pairing...' : 'Disconnected'}
          </span>
        );
      },
    },
    {
      key: 'last_seen_at',
      label: 'Last Seen',
      render: (_, row) => (
        <span style={{ color: 'var(--color-text-muted, #64748b)', fontSize: '0.8rem' }}>
          {row.last_seen_at ? new Date(row.last_seen_at).toLocaleString() : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (_, row) => {
        const isConnected = row.status === 'CONNECTED';
        const isMenuOpen = openActionRowId === row.connection_id;
        return (
          <div style={{ position: 'relative', display: 'inline-block' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              title="Row Actions"
              aria-label="Row Actions"
              onClick={() => setOpenActionRowId(isMenuOpen ? null : row.connection_id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '6px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#475569',
                cursor: 'pointer',
              }}
            >
              <MoreVertical size={16} />
            </button>
            {isMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '100%',
                  marginTop: '4px',
                  minWidth: '170px',
                  backgroundColor: '#ffffff',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  zIndex: 50,
                  padding: '4px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  textAlign: 'left',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenActionRowId(null);
                    setSelectedConnection(row);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '7px 10px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.82rem', color: '#0f172a', borderRadius: '6px' }}
                >
                  View Details
                </button>
                {!isConnected ? (
                  <>
                    <button
                      type="button"
                      disabled={reconnectingId === row.connection_id}
                      onClick={() => {
                        setOpenActionRowId(null);
                        void handleReconnect(row.connection_id, row.phone_number);
                      }}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '7px 10px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.82rem', color: '#0f172a', borderRadius: '6px' }}
                    >
                      <RefreshIcon size={14} /> Reconnect Session
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenActionRowId(null);
                        setPairingPhone(row.phone_number || row.connection_id);
                        setIsPairingOpen(true);
                      }}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '7px 10px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.82rem', color: '#0f172a', borderRadius: '6px' }}
                    >
                      <QrCodeIcon size={14} /> Re-pair QR Code
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={disconnectingId === row.connection_id}
                    onClick={() => {
                      setOpenActionRowId(null);
                      void handleDisconnect(row.connection_id);
                    }}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '7px 10px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.82rem', color: '#0f172a', borderRadius: '6px' }}
                  >
                    <XCircleIcon size={14} /> Disconnect Session
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpenActionRowId(null);
                    setConfirmDeleteId(row.connection_id);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '7px 10px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.82rem', color: '#dc2626', borderRadius: '6px' }}
                >
                  <DeleteIcon size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        );
      },
    },
  ];

  if (selectedConnection) {
    return (
      <WhatsAppDetailView
        connection={selectedConnection}
        onBack={() => setSelectedConnection(null)}
        onRefresh={fetchConnections}
        onDisconnect={handleDisconnect}
        onReconnect={handleReconnect}
        onDelete={(id) => {
          setSelectedConnection(null);
          setConfirmDeleteId(id);
        }}
      />
    );
  }

  return (
    <div style={{ padding: '24px', backgroundColor: 'var(--color-bg-subtle, #f8fafc)', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '2px solid var(--color-border, #e2e8f0)', paddingBottom: '2px' }}>
        <button
          onClick={() => setActiveTab('connections')}
          style={{
            padding: '8px 16px',
            fontSize: '0.85rem',
            fontWeight: 600,
            border: 'none',
            background: 'none',
            borderBottom: activeTab === 'connections' ? '3px solid var(--color-primary, #2563eb)' : '3px solid transparent',
            color: activeTab === 'connections' ? 'var(--color-primary, #2563eb)' : 'var(--color-text-muted, #64748b)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <PhoneIcon size={16} />
          <span>Connections</span>
          <span style={{ fontSize: '0.72rem', backgroundColor: activeTab === 'connections' ? 'var(--color-primary-bg, #dbeafe)' : 'var(--color-bg-subtle, #f1f5f9)', color: activeTab === 'connections' ? 'var(--color-primary, #1e40af)' : 'var(--color-text-secondary, #475569)', padding: '1px 7px', borderRadius: '10px' }}>
            {connections.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          style={{
            padding: '8px 16px',
            fontSize: '0.85rem',
            fontWeight: 600,
            border: 'none',
            background: 'none',
            borderBottom: activeTab === 'logs' ? '3px solid var(--color-primary, #2563eb)' : '3px solid transparent',
            color: activeTab === 'logs' ? 'var(--color-primary, #2563eb)' : 'var(--color-text-muted, #64748b)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <FileTextIcon size={16} />
          <span>Message Audit Logs</span>
        </button>
        <button
          onClick={() => setActiveTab('test')}
          style={{
            padding: '8px 16px',
            fontSize: '0.85rem',
            fontWeight: 600,
            border: 'none',
            background: 'none',
            borderBottom: activeTab === 'test' ? '3px solid var(--color-primary, #2563eb)' : '3px solid transparent',
            color: activeTab === 'test' ? 'var(--color-primary, #2563eb)' : 'var(--color-text-muted, #64748b)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <ActivityIcon size={16} />
          <span>Test Console</span>
        </button>
      </div>

      {activeTab === 'connections' && (
        <>
          <div style={{ backgroundColor: 'var(--color-warning-bg, #fffbeb)', border: '1px solid var(--color-warning-border, #fef08a)', borderRadius: '10px', padding: '12px 18px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
            <AlertTriangleIcon size={18} color="var(--color-warning, #a16207)" />
            <div>
              <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--color-warning, #854d0e)', display: 'block' }}>Unofficial Integration Disclaimer</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-warning, #a16207)' }}>
                This integration operates via the community-driven WhatsApp Web companion protocol (whatsmeow). It is not an official Meta Cloud API service. Please use responsibly and ensure compliance with WhatsApp Terms of Service.
              </span>
            </div>
          </div>

          {confirmDeleteId && (
            <div style={{ backgroundColor: 'var(--color-warning-bg, #fff7ed)', border: '1px solid var(--color-warning-border, #fed7aa)', borderRadius: '10px', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--color-warning, #7c2d12)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                Delete <code style={{ backgroundColor: 'var(--color-warning-bg, #ffe4cc)', padding: '2px 6px', borderRadius: '4px' }}>{confirmDeleteId}</code>? This will purge the device keys from disk — the connection cannot be recovered.
              </span>
              <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                <Button variant="secondary" style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem' }} onClick={() => setConfirmDeleteId(null)}>
                  Cancel
                </Button>
                <Button variant="danger" style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }} onClick={() => { void handleDelete(confirmDeleteId); }} disabled={deletingId === confirmDeleteId}>
                  <DeleteIcon size={14} />
                  {deletingId === confirmDeleteId ? 'Deleting...' : 'Confirm Delete'}
                </Button>
              </div>
            </div>
          )}

          <DataTable
            columns={columns}
            data={filteredConnections}
            loading={loading}
            searchVal={searchTerm}
            setSearchVal={setSearchTerm}
            searchPlaceholder="Search connection, alias, or phone..."
            onRefresh={fetchConnections}
            onRowClick={(row) => setSelectedConnection(row)}
            actionButton={
              <Button variant="primary" onClick={() => setIsPairingOpen(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <PlusIcon size={15} strokeWidth={2.5} />
                Create New Connection
              </Button>
            }
            rowId={(row) => row.connection_id}
          />
        </>
      )}

      {activeTab === 'logs' && <WhatsAppMessageLogPanel />}
      {activeTab === 'test' && <WhatsAppSendTestPanel connections={connections} />}

      <WhatsAppPairingModal
        isOpen={isPairingOpen}
        initialPhone={pairingPhone}
        initialPairing={!!pairingPhone}
        onClose={() => {
          setIsPairingOpen(false);
          setPairingPhone('');
        }}
        onSuccess={() => {
          setIsPairingOpen(false);
          setPairingPhone('');
          fetchConnections();
        }}
      />

      <WhatsAppDetailModal
        connection={selectedConnection}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedConnection(null);
        }}
        onRefresh={fetchConnections}
        onDisconnect={handleDisconnect}
        onReconnect={handleReconnect}
        onDelete={(id) => {
          setIsDetailOpen(false);
          setConfirmDeleteId(id);
        }}
      />
    </div>
  );
};
