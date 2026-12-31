import React from 'react';
import { DocumentPreviewModal } from '@geeksman/core-ui';
import { MessageSquare, AlertCircle } from 'lucide-react';
import { CustomerTicketForm } from '@geeksman/ticketing';
import { ChatPanelDesktop } from '@geeksman/comments';
import { TicketList } from './TicketList';
import { TicketDetail } from './TicketDetail';

export const TicketsViewDesktop: React.FC<any> = (props) => {
  const {
    error,
    showCreatePanel,
    setShowCreatePanel,
    selectedTicket,
    setSelectedTicket,
    currentUserId,
    previewUrl,
    setPreviewUrl,
    previewTitle,
    showDetailsDrawer,
    setShowDetailsDrawer,
    customFetchComments,
    customOnSendMessage,
  } = props;

  return (
    <div style={{
      padding: '2rem',
      backgroundColor: 'var(--bg-main)',
      fontFamily: '"Outfit", "Inter", sans-serif',
      height: 'calc(100vh - 74px)',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      overflow: 'hidden',
    }}>
      <header style={{
        flexShrink: 0,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border)',
        paddingBottom: '1rem',
      }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>Support Tickets</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', margin: '0.25rem 0 0' }}>Raise issues, specify affected products, and chat with our team</p>
        </div>
        <button
          onClick={() => setShowCreatePanel(true)}
          style={{
            backgroundColor: 'var(--primary)',
            color: 'var(--bg-card)',
            border: 'none',
            borderRadius: '0.75rem',
            padding: '0.6rem 1.25rem',
            fontSize: '0.85rem',
            fontWeight: 800,
            cursor: 'pointer',
            boxShadow: '0 4px 6px -1px rgba(23, 55, 94, 0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <MessageSquare size={16} />
          Create Ticket
        </button>
      </header>

      {error && (
        <div style={{
          color: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.05)',
          border: '1px solid rgba(239, 68, 68, 0.1)',
          padding: '1rem',
          borderRadius: '8px',
          textAlign: 'center',
          flexShrink: 0,
        }}>{error}</div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: '360px 1fr',
        gap: '2rem',
        flex: 1,
        minHeight: 0,
      }}>
        <TicketList {...props} />

        <div style={{
          backgroundColor: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)',
          textAlign: 'left',
          overflow: 'hidden',
          position: 'relative',
        }}>
          {showCreatePanel ? (
            <CustomerTicketForm {...props} />
          ) : selectedTicket ? (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, position: 'relative' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                borderBottom: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
                flexShrink: 0,
              }}>
                <button
                  onClick={() => setSelectedTicket(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: '#64748b',
                    cursor: 'pointer',
                  }}
                >
                  ← Back
                </button>
                <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.9rem' }}>
                  {selectedTicket.title}
                </div>
                <button
                  onClick={() => setShowDetailsDrawer(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: '#17375E',
                    cursor: 'pointer',
                  }}
                >
                  Details
                </button>
              </div>

              <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                <ChatPanelDesktop
                  selectedChannel={{
                    id: selectedTicket.id,
                    owner_name: selectedTicket.owner_name,
                    created_by: {
                      name: selectedTicket.created_by?.name || 'Customer User',
                      email: selectedTicket.created_by?.email || '',
                    },
                  }}
                  currentUserId={currentUserId}
                  showHeader={false}
                  apiBaseUrl={props.apiBaseUrl}
                  tenantCode={props.tenantCode}
                  userToken={props.userToken}
                  organisationId={props.organisationId}
                  entityName="ticket"
                  hideDiscarded={true}
                  fetchComments={customFetchComments}
                  onSendMessage={customOnSendMessage}
                  resolveConfig={() => ({
                    apiBaseUrl: props.apiBaseUrl,
                    tenantCode: props.tenantCode,
                    userToken: props.userToken,
                    organisationId: props.organisationId,
                  })}
                />
              </div>

              {showDetailsDrawer && (
                <div
                  onClick={() => setShowDetailsDrawer(false)}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(15, 23, 42, 0.25)',
                    zIndex: 99,
                    cursor: 'pointer',
                    transition: 'opacity 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
                  }}
                />
              )}

              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  right: showDetailsDrawer ? 0 : '-420px',
                  bottom: 0,
                  width: '400px',
                  backgroundColor: '#ffffff',
                  borderLeft: '1px solid #e5e7eb',
                  boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.08)',
                  transition: 'right 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  zIndex: 100,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', flexShrink: 0 }}>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#1f2937' }}>Ticket Details</h3>
                  <button
                    onClick={() => setShowDetailsDrawer(false)}
                    style={{ background: 'none', border: 'none', fontSize: '1.5rem', color: '#94a3b8', cursor: 'pointer', lineHeight: 1 }}
                  >
                    &times;
                  </button>
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  <TicketDetail {...props} />
                </div>
              </div>
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              opacity: 0.5,
              padding: '4rem',
              gap: '1rem',
            }}>
              <AlertCircle size={48} color="#64748b" />
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#1f2937' }}>No ticket selected</div>
              <div style={{ fontSize: '0.85rem', color: '#6b7280', textAlign: 'center', maxWidth: '300px' }}>
                Select an issue from the active list to view details and communicate with support representatives.
              </div>
            </div>
          )}
        </div>
      </div>
      <DocumentPreviewModal
        isOpen={!!previewUrl}
        onClose={() => setPreviewUrl(null)}
        url={previewUrl}
        title={previewTitle}
      />
    </div>
  );
};
