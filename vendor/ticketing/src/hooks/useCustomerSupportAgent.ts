import { useState, useCallback, useEffect, useMemo } from 'react';
import { apiClient, useToast, getCurrentUser, registerNotificationConsumer } from '@geeksman/core-ui';
import {
  useCustomerComments,
  saveCachedConversations,
  getCachedConversations,
  upsertCachedConversation,
  saveCachedMessages,
  getCachedMessages,
} from '@geeksman/comments';
import { useCustomerSales } from '@geeksman/sales';
import { useCustomerTickets } from './useCustomerTickets';
import { useCustomerTicketDetail } from './useCustomerTicketDetail';
import {
  CustomerTicketSummary,
  CustomerTicketStatus,
  CustomerTicketCategory,
  CustomerTicketPriority,
  TicketChatMessage,
  CreateCustomerTicketInput,
  CustomerReferenceOrder,
  CustomerReferenceSubscription,
  CustomerReferenceInvoice,
  QueryTypeItem,
} from '../types/customerSupport';

export interface UseCustomerSupportAgentOptions {
  customerId?: string;
  initialTicketId?: string;
}

export function useCustomerSupportAgent(options?: UseCustomerSupportAgentOptions) {
  const { showToast } = useToast();
  const {
    fetchCustomerTickets,
    fetchCustomerQueryTypes,
    createCustomerTicket,
    updateCustomerTicket,
  } = useCustomerTickets();
  const { fetchCustomerTicketDetail } = useCustomerTicketDetail();
  const { fetchCustomerComments, postCustomerComment } = useCustomerComments();
  const { fetchCustomerOrders, fetchCustomerSubscriptions, fetchCustomerInvoices } = useCustomerSales();
  const currentUser = getCurrentUser();
  const customerId = options?.customerId || localStorage.getItem('active_customer_id') || currentUser?.userId || '';
  const customerName = localStorage.getItem('active_customer_name') || currentUser?.userName || 'Valued Customer';

  // Navigation & View State
  const [activeView, setActiveView] = useState<'COMMON_CHAT' | 'TICKET_CHAT'>(
    options?.initialTicketId ? 'TICKET_CHAT' : 'COMMON_CHAT'
  );
  const [activeTicketId, setActiveTicketId] = useState<string | null>(options?.initialTicketId || null);

  // Tickets List & Filters & Pagination
  const [tickets, setTickets] = useState<CustomerTicketSummary[]>([]);
  const [loadingTickets, setLoadingTickets] = useState<boolean>(true);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CustomerTicketStatus>('ALL');
  const [ticketPage, setTicketPage] = useState<number>(1);
  const [totalTickets, setTotalTickets] = useState<number>(0);
  const [hasMoreTickets, setHasMoreTickets] = useState<boolean>(false);
  const [loadingMoreTickets, setLoadingMoreTickets] = useState<boolean>(false);

  // Query Types
  const [queryTypes, setQueryTypes] = useState<QueryTypeItem[]>([]);
  const [loadingQueryTypes, setLoadingQueryTypes] = useState<boolean>(false);

  // Common Chat & Operational Card
  const [commonMessages, setCommonMessages] = useState<any[]>([
    {
      id: 'welcome-support-msg',
      sender_type: 'agent',
      sender_name: 'Support Assistant',
      body: `Hello ${customerName}! I am your 24/7 Support Assistant. Use the operational buttons below (+ Issue, + Enquiry, + Subscription) to raise a ticket, or describe your query directly.`,
      created_at: new Date().toISOString(),
    },
  ]);
  const [sendingCommonMsg, setSendingCommonMsg] = useState<boolean>(false);
  const [isOpCardOpen, setIsOpCardOpen] = useState<boolean>(false);
  const [opCardPrefill, setOpCardPrefill] = useState<Partial<CreateCustomerTicketInput> | null>(null);
  const [isSubmittingTicket, setIsSubmittingTicket] = useState<boolean>(false);

  // Active Ticket Chatroom
  const [ticketMessages, setTicketMessages] = useState<TicketChatMessage[]>([]);
  const [loadingTicketMessages, setLoadingTicketMessages] = useState<boolean>(false);

  // Customer References
  const [orders, setOrders] = useState<CustomerReferenceOrder[]>([]);
  const [subscriptions, setSubscriptions] = useState<CustomerReferenceSubscription[]>([]);
  const [invoices, setInvoices] = useState<CustomerReferenceInvoice[]>([]);
  const [loadingReferences, setLoadingReferences] = useState<boolean>(false);
  const [loadingOrderLines, setLoadingOrderLines] = useState<boolean>(false);

  // ─── Mapper Helper ────────────────────────────────────────────────────────────
  const mapRawTicketToSummary = useCallback((t: any): CustomerTicketSummary => {
    let category: CustomerTicketCategory = 'GENERAL';
    const rawCat = (t.category || t.query_type || t.ticket_type || '').toUpperCase();
    if (rawCat.includes('ORDER')) category = 'ORDER_ISSUE';
    else if (rawCat.includes('SUB') || rawCat.includes('LICENSE')) category = 'SUBSCRIPTION';
    else if (rawCat.includes('BILL') || rawCat.includes('PAY') || rawCat.includes('INV')) category = 'BILLING_PAYMENT';
    else if (rawCat.includes('PROD') || rawCat.includes('CATALOG')) category = 'PRODUCT_ENQUIRY';
    else if (rawCat.includes('TECH') || rawCat.includes('BUG')) category = 'TECHNICAL_SUPPORT';

    let status: CustomerTicketStatus = 'OPEN';
    const rawStat = (t.status || '').toUpperCase();
    if (rawStat === 'IN_PROGRESS' || rawStat === 'IN PROGRESS') status = 'IN_PROGRESS';
    else if (rawStat === 'RESOLVED') status = 'RESOLVED';
    else if (rawStat === 'CLOSED' || rawStat === 'ARCHIVED') status = 'CLOSED';

    const priority: CustomerTicketPriority =
      (t.priority || '').toUpperCase() === 'URGENT' || (t.priority || '').toUpperCase() === 'HIGH'
        ? 'URGENT'
        : 'NORMAL';

    const rawNum = String(t.ticket_number || t.number || '').trim();
    const safeTicketNumber =
      rawNum && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawNum)
        ? rawNum
        : 'Support';

    return {
      id: String(t.id),
      ticket_number: safeTicketNumber,
      category,
      subject: t.subject || t.title || 'Support Request',
      description: t.description || '',
      status,
      priority,
      reference_type: t.reference_type || 'none',
      reference_id: t.reference_id,
      reference_name: t.reference_name || t.subscription_name,
      affected_items: Array.isArray(t.affected_items) ? t.affected_items : [],
      photos: Array.isArray(t.photos) ? t.photos : (Array.isArray(t.attachments) ? t.attachments : []),
      callback_contact: t.callback_contact || t.contact_phone || t.phone || '',
      created_at: t.created_at || new Date().toISOString(),
      updated_at: t.updated_at,
      last_message: t.last_message || {
        sender_type: 'agent',
        sender_name: 'Support Team',
        body: t.description ? (t.description.length > 60 ? `${t.description.slice(0, 57)}...` : t.description) : 'Ticket initiated',
        created_at: t.updated_at || t.created_at || new Date().toISOString(),
      },
      unread_count: t.unread_count || 0,
    };
  }, []);

  const CUSTOMER_TICKETS_DB = 'helpdesk_tickets_cache';
  const CUSTOMER_MSGS_DB = 'helpdesk_ticket_messages';

  const sortByUpdatedDesc = useCallback((list: CustomerTicketSummary[]): CustomerTicketSummary[] => {
    return [...list].sort((a, b) => {
      const ta = new Date(a.updated_at || a.created_at || 0).getTime();
      const tb = new Date(b.updated_at || b.created_at || 0).getTime();
      return tb - ta;
    });
  }, []);

  // ─── 1. Load IndexedDB + Paginated Tickets (Limit: 100) Sorted by updated_at ─
  const fetchTickets = useCallback(
    async (pageToFetch = 1, append = false): Promise<CustomerTicketSummary[]> => {
      if (!append) {
        setLoadingTickets(true);
      }
      setTicketsError(null);
      try {
        const result = await fetchCustomerTickets({
          page: pageToFetch,
          limit: 100,
          query: searchQuery.trim() || undefined,
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
        });

        const mapped: CustomerTicketSummary[] = sortByUpdatedDesc(result.items.map(mapRawTicketToSummary));

        if (append) {
          setTickets((prev) => {
            const byId = new Map<string, CustomerTicketSummary>();
            prev.forEach((t) => byId.set(t.id, t));
            mapped.forEach((t) => byId.set(t.id, t));
            return sortByUpdatedDesc(Array.from(byId.values()));
          });
        } else {
          setTickets(mapped);
          if (!searchQuery.trim() && statusFilter === 'ALL') {
            saveCachedConversations(mapped as any, CUSTOMER_TICKETS_DB).catch(() => { });
          }
        }

        setTicketPage(result.page);
        setTotalTickets(result.total);
        setHasMoreTickets(result.hasMore);

        return mapped;
      } catch (err: any) {
        console.warn('[CustomerSupportAgent] Failed to fetch tickets:', err);
        setTicketsError(err?.message || 'Failed to load tickets');
        return [];
      } finally {
        setLoadingTickets(false);
      }
    },
    [fetchCustomerTickets, searchQuery, statusFilter, mapRawTicketToSummary, sortByUpdatedDesc]
  );

  // Load More Tickets Handler
  const loadMoreTickets = useCallback(async () => {
    if (loadingMoreTickets || !hasMoreTickets) return;
    setLoadingMoreTickets(true);
    try {
      const nextPage = ticketPage + 1;
      await fetchTickets(nextPage, true);
    } catch (err) {
      console.warn('[CustomerSupportAgent] Failed to load more tickets:', err);
    } finally {
      setLoadingMoreTickets(false);
    }
  }, [loadingMoreTickets, hasMoreTickets, ticketPage, fetchTickets]);

  // Fetch Query Types
  const fetchQueryTypes = useCallback(async () => {
    setLoadingQueryTypes(true);
    try {
      const list = await fetchCustomerQueryTypes();
      setQueryTypes(list);
    } catch (err) {
      console.warn('[CustomerSupportAgent] Failed to fetch query types:', err);
    } finally {
      setLoadingQueryTypes(false);
    }
  }, [fetchCustomerQueryTypes]);

  // Fetch Order Items on-demand
  const fetchOrderLines = useCallback(async (orderId: string) => {
    if (!orderId) return;
    setLoadingOrderLines(true);
    try {
      const res = await (apiClient as any).get(`/sales/customer/orders/${orderId}`);
      const data = res.data?.data || res.data;
      const lines = data?.lines || data?.order_lines || [];
      const items = lines.map((it: any, idx: number) => ({
        id: String(it.id || it.item_id || it.sku || `line-${it.product_id || idx}`),
        product_id: String(it.product_id || it.variant_id || ''),
        product_name: it.product_name_snapshot || it.product_name || it.item_name || 'Product',
        sku: it.sku || '',
        quantity: Number(it.quantity || 1),
        unit_price: Number(it.unit_price || it.rate || 0),
      }));
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, items } : o))
      );
    } catch (err) {
      console.warn('[CustomerSupportAgent] Failed to fetch order items:', err);
    } finally {
      setLoadingOrderLines(false);
    }
  }, []);

  // ─── 2. Instant IndexedDB Messages + Background API Sync ──────────────────────
  const mapCommentList = useCallback((commentsList: any[], ticketId: string): TicketChatMessage[] => {
    return (Array.isArray(commentsList) ? commentsList : []).map((c: any, idx: number) => {
      const authorId = String(c.created_by?.id || c.created_by_id || c.sender_id || c.user_id || '').toLowerCase();
      const currentId = String(currentUser?.userId || customerId || '').toLowerCase();
      const isAuthorSelf = !!(currentId && authorId && (authorId === currentId));
      const isExplicitCustomer = c.sender_type === 'user' || c.sender_type === 'customer' || c.is_customer;
      const isCustomer = isAuthorSelf || isExplicitCustomer;

      const authorName = c.sender_name || c.created_by?.name || (isCustomer ? customerName : 'Support Coordinator');

      return {
        id: String(c.id || c.comment_id || `comment-${c.created_at || idx}`),
        ticket_id: ticketId,
        sender_type: isCustomer ? 'customer' : 'staff',
        sender_id: c.created_by?.id || c.created_by_id || c.sender_id || c.user_id,
        sender_name: authorName,
        body: c.body || c.content || c.message || '',
        images: c.images || c.attachments || [],
        created_at: c.created_at || new Date().toISOString(),
        is_activity: c.is_activity || false,
      };
    });
  }, [currentUser?.userId, customerId, customerName]);

  const fetchTicketMessages = useCallback(async (ticketId: string): Promise<TicketChatMessage[]> => {
    if (!ticketId) return [];

    // 1. Render IndexedDB messages immediately (0ms)
    let hadCached = false;
    try {
      const cached = await getCachedMessages(ticketId, CUSTOMER_MSGS_DB);
      if (Array.isArray(cached) && cached.length > 0) {
        hadCached = true;
        setTicketMessages(mapCommentList(cached, ticketId));
      }
    } catch (_) { }

    if (!hadCached) {
      setLoadingTicketMessages(true);
    }

    // 2. Background fetch fresh messages & persist to IndexedDB
    try {
      const commentsList = await fetchCustomerComments(ticketId, 'ticket');
      const mapped = mapCommentList(commentsList, ticketId);
      setTicketMessages(mapped);
      if (mapped.length > 0) {
        saveCachedMessages(mapped as any, CUSTOMER_MSGS_DB, false).catch(() => { });
      }
      return mapped;
    } catch (err) {
      console.error('[CustomerSupportAgent] Failed to load ticket messages:', err);
      if (!hadCached) setTicketMessages([]);
      return [];
    } finally {
      setLoadingTicketMessages(false);
    }
  }, [fetchCustomerComments, mapCommentList]);

  // ─── 3. Fetch Customer References (Orders, Subscriptions, Invoices) ───────────
  const fetchCustomerReferences = useCallback(async () => {
    setLoadingReferences(true);
    try {
      const [rawOrders, rawSubs, rawInvoices] = await Promise.all([
        fetchCustomerOrders().catch(() => []),
        fetchCustomerSubscriptions().catch(() => []),
        fetchCustomerInvoices().catch(() => []),
      ]);

      const mappedOrders: CustomerReferenceOrder[] = (Array.isArray(rawOrders) ? rawOrders : []).map((o: any) => ({
        id: String(o.id),
        number: o.order_number || o.document_number || o.number || `ORD-${o.id}`,
        date: o.order_date || o.created_at || '',
        total_amount: Number(o.total_amount || o.net_total || 0),
        status: o.status || 'Confirmed',
        items: (o.items || o.order_lines || o.lines || []).map((it: any, idx: number) => ({
          id: String(it.id || it.item_id || it.sku || `line-${it.product_id || idx}`),
          product_id: String(it.product_id || it.variant_id || ''),
          product_name: it.product_name || it.item_name || 'Product',
          sku: it.sku || '',
          quantity: Number(it.quantity || 1),
          unit_price: Number(it.unit_price || it.rate || 0),
        })),
      }));
      setOrders(mappedOrders);

      const mappedSubs: CustomerReferenceSubscription[] = (Array.isArray(rawSubs) ? rawSubs : []).map((s: any) => ({
        id: String(s.id),
        name: s.name || s.subscription_name || s.plan_name || 'Software Subscription',
        plan_name: s.plan_name || s.name || 'Pro Plan',
        status: s.status || 'Active',
        valid_until: s.valid_until || s.expiry_date,
        license_key: s.license_key,
      }));
      setSubscriptions(mappedSubs);

      const mappedInvoices: CustomerReferenceInvoice[] = (Array.isArray(rawInvoices) ? rawInvoices : []).map((i: any) => ({
        id: String(i.id),
        number: i.invoice_number || i.number || `INV-${i.id}`,
        date: i.invoice_date || i.created_at || '',
        amount: Number(i.total_amount || i.net_total || 0),
        payment_status: i.payment_status || i.status || 'Unpaid',
        due_date: i.due_date,
      }));
      setInvoices(mappedInvoices);
    } catch (err) {
      console.warn('[CustomerSupportAgent] Reference pre-fetch partial error:', err);
    } finally {
      setLoadingReferences(false);
    }
  }, [fetchCustomerOrders, fetchCustomerSubscriptions, fetchCustomerInvoices]);

  // Initial Load: read IndexedDB first (0ms), then fetch top 200 sorted by updated_at
  useEffect(() => {
    getCachedConversations(CUSTOMER_TICKETS_DB)
      .then((cached) => {
        if (Array.isArray(cached) && cached.length > 0) {
          setTickets(sortByUpdatedDesc(cached.map(mapRawTicketToSummary)));
        }
      })
      .catch(() => { });

    fetchTickets(1, false);
    fetchCustomerReferences();
    fetchQueryTypes();
  }, [fetchTickets, fetchCustomerReferences, fetchQueryTypes, mapRawTicketToSummary, sortByUpdatedDesc]);

  // Notification listener: fetch ONLY the single changed ticket & upsert into IndexedDB
  useEffect(() => {
    const upsertSingleTicketById = async (ticketId: string) => {
      if (!ticketId) return;
      const fresh = await fetchCustomerTicketDetail(ticketId);
      if (!fresh) return;
      const mapped = mapRawTicketToSummary(fresh);
      upsertCachedConversation(mapped as any, CUSTOMER_TICKETS_DB).catch(() => { });
      setTickets((prev) => {
        const filtered = prev.filter((t) => t.id !== mapped.id);
        return sortByUpdatedDesc([mapped, ...filtered]);
      });
      if (activeTicketId === mapped.id) {
        fetchTicketMessages(mapped.id);
      }
    };

    const extractTicketId = (event: any): string => {
      if (!event) return '';
      let meta: any = event?.metadata;
      if (typeof meta === 'string') {
        try { meta = JSON.parse(meta); } catch (_) { }
      }
      const entityName = String(meta?.entity_name || event?.entity_name || event?.entity_type || '').toLowerCase();
      const refType = String(meta?.reference_type || event?.reference_type || '').toLowerCase();
      const directId =
        meta?.ticket_id ||
        event?.ticket_id ||
        (entityName.includes('ticket') ? meta?.entity_id || event?.entity_id : '') ||
        (refType.includes('ticket') ? meta?.reference_id || event?.reference_id : '');
      if (directId) return String(directId);
      const link = typeof event?.link === 'string' ? event.link : '';
      const linkMatch = link.match(/\/tickets\/([0-9a-f-]{8,})/i);
      if (linkMatch?.[1]) return linkMatch[1];
      return '';
    };

    const handleRealtimeEvent = (event: any) => {
      const ticketId = extractTicketId(event);
      if (ticketId) {
        upsertSingleTicketById(ticketId);
      }
    };

    const unsub = registerNotificationConsumer('*', handleRealtimeEvent);

    return () => {
      unsub();
    };
  }, [activeTicketId, fetchCustomerTicketDetail, fetchTicketMessages, mapRawTicketToSummary, sortByUpdatedDesc]);

  // Load messages when activeTicketId changes
  useEffect(() => {
    if (activeTicketId && activeView === 'TICKET_CHAT') {
      fetchTicketMessages(activeTicketId);
    }
  }, [activeTicketId, activeView, fetchTicketMessages]);

  // ─── 4. Navigation & Selectors ────────────────────────────────────────────────
  const selectCommonChat = useCallback(() => {
    setActiveView('COMMON_CHAT');
    setActiveTicketId(null);
  }, []);

  const selectTicket = useCallback((ticketId: string) => {
    setActiveTicketId(ticketId);
    setActiveView('TICKET_CHAT');
  }, []);

  const openOpCard = useCallback((prefill?: Partial<CreateCustomerTicketInput>) => {
    if (prefill) {
      setOpCardPrefill(prefill);
    } else {
      setOpCardPrefill(null);
    }
    setIsOpCardOpen(true);
  }, []);

  const closeOpCard = useCallback(() => {
    setIsOpCardOpen(false);
    setOpCardPrefill(null);
  }, []);

  // ─── 5. Conversational Bot Messages (Common Chat) ─────────────────────────────
  const sendCommonMessage = useCallback(
    async (text: string, metadata?: any) => {
      if (!text.trim() || sendingCommonMsg) return;

      const userMsg = {
        id: `user-${Date.now()}`,
        sender_type: 'user',
        sender_name: customerName,
        body: text,
        created_at: new Date().toISOString(),
      };

      setCommonMessages((prev) => [...prev, userMsg]);
      setSendingCommonMsg(true);

      const lower = text.toLowerCase();

      setTimeout(() => {
        if (metadata?.category === 'ORDER_ISSUE' || lower.includes('order') || lower.includes('delivery') || lower.includes('package')) {
          setCommonMessages((prev) => [
            ...prev,
            {
              id: `agent-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Support Assistant',
              body: 'I can certainly help with an order or shipment! Select your order below or raise a ticket directly:',
              created_at: new Date().toISOString(),
              type: 'ORDER_SELECTOR_PROMPT',
              orders_count: orders.length,
            },
          ]);
          openOpCard({
            category: 'ORDER_ISSUE',
            reference_type: 'order',
            subject: 'Delivery / Order Inquiry',
          });
        } else if (metadata?.category === 'SUBSCRIPTION' || lower.includes('subscription') || lower.includes('license') || lower.includes('plan')) {
          setCommonMessages((prev) => [
            ...prev,
            {
              id: `agent-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Support Assistant',
              body: 'I am here to assist with your software subscription and license keys. You can specify the details in the card below:',
              created_at: new Date().toISOString(),
            },
          ]);
          openOpCard({
            category: 'SUBSCRIPTION',
            reference_type: 'subscription',
            subject: 'Subscription / License Key Inquiry',
          });
        } else if (lower.includes('list') || lower.includes('my tickets') || lower.includes('open') || lower.includes('status')) {
          setCommonMessages((prev) => [
            ...prev,
            {
              id: `agent-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Support Assistant',
              body: `You have ${tickets.length} ticket(s) recorded in your support history. You can view each one directly in the list on the left.`,
              created_at: new Date().toISOString(),
            },
          ]);
        } else {
          setCommonMessages((prev) => [
            ...prev,
            {
              id: `agent-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Support Assistant',
              body: 'Got it! I have opened the ticket creator card for you below. Please fill out the details and our support engineers will review it right away.',
              created_at: new Date().toISOString(),
            },
          ]);
          openOpCard({
            category: 'GENERAL',
            subject: text.slice(0, 80),
            description: text,
          });
        }
        setSendingCommonMsg(false);
      }, 400);
    },
    [customerName, sendingCommonMsg, orders.length, tickets.length, openOpCard]
  );

  // ─── 6. Create Ticket (Operational Card) ──────────────────────────────────────
  const createTicket = useCallback(
    async (input: CreateCustomerTicketInput): Promise<CustomerTicketSummary | null> => {
      setIsSubmittingTicket(true);
      const tempId = `temp-${Date.now()}`;
      const tempNumber = `TCK-${String(Date.now()).slice(-4)}`;

      // 1. Optimistic Ticket Object
      const optimisticTicket: CustomerTicketSummary = {
        id: tempId,
        ticket_number: tempNumber,
        category: input.category,
        subject: input.subject,
        description: input.description,
        status: 'OPEN',
        priority: input.urgency,
        reference_type: input.reference_type || 'none',
        reference_id: input.reference_id,
        reference_name: input.reference_name,
        affected_items: input.affected_items,
        photos: input.photos,
        callback_contact: input.callback_contact,
        created_at: new Date().toISOString(),
        last_message: {
          sender_type: 'customer',
          sender_name: customerName,
          body: input.description,
          created_at: new Date().toISOString(),
        },
        unread_count: 0,
      };

      // Instantly prepend to ticket list for smooth UX
      setTickets((prev) => [optimisticTicket, ...prev]);

      // Add confirmed card message into Common Chat stream
      setCommonMessages((prev) => [
        ...prev,
        {
          id: `confirmed-${Date.now()}`,
          sender_type: 'agent',
          sender_name: 'Support Assistant',
          body: `Your ticket has been logged successfully! Our team will respond shortly.`,
          created_at: new Date().toISOString(),
          ticket_card: optimisticTicket,
        },
      ]);

      closeOpCard();

      try {
        const payload = {
          title: input.subject,
          subject: input.subject,
          description: input.description,
          category: input.category,
          priority: input.urgency === 'URGENT' ? 'urgent' : 'medium',
          reference_type: input.reference_type,
          reference_id: input.reference_id,
          reference_name: input.reference_name,
          caller_name: input.caller_name,
          caller_phone: input.caller_phone,
          caller_email: input.caller_email,
          caller_designation: input.caller_designation,
          query_type_id: input.query_type_id,
          subquery_type_id: input.subquery_type_id,
          metadata: {
            affected_items: input.affected_items,
            photos: input.photos,
            callback_contact: input.callback_contact || input.caller_phone,
            client_msg_id: input.client_msg_id || tempId,
            caller_name: input.caller_name,
            caller_phone: input.caller_phone,
            caller_email: input.caller_email,
            caller_designation: input.caller_designation,
            query_type_id: input.query_type_id,
            subquery_type_id: input.subquery_type_id,
          },
          images: (input.photos || []).map((url) => ({ url })),
          source: 'customer_portal_support_agent',
        };

        const confirmed = await createCustomerTicket(payload);
        const confirmedId = String(confirmed?.id || tempId);
        const confirmedNumber = confirmed?.ticket_number || confirmed?.number || tempNumber;

        // Reconcile optimistic ticket in-place
        setTickets((prev) =>
          prev.map((t) =>
            t.id === tempId
              ? {
                ...t,
                id: confirmedId,
                ticket_number: confirmedNumber,
              }
              : t
          )
        );

        showToast(`Ticket #${confirmedNumber} created successfully!`, 'success');
        return {
          ...optimisticTicket,
          id: confirmedId,
          ticket_number: confirmedNumber,
        };
      } catch (err: any) {
        console.error('[CustomerSupportAgent] Create ticket error:', err);
        showToast(err?.response?.data?.message || 'Failed to create ticket', 'error');
        // Keep optimistic ticket or revert if requested
        return optimisticTicket;
      } finally {
        setIsSubmittingTicket(false);
      }
    },
    [customerName, closeOpCard, createCustomerTicket, showToast]
  );

  // ─── 7. Post Ticket Reply (Active Ticket Chatroom) ─────────────────────────────
  const sendTicketReply = useCallback(
    async (body: string, images?: string[]) => {
      if (!activeTicketId || (!body.trim() && (!images || images.length === 0))) return;

      const tempMsg: TicketChatMessage = {
        id: `reply-${Date.now()}`,
        ticket_id: activeTicketId,
        sender_type: 'customer',
        sender_id: currentUser?.userId,
        sender_name: customerName,
        body,
        images: images || [],
        created_at: new Date().toISOString(),
      };

      setTicketMessages((prev) => [...prev, tempMsg]);

      try {
        await postCustomerComment({
          entity_id: activeTicketId,
          entity_name: 'ticket',
          content: body,
          images: images || [],
        });
        // Background refresh
        fetchTicketMessages(activeTicketId);
      } catch (err: any) {
        console.error('[CustomerSupportAgent] Failed to post ticket reply:', err);
        showToast(err?.response?.data?.message || 'Failed to send message', 'error');
      }
    },
    [activeTicketId, currentUser?.userId, customerName, fetchTicketMessages, postCustomerComment, showToast]
  );

  // ─── 8. Resolve Ticket Action ─────────────────────────────────────────────────
  const resolveTicket = useCallback(
    async (ticketId?: string) => {
      const targetId = ticketId || activeTicketId;
      if (!targetId) return;

      try {
        await updateCustomerTicket(targetId, { status: 'resolved' });

        // Update local ticket state
        setTickets((prev) =>
          prev.map((t) => (t.id === targetId ? { ...t, status: 'RESOLVED' as CustomerTicketStatus } : t))
        );

        // Add activity message
        const activityMsg: TicketChatMessage = {
          id: `act-${Date.now()}`,
          ticket_id: targetId,
          sender_type: 'system',
          sender_name: 'System',
          body: 'Ticket marked as resolved by customer.',
          created_at: new Date().toISOString(),
          is_activity: true,
          activity_type: 'STATUS_CHANGE',
        };
        setTicketMessages((prev) => [...prev, activityMsg]);

        showToast('Ticket marked as resolved. Thank you!', 'success');
      } catch (err: any) {
        console.error('[CustomerSupportAgent] Failed to resolve ticket:', err);
        showToast(err?.response?.data?.message || 'Failed to update ticket status', 'error');
      }
    },
    [activeTicketId, updateCustomerTicket, showToast]
  );

  // ─── Filtered Tickets (Search & Status) ────────────────────────────────────────
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.ticket_number.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.reference_name && t.reference_name.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [tickets, statusFilter, searchQuery]);

  // Active ticket object
  const activeTicket = useMemo(() => {
    return tickets.find((t) => t.id === activeTicketId) || null;
  }, [tickets, activeTicketId]);

  const createFollowUpTicket = useCallback((sourceTicket: CustomerTicketSummary) => {
    setActiveView('COMMON_CHAT');
    setActiveTicketId(null);
    openOpCard({
      category: sourceTicket.category,
      subject: `Follow-up: ${sourceTicket.subject}`.slice(0, 120),
      description: `Follow-up to resolved ticket #${sourceTicket.ticket_number}: `,
      reference_type: sourceTicket.reference_type,
      reference_id: sourceTicket.reference_id,
      reference_name: sourceTicket.reference_name,
    });
  }, [openOpCard]);

  const refreshTickets = useCallback(() => {
    void fetchTickets(1, false);
  }, [fetchTickets]);

  return {
    // View state
    activeView,
    activeTicketId,
    activeTicket,
    selectCommonChat,
    selectTicket,
    createFollowUpTicket,

    // Tickets
    tickets,
    filteredTickets,
    loadingTickets,
    ticketsError,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    fetchTickets,
    refreshTickets,
    ticketPage,
    totalTickets,
    hasMoreTickets,
    loadingMoreTickets,
    loadMoreTickets,

    // Query Types
    queryTypes,
    loadingQueryTypes,
    fetchQueryTypes,

    // Common Chat & Assistant
    commonMessages,
    sendingCommonMsg,
    sendCommonMessage,
    isOpCardOpen,
    opCardPrefill,
    openOpCard,
    closeOpCard,

    // Ticket Creation
    createTicket,
    isSubmittingTicket,

    // Active Ticket Chatroom
    ticketMessages,
    loadingTicketMessages,
    sendTicketReply,
    resolveTicket,

    // References
    orders,
    subscriptions,
    invoices,
    loadingReferences,
    loadingOrderLines,
    fetchOrderLines,
    fetchCustomerReferences,
  };
}
