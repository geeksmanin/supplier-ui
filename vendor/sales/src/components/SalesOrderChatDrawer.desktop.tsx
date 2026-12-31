import React from 'react';
import { X, MessageSquare, ExternalLink, RefreshCw, Tag } from 'lucide-react';
import { ChatPanelDesktop } from '@geeksman/comments';
import type { SalesOrder } from './SalesOrderList';

export interface SalesOrderChatDrawerViewProps {
  activeOrder: SalesOrder;
  linkedTicket: any | null;
  currentUserId: string;
  targetEntityName: string;
  targetChannelId: string;
  onClose: () => void;
  fetchCommentsForDrawer: () => Promise<any[]>;
  onSendMessage: (content: string, parentId?: string | null, files?: any[]) => Promise<any>;
}

export const SalesOrderChatDrawerDesktop: React.FC<SalesOrderChatDrawerViewProps> = ({
  activeOrder,
  linkedTicket,
  currentUserId,
  targetEntityName,
  targetChannelId,
  onClose,
  fetchCommentsForDrawer,
  onSendMessage,
}) => {
  const extRef = (activeOrder as any).external_reference || (activeOrder as any).externalReference;
  const channel = {
    id: targetChannelId,
    owner_name: linkedTicket?.title || activeOrder.customer_name_snapshot || activeOrder.order_number,
    created_by: { name: activeOrder.customer_name_snapshot || 'Customer' },
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'flex-end',
        animation: 'fadeIn 0.2s ease-out',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '540px',
          height: '100%',
          backgroundColor: '#ffffff',
          boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ padding: '0.9rem 1.25rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #bfdbfe', flexShrink: 0 }}>
              <MessageSquare size={18} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>{activeOrder.order_number}</span>
                {extRef && (
                  <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '0.12rem 0.45rem', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' }}>
                    Ref #{extRef}
                  </span>
                )}
                {linkedTicket && (
                  <a
                    href={`/#/tickets?ticketId=${linkedTicket.id}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.12rem 0.5rem', borderRadius: '4px', backgroundColor: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                  >
                    <Tag size={11} />
                    Ticket #{linkedTicket.reference_id || linkedTicket.id.slice(0, 8)}
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {activeOrder.customer_name_snapshot || (linkedTicket?.title ? `Discussion: ${linkedTicket.title}` : 'Sales Order Discussion & Files')}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('chat_refresh_trigger'))}
              title="Refresh conversation"
              style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.4rem', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <RefreshCw size={15} />
            </button>
            <button
              onClick={onClose}
              style={{ background: 'none', border: 'none', padding: '0.4rem', cursor: 'pointer', color: '#94a3b8', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <ChatPanelDesktop
            key={`${targetEntityName}-${targetChannelId}`}
            selectedChannel={channel}
            currentUserId={currentUserId}
            entityName={targetEntityName}
            fetchComments={fetchCommentsForDrawer}
            onSendMessage={onSendMessage}
            showHeader={false}
            theme={{
              primaryColor: '#2563eb',
              bubbleSelfBg: '#2563eb',
              bubbleSelfText: '#ffffff',
              bubbleOtherBg: '#f1f5f9',
              bubbleOtherText: '#0f172a',
            }}
          />
        </div>
      </div>
    </div>
  );
};
