import { useState, useEffect, useCallback } from 'react';
import { UIRegistry } from '@geeksman/core-ui';
import { fetchEntityComments, createEntityComment } from '@geeksman/comments';
import type { SalesOrder } from '../components/SalesOrderList';

export const useSalesOrderChatDrawer = (order: SalesOrder | null, isOpen: boolean) => {
  const [activeOrder, setActiveOrder] = useState<SalesOrder | null>(order);
  const [linkedTicket, setLinkedTicket] = useState<any | null>(null);
  const [loadingTicket, setLoadingTicket] = useState<boolean>(false);

  useEffect(() => {
    setActiveOrder(order);
  }, [order]);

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
        const findTicketByRef = UIRegistry.getCoreDataBridge().findTicketByReference;
        if (!findTicketByRef) {
          if (isMounted) setLinkedTicket(null);
          return;
        }
        if (extRef) {
          const resExt = await findTicketByRef({ reference_type: 'sales_order', reference_id: String(extRef).trim() });
          const listExt = resExt.data?.data || resExt.data || [];
          if (Array.isArray(listExt) && listExt.length > 0 && listExt[0]?.id) {
            if (isMounted) {
              setLinkedTicket(listExt[0]);
              setLoadingTicket(false);
            }
            return;
          }
        }

        if (orderId) {
          const resId = await findTicketByRef({ reference_type: 'sales_order', reference_id: orderId.trim() });
          const listId = resId.data?.data || resId.data || [];
          if (Array.isArray(listId) && listId.length > 0 && listId[0]?.id) {
            if (isMounted) {
              setLinkedTicket(listId[0]);
              setLoadingTicket(false);
            }
            return;
          }
        }

        if (orderNumber && orderNumber !== extRef && orderNumber !== orderId) {
          const resNum = await findTicketByRef({ reference_type: 'sales_order', reference_id: orderNumber.trim() });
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
        const fetchActivities = UIRegistry.getCoreDataBridge().fetchTicketActivities;
        const [commentsRes, activitiesRes] = await Promise.all([
          fetchEntityComments('ticket', linkedTicket.id),
          fetchActivities ? fetchActivities(linkedTicket.id).catch(() => ({ data: { data: [] } })) : Promise.resolve({ data: { data: [] } }),
        ]);

        const rawComments = commentsRes.data?.data || commentsRes.data || [];
        const rawActivities = activitiesRes.data?.data || activitiesRes.data || [];

        const systemActivities = (rawActivities || []).map((act: any, actIdx: number) => {
          let details: any = {};
          try {
            details = typeof act.details === 'string' ? JSON.parse(act.details) : act.details || {};
          } catch {}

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
            metadata: { is_system: true, event_type: act.event_type, details },
          };
        });

        return [...rawComments, ...systemActivities].sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      } catch (err) {
        console.error('Failed to load ticket comments for drawer:', err);
        return [];
      }
    } else if (activeOrder) {
      const orderId = Number(activeOrder.id) || 0;
      const orderUuid = `00000000-0000-0000-0000-${String(orderId).padStart(12, '0')}`;
      try {
        const res = await fetchEntityComments('sales_order', orderUuid);
        return res.data?.data || res.data || [];
      } catch (err) {
        console.error('Failed to load order comments:', err);
        return [];
      }
    }
    return [];
  }, [linkedTicket, activeOrder]);

  const orderId = Number(activeOrder?.id) || 0;
  const orderUuid = `00000000-0000-0000-0000-${String(orderId).padStart(12, '0')}`;
  const targetEntityName = linkedTicket?.id ? 'ticket' : 'sales_order';
  const targetChannelId = linkedTicket?.id || orderUuid;

  const handleSendMessage = useCallback(async (content: string, parentId?: string | null, files?: any[]) => {
    const res = await createEntityComment({
      entity_name: targetEntityName,
      entity_id: targetChannelId,
      content,
      parent_comment_id: parentId,
      images: files,
    });
    window.dispatchEvent(new CustomEvent('chat_refresh_trigger'));
    return res.data?.data || res.data || ({} as any);
  }, [targetEntityName, targetChannelId]);

  return {
    activeOrder,
    linkedTicket,
    loadingTicket,
    targetEntityName,
    targetChannelId,
    fetchCommentsForDrawer,
    handleSendMessage,
  };
};
