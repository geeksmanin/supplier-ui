import React from 'react';
import { RefreshCw, Tag, ExternalLink } from 'lucide-react';
import { MobileBottomBanner } from '@geeksman/core-ui';
import { ChatPanelMobile } from '@geeksman/comments';
import type { SalesOrderChatDrawerViewProps } from './SalesOrderChatDrawer.types';

export const SalesOrderChatDrawerMobile: React.FC<SalesOrderChatDrawerViewProps> = ({
  activeOrder,
  linkedTicket,
  currentUserId,
  targetEntityName,
  targetChannelId,
  onClose,
  fetchCommentsForDrawer,
  onSendMessage,
}) => {
  const channel = {
    id: targetChannelId,
    owner_name: linkedTicket?.title || activeOrder.customer_name_snapshot || activeOrder.order_number,
    created_by: { name: activeOrder.customer_name_snapshot || 'Customer' },
  };

  return (
    <MobileBottomBanner
      isOpen={true}
      onClose={onClose}
      title={activeOrder.order_number}
      subtitle={activeOrder.customer_name_snapshot || (linkedTicket?.title ? `Discussion: ${linkedTicket.title}` : 'Sales Order Discussion')}
    >
      <div style={{ display: 'flex', flexDirection: 'column', height: '72vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.25rem 0 0.5rem', borderBottom: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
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
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('chat_refresh_trigger'))}
            title="Refresh conversation"
            style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.35rem', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <RefreshCw size={14} />
          </button>
        </div>

        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <ChatPanelMobile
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
    </MobileBottomBanner>
  );
};
