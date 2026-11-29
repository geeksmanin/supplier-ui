import React, { useState, useEffect, useCallback } from 'react';
import { X, MessageSquare, ExternalLink, RefreshCw, Tag } from 'lucide-react';
import { useMediaQuery, apiClient } from '@geeksman/core-ui';
import { ChatPanelDesktop, ChatPanelMobile } from '@geeksman/comments';
import { SalesOrder } from './SalesOrderList';

export interface SalesOrderChatDrawerProps {
  order: SalesOrder | null;
  isOpen: boolean;
  onClose: () => void;
  currentUserId?: string;
}

export const SalesOrderChatDrawer: React.FC<SalesOrderChatDrawerProps> = ({
  order,
  isOpen,
  onClose,
  currentUserId = 'staff_user'
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [activeOrder, setActiveOrder] = useState<SalesOrder | null>(order);
  const [linkedTicket, setLinkedTicket] = useState<any | null>(null);
  const [loadingTicket, setLoadingTicket] = useState<boolean>(false);

  useEffect(() => {
    setActiveOrder(order);
  }, [order]);

  // Dual-Key Matching: Check ticket by external reference ID or database ID/UUID
  useEffect(() => {
    if (!isOpen || !activeOrder) {
      setLinkedTicket(null);
      return;
    }

    let isMounted = true;
    const findLinkedTicket = async () => {
      setLoadingTicket(true);
      const extRef = (activeOrder as any).external_reference || (activeOrder as any).externalReference || (activeOrder as any).reference_id;
      const orderId = activeOrder.id ? String(activeOrder.id) : '';
      const orderNumber = activeOrder.order_number || '';

      try {
        // 1. Try match on external reference ID (e.g. 744175)
        if (extRef) {
          const resExt = await apiClient.get('/ticketing/tickets', {
            params: { reference_type: 'sales_order', reference_id: String(extRef).trim() }
          });
          const listExt = resExt.data?.data || resExt.data || [];
          if (Array.isArray(listExt) && listExt.length > 0 && listExt[0]?.id) {
            if (isMounted) {
              setLinkedTicket(listExt[0]);
              setLoadingTicket(false);
            }
            return;
          }
        }

        // 2. Try match on database ID / UUID
        if (orderId) {
          const resId = await apiClient.get('/ticketing/tickets', {
            params: { reference_type: 'sales_order', reference_id: orderId.trim() }
          });
          const listId = resId.data?.data || resId.data || [];
          if (Array.isArray(listId) && listId.length > 0 && listId[0]?.id) {
            if (isMounted) {
              setLinkedTicket(listId[0]);
              setLoadingTicket(false);
            }
            return;
          }
        }

        // 3. Fallback check with order number
        if (orderNumber && orderNumber !== extRef && orderNumber !== orderId) {
          const resNum = await apiClient.get('/ticketing/tickets', {
            params: { reference_type: 'sales_order', reference_id: orderNumber.trim() }
          });
          const listNum = resNum.data?.data || resNum.data || [];
          if (Array.isArray(listNum) && listNum.length > 0 && listNum[0]?.id) {
            if (isMounted) {
              setLinkedTicket(listNum[0]);
              setLoadingTicket(false);
            }
            return;
          }
        }

        if (isMounted) {
          setLinkedTicket(null);
        }
      } catch (err) {
        console.warn('Could not find linked ticket for order:', err);
        if (isMounted) setLinkedTicket(null);
      } finally {
        if (isMounted) setLoadingTicket(false);
      }
    };

    findLinkedTicket();
    return () => {
      isMounted = false;
    };
  }, [isOpen, activeOrder]);

  const fetchCommentsForDrawer = useCallback(async () => {
    if (linkedTicket?.id) {
      try {
        const [commentsRes, activitiesRes] = await Promise.all([
          apiClient.get('/comments/comments', {
            params: { entity_name: 'ticket', entity_id: linkedTicket.id }
          }),
          apiClient.get('/ticketing/tickets/detail/activities', {
            params: { id: linkedTicket.id }
          }).catch(() => ({ data: { data: [] } }))
        ]);

        const rawComments = commentsRes.data?.data || commentsRes.data || [];
        const rawActivities = activitiesRes.data?.data || activitiesRes.data || [];

        const systemActivities = (rawActivities || []).map((act: any, actIdx: number) => {
          let details: any = {};
          try {
            details = typeof act.details === 'string' ? JSON.parse(act.details) : act.details || {};
          } catch (e) {}

          let content = `Ticket ${act.event_type || 'activity'}`;
          if (act.event_type === 'transferred') {
            content = `Ticket transferred to ${details.new_to_name || details.new_staff_id || 'new team/staff'} by ${act.actor_name || 'System'}${details.reason ? ` (Reason: ${details.reason})` : ''}`;
          } else if (act.event_type === 'assigned') {
            content = `Ticket assigned to ${details.new_to_name || details.assigned_staff_id || details.new_staff_id || 'staff'} by ${act.actor_name || 'System'}`;
          } else if (act.event_type === 'status_changed') {
            content = `Ticket status changed to ${details.new_status || details.status || 'updated'} by ${act.actor_name || 'System'}`;
          }

          return {
            id: `act_${act.id || act.created_at || actIdx}`,
            content,
            created_at: act.created_at,
            created_by: { id: act.actor_id || 'system', name: act.actor_name || 'System' },
            created_by_id: act.actor_id || 'system',
            is_system: true,
            metadata: { is_system: true, event_type: act.event_type, details }
          };
        });

        const combined = [...rawComments, ...systemActivities].sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );

        return combined;
      } catch (err) {
        console.error('Failed to load ticket comments for drawer:', err);
        return [];
      }
    } else if (activeOrder) {
      const orderId = Number(activeOrder.id) || 0;
      const orderUuid = `00000000-0000-0000-0000-${String(orderId).padStart(12, '0')}`;
      try {
        const res = await apiClient.get('/comments/comments', {
          params: { entity_name: 'sales_order', entity_id: orderUuid }
        });
        return res.data?.data || res.data || [];
      } catch (err) {
        console.error('Failed to load order comments:', err);
        return [];
      }
    }
    return [];
  }, [linkedTicket, activeOrder]);

  if (!isOpen || !activeOrder) {
    return null;
  }

  const orderId = Number(activeOrder.id) || 0;
  const orderUuid = `00000000-0000-0000-0000-${String(orderId).padStart(12, '0')}`;
  const extRef = (activeOrder as any).external_reference || (activeOrder as any).externalReference;

  const targetEntityName = linkedTicket?.id ? 'ticket' : 'sales_order';
  const targetChannelId = linkedTicket?.id || orderUuid;
  const channel = {
    id: targetChannelId,
    owner_name: linkedTicket?.title || activeOrder.customer_name_snapshot || activeOrder.order_number,
    created_by: {
      name: activeOrder.customer_name_snapshot || 'Customer'
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'flex-end',
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: isDesktop ? '540px' : '100%',
          height: '100%',
          backgroundColor: '#ffffff',
          boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: isDesktop ? 'slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)' : 'slideInUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '0.9rem 1.25rem',
            borderBottom: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #bfdbfe',
                flexShrink: 0
              }}
            >
              <MessageSquare size={18} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
                  {activeOrder.order_number}
                </span>
                {extRef && (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      padding: '0.12rem 0.45rem',
                      borderRadius: '4px',
                      backgroundColor: '#f1f5f9',
                      color: '#475569',
                      border: '1px solid #cbd5e1'
                    }}
                    title={`External Reference: ${extRef}`}
                  >
                    Ref #{extRef}
                  </span>
                )}
                {linkedTicket && (
                  <a
                    href={`/#/tickets?ticketId=${linkedTicket.id}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.12rem 0.5rem',
                      borderRadius: '4px',
                      backgroundColor: '#ecfdf5',
                      color: '#047857',
                      border: '1px solid #a7f3d0',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}
                    title="Open linked support ticket"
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
              onClick={() => {
                window.dispatchEvent(new CustomEvent('chat_refresh_trigger'));
              }}
              title="Refresh conversation"
              style={{
                background: 'none',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '0.4rem',
                cursor: 'pointer',
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <RefreshCw size={15} />
            </button>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                padding: '0.4rem',
                cursor: 'pointer',
                color: '#94a3b8',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Chat Panel Content */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {isDesktop ? (
            <ChatPanelDesktop
              key={`${targetEntityName}-${targetChannelId}`}
              selectedChannel={channel}
              currentUserId={currentUserId}
              entityName={targetEntityName}
              fetchComments={fetchCommentsForDrawer}
              onSendMessage={async (content, parentId, files) => {
                const res = await apiClient.post('/comments/comments', {
                  entity_name: targetEntityName,
                  entity_id: targetChannelId,
                  content,
                  parent_comment_id: parentId,
                  images: files
                });
                window.dispatchEvent(new CustomEvent('chat_refresh_trigger'));
                return res.data?.data || res.data || ({} as any);
              }}
              showHeader={false}
              theme={{
                primaryColor: '#2563eb',
                bubbleSelfBg: '#2563eb',
                bubbleSelfText: '#ffffff',
                bubbleOtherBg: '#f1f5f9',
                bubbleOtherText: '#0f172a'
              }}
            />
          ) : (
            <ChatPanelMobile
              key={`${targetEntityName}-${targetChannelId}`}
              selectedChannel={channel}
              currentUserId={currentUserId}
              entityName={targetEntityName}
              fetchComments={fetchCommentsForDrawer}
              onSendMessage={async (content, parentId, files) => {
                const res = await apiClient.post('/comments/comments', {
                  entity_name: targetEntityName,
                  entity_id: targetChannelId,
                  content,
                  parent_comment_id: parentId,
                  images: files
                });
                window.dispatchEvent(new CustomEvent('chat_refresh_trigger'));
                return res.data?.data || res.data || ({} as any);
              }}
              showHeader={false}
              theme={{
                primaryColor: '#2563eb',
                bubbleSelfBg: '#2563eb',
                bubbleSelfText: '#ffffff',
                bubbleOtherBg: '#f1f5f9',
                bubbleOtherText: '#0f172a'
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
