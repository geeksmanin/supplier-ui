import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { apiClient, useToast, getCurrentUser, registerNotificationConsumer, resolveMediaUrl } from '@geeksman/core-ui';
import { useCustomerComments } from '@geeksman/comments';
import { useCustomerOrganisations } from '@geeksman/contacts';
import { useCustomerSales } from '@geeksman/sales';
import { useCustomerTickets } from './useCustomerTickets';
import { readCustomerPortalPolicy } from '../agents/customer/utils/portalPolicy';
import { resolveTicketPriority } from '../utils/ticketMetadata';
import { dedupeSubscriptionSegments, normalizeSubscriptionLabel } from '../utils/subscriptionLabel';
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
  CustomerReferenceOrganisation,
  CustomerPortalTicketingPolicy,
  QueryTypeItem,
} from '../types/customerSupport';

function buildSupportWelcomeBody(customerName: string, mode: 'all' | 'subscription_only'): string {
  if (mode === 'subscription_only') {
    return `Hello ${customerName}! I am your 24/7 Support Assistant. Use the + Subscription button below to raise a support ticket for your organisation subscription or license.`;
  }
  return `Hello ${customerName}! I am your 24/7 Support Assistant. Use the operational buttons below (+ Issue, + Enquiry, + Subscription) to raise a ticket, or describe your query directly.`;
}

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
  const { fetchCustomerComments, postCustomerComment } = useCustomerComments();
  const { fetchCustomerOrganisations } = useCustomerOrganisations();
  const { fetchCustomerOrders, fetchCustomerSubscriptions, fetchCustomerInvoices } = useCustomerSales();
  const currentUser = getCurrentUser();
  const customerId = options?.customerId || localStorage.getItem('active_customer_id') || currentUser?.userId || '';
  const customerName = localStorage.getItem('active_customer_name') || currentUser?.userName || 'Valued Customer';

  // Navigation & View State
  const [activeView, setActiveView] = useState<'COMMON_CHAT' | 'TICKET_CHAT'>(
    options?.initialTicketId ? 'TICKET_CHAT' : 'COMMON_CHAT'
  );
  const [activeTicketId, setActiveTicketId] = useState<string | null>(options?.initialTicketId || null);
  const ticketsRef = useRef<CustomerTicketSummary[]>([]);
  const pendingIdReplacementsRef = useRef<Map<string, string>>(new Map());
  const referencesLoadedRef = useRef<boolean>(false);

  // Tickets List & Filters & Pagination
  const [tickets, setTickets] = useState<CustomerTicketSummary[]>([]);
  const [loadingTickets, setLoadingTickets] = useState<boolean>(true);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CustomerTicketStatus>('OPEN');
  const [ticketPage, setTicketPage] = useState<number>(1);
  const [totalTickets, setTotalTickets] = useState<number>(0);
  const [hasMoreTickets, setHasMoreTickets] = useState<boolean>(false);
  const [loadingMoreTickets, setLoadingMoreTickets] = useState<boolean>(false);

  // Query Types & Portal Policy
  const [queryTypes, setQueryTypes] = useState<QueryTypeItem[]>([]);
  const [loadingQueryTypes, setLoadingQueryTypes] = useState<boolean>(false);
  const [portalPolicy, setPortalPolicy] = useState<CustomerPortalTicketingPolicy>(() =>
    readCustomerPortalPolicy()
  );

  // Common Chat & Operational Card
  const [commonMessages, setCommonMessages] = useState<any[]>([
    {
      id: 'welcome-support-msg',
      sender_type: 'agent',
      sender_name: 'Support Assistant',
      body: buildSupportWelcomeBody(customerName, portalPolicy.ticket_category_mode),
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
  const [organisations, setOrganisations] = useState<CustomerReferenceOrganisation[]>([]);
  const [orders, setOrders] = useState<CustomerReferenceOrder[]>([]);
  const [subscriptions, setSubscriptions] = useState<CustomerReferenceSubscription[]>([]);
  const [invoices, setInvoices] = useState<CustomerReferenceInvoice[]>([]);
  const [loadingReferences, setLoadingReferences] = useState<boolean>(false);
  const [loadingOrderLines, setLoadingOrderLines] = useState<boolean>(false);

  // Keep Customer Portal ticketing policy reactive across async /tenant/resolve & portal saves
  useEffect(() => {
    const syncPolicy = () => {
      const next = readCustomerPortalPolicy();
      setPortalPolicy(next);
      setCommonMessages((prev) =>
        prev.map((m) =>
          m.id === 'welcome-support-msg'
            ? { ...m, body: buildSupportWelcomeBody(customerName, next.ticket_category_mode) }
            : m
        )
      );
    };

    syncPolicy();
    window.addEventListener('tenant_portal_config_updated', syncPolicy);
    window.addEventListener('app_login_event', syncPolicy);
    window.addEventListener('storage', syncPolicy);
    return () => {
      window.removeEventListener('tenant_portal_config_updated', syncPolicy);
      window.removeEventListener('app_login_event', syncPolicy);
      window.removeEventListener('storage', syncPolicy);
    };
  }, [customerName]);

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

    const resolvedPriorityRaw = resolveTicketPriority(t, 'normal').toUpperCase();
    const priority: CustomerTicketPriority =
      resolvedPriorityRaw === 'URGENT' || resolvedPriorityRaw === 'HIGH'
        ? 'URGENT'
        : 'NORMAL';

    return {
      id: String(t.id),
      ticket_number: t.ticket_number || t.number || `TCK-${t.id}`,
      category,
      subject: t.subject || t.title || 'Support Request',
      description: t.description || '',
      status,
      priority,
      visit_required: Boolean(t.visit_required ?? t.metadata?.visit_required),
      reference_type: t.reference_type || 'none',
      reference_id: t.reference_id || t.subscription_id,
      reference_name:
        t.reference_name ||
        t.subscription_name ||
        t.metadata?.subscription_name ||
        t.metadata?.reference_name,
      affected_items: Array.isArray(t.affected_items) ? t.affected_items : [],
      photos: Array.isArray(t.photos) ? t.photos : (Array.isArray(t.attachments) ? t.attachments : []),
      callback_contact:
        t.callback_contact ||
        t.caller_phone ||
        t.metadata?.callback_contact ||
        t.metadata?.caller_phone ||
        t.contact_phone ||
        t.phone ||
        '',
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

  // ─── 1. Fetch Tickets with Pagination ─────────────────────────────────────────
  const fetchTickets = useCallback(
    async (pageToFetch = 1, append = false, silent = false): Promise<CustomerTicketSummary[]> => {
      if (!append && !silent && ticketsRef.current.length === 0) {
        setLoadingTickets(true);
      }
      setTicketsError(null);
      try {
        const result = await fetchCustomerTickets({
          page: pageToFetch,
          limit: 25,
          query: searchQuery.trim() || undefined,
          status: statusFilter !== 'ALL' ? statusFilter.toLowerCase() : undefined,
        });

        const mapped: CustomerTicketSummary[] = result.items.map(mapRawTicketToSummary);

        if (append) {
          setTickets((prev) => [...prev, ...mapped]);
        } else {
          setTickets((prev) => {
            if (
              prev.length === mapped.length &&
              prev.every((p, i) => {
                const m = mapped[i];
                return (
                  p.id === m.id &&
                  p.status === m.status &&
                  p.subject === m.subject &&
                  p.updated_at === m.updated_at &&
                  p.reference_name === m.reference_name &&
                  p.last_message?.body === m.last_message?.body
                );
              })
            ) {
              return prev;
            }
            return mapped;
          });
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
    [fetchCustomerTickets, searchQuery, statusFilter, mapRawTicketToSummary]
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
        id: String(it.id || it.variant_id || it.product_id || `order-item-${orderId}-${idx}`),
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

  // ─── 2. Fetch Active Ticket Chat Messages ─────────────────────────────────────
  const fetchTicketMessages = useCallback(async (ticketId: string, silent = false): Promise<TicketChatMessage[]> => {
    if (!ticketId) return [];
    if (!silent) {
      setLoadingTicketMessages(true);
    }
    try {
      let commentsList: any[] = [];
      try {
        commentsList = await fetchCustomerComments(ticketId, 'ticket');
      } catch (err) {
        console.warn('[CustomerSupportAgent] Comments API fallback:', err);
      }

      const curTicket = ticketsRef.current.find((t) => t.id === ticketId || (t as any).tempId === ticketId);
      const user = getCurrentUser();
      const currentUserId = user?.userId || localStorage.getItem('user_id') || localStorage.getItem('erp_user_id') || customerId;
      const currentUserName = customerName || user?.userName || localStorage.getItem('active_customer_name') || 'Customer';

      const myIds = new Set(
        [
          currentUserId,
          customerId,
          localStorage.getItem('user_id'),
          localStorage.getItem('erp_user_id'),
          localStorage.getItem('active_customer_id'),
          localStorage.getItem('organisation_id'),
          (curTicket as any)?.customer_id,
          (curTicket as any)?.owner_id,
          (curTicket as any)?.created_by_id,
          (curTicket as any)?.created_by?.id,
        ]
          .filter(Boolean)
          .map(String)
      );

      const myNames = new Set(
        [
          currentUserName,
          user?.userName,
          localStorage.getItem('active_customer_name'),
          localStorage.getItem('user_name'),
          (curTicket as any)?.customer_name,
          (curTicket as any)?.caller_name,
        ]
          .filter(Boolean)
          .map((s) => String(s).trim().toLowerCase())
      );

      const mapped: TicketChatMessage[] = (Array.isArray(commentsList) ? commentsList : []).map((c: any, idx: number) => {
        const cCreatorId = String(c.created_by?.id || c.created_by_id || c.user_id || c.sender_id || '');
        const cCreatorName = String(c.created_by?.name || c.sender_name || '').trim();
        const cCreatorNameLower = cCreatorName.toLowerCase();

        const isExplicitCustomer =
          c.sender_type === 'user' ||
          c.sender_type === 'customer' ||
          c.is_customer === true ||
          c.user_type === 'customer';

        const isExplicitStaff =
          c.sender_type === 'staff' ||
          c.user_type === 'staff' ||
          c.is_staff === true ||
          cCreatorNameLower.includes('coordinator') ||
          cCreatorNameLower.includes('support assistant');

        const isCustomer =
          isExplicitCustomer ||
          (!isExplicitStaff &&
            ((cCreatorId && myIds.has(cCreatorId)) ||
              (cCreatorNameLower && myNames.has(cCreatorNameLower))));

        const resolvedSenderName =
          cCreatorName ||
          (isCustomer ? currentUserName : 'Support Coordinator');

        const rawMedia = Array.isArray(c.images)
          ? c.images
          : Array.isArray(c.attachments)
          ? c.attachments
          : [];
        const normalizedImages = rawMedia
          .map((item: any) => {
            const rawUrl =
              typeof item === 'string'
                ? item
                : item?.url || item?.file_url || item?.src || item?.path || '';
            return rawUrl ? resolveMediaUrl(String(rawUrl)) : '';
          })
          .filter(Boolean);

        return {
          id: String(c.id || `tkt-msg-${ticketId}-${c.created_at || idx}`),
          ticket_id: ticketId,
          sender_type: isCustomer ? 'customer' : 'staff',
          sender_id: cCreatorId || (isCustomer ? currentUserId : 'usr-staff'),
          sender_name: resolvedSenderName,
          body: c.body || c.content || c.message || '',
          images: normalizedImages,
          created_at: c.created_at || new Date().toISOString(),
          is_activity: c.is_activity || false,
        };
      });

      setTicketMessages((prev) => {
        if (
          prev.length === mapped.length &&
          prev.every((p, i) => {
            const m = mapped[i];
            const pImgs = (p.images || []).join('|');
            const mImgs = (m.images || []).join('|');
            return (
              p.id === m.id &&
              p.body === m.body &&
              p.sender_type === m.sender_type &&
              p.sender_name === m.sender_name &&
              pImgs === mImgs
            );
          })
        ) {
          return prev;
        }
        return mapped;
      });
      return mapped;
    } catch (err) {
      console.error('[CustomerSupportAgent] Failed to load ticket messages:', err);
      setTicketMessages([]);
      return [];
    } finally {
      setLoadingTicketMessages(false);
    }
  }, [customerId, customerName, fetchCustomerComments]);

  // ─── 3. Fetch Customer References (Organisations, Orders, Subscriptions, Invoices)
  const fetchCustomerReferences = useCallback(async () => {
    setLoadingReferences(true);
    try {
      const userType = String((currentUser as any)?.userType || (currentUser as any)?.type || '').toLowerCase();
      const shouldFetchOrgs = userType !== 'supplier' && userType !== 'vendor';
      const [rawOrgs, rawOrders, rawSubs, rawInvoices] = await Promise.all([
        shouldFetchOrgs ? fetchCustomerOrganisations(true).catch(() => []) : Promise.resolve([]),
        fetchCustomerOrders().catch(() => []),
        fetchCustomerSubscriptions().catch(() => []),
        fetchCustomerInvoices().catch(() => []),
      ]);
      const mappedOrgs: CustomerReferenceOrganisation[] = (Array.isArray(rawOrgs) ? rawOrgs : [])
        .map((org: any) => ({
          id: String(org.id || org.ID || ''),
          name: String(org.name || org.trade_name || org.code || org.id || ''),
          code: org.code || undefined,
        }))
        .filter((org) => Boolean(org.id));
      setOrganisations(mappedOrgs);

      const mappedOrders: CustomerReferenceOrder[] = (Array.isArray(rawOrders) ? rawOrders : []).map((o: any) => ({
        id: String(o.id),
        number: o.order_number || o.document_number || o.number || `ORD-${o.id}`,
        date: o.order_date || o.created_at || '',
        total_amount: Number(o.total_amount || o.net_total || 0),
        status: o.status || 'Confirmed',
        items: (o.items || o.order_lines || o.lines || []).map((it: any, idx: number) => ({
          id: String(it.id || it.variant_id || it.product_id || `ref-item-${o.id}-${idx}`),
          product_id: String(it.product_id || it.variant_id || ''),
          product_name: it.product_name || it.item_name || 'Product',
          sku: it.sku || '',
          quantity: Number(it.quantity || 1),
          unit_price: Number(it.unit_price || it.rate || 0),
        })),
      }));
      setOrders(mappedOrders);

      const mappedSubs: CustomerReferenceSubscription[] = (Array.isArray(rawSubs) ? rawSubs : []).map((s: any) => {
        let metaObj: Record<string, any> = {};
        if (s.metadata) {
          try {
            metaObj = typeof s.metadata === 'string' ? JSON.parse(s.metadata) : s.metadata;
          } catch {
            metaObj = {};
          }
        }
        const cleanName = normalizeSubscriptionLabel(
          s.product_name || s.subscription_name || s.name || s.plan_name || 'Software Subscription'
        );
        const rawEdition = normalizeSubscriptionLabel(
          s.edition_name || s.edition || s.plan_name || s.variant_name || ''
        );
        const nameSegmentKeys = new Set(
          dedupeSubscriptionSegments(cleanName).map((seg) => seg.toLowerCase())
        );
        const distinctEditionSegments = dedupeSubscriptionSegments(rawEdition).filter(
          (seg) => !nameSegmentKeys.has(seg.toLowerCase())
        );
        const rawNotes = s.remarks || s.notes || metaObj?.remarks || metaObj?.notes;
        return {
          id: String(s.id),
          name: cleanName || 'Software Subscription',
          plan_name: distinctEditionSegments.join(' - '),
          status: s.status || 'Active',
          valid_until: s.valid_until || s.end_date || s.expiry_date,
          license_key: s.license_key || s.license_number,
          remarks: rawNotes ? String(rawNotes).trim() : undefined,
          owner_id: s.owner_id ? String(s.owner_id) : (s.customer_id ? String(s.customer_id) : undefined),
          organisation_name: s.organisation_name || s.customer_name || undefined,
          organisation_code: s.organisation_code || undefined,
          resources: Array.isArray(s.resources) ? s.resources : [],
        };
      });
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
  }, [fetchCustomerOrganisations, fetchCustomerOrders, fetchCustomerSubscriptions, fetchCustomerInvoices]);

  // Initial Load (references & query types once; tickets on filter/search change)
  useEffect(() => {
    fetchTickets(1, false);
  }, [fetchTickets]);

  useEffect(() => {
    if (referencesLoadedRef.current) return;
    referencesLoadedRef.current = true;
    fetchCustomerReferences();
    fetchQueryTypes();
  }, [fetchCustomerReferences, fetchQueryTypes]);

  // Load messages when activeTicketId changes
  useEffect(() => {
    if (activeTicketId && activeView === 'TICKET_CHAT') {
      fetchTicketMessages(activeTicketId);
    }
  }, [activeTicketId, activeView, fetchTicketMessages]);

  // Real-time notification listener & active chat heartbeat
  useEffect(() => {
    if (!activeTicketId || activeView !== 'TICKET_CHAT') return;

    const handleNotification = (e: any) => {
      const detail = e?.detail;
      const meta = typeof detail?.metadata === 'string'
        ? (() => { try { return JSON.parse(detail.metadata); } catch { return {}; } })()
        : (detail?.metadata || {});

      const targetTicketId =
        detail?.ticket_id ||
        detail?.entity_id ||
        meta?.ticket_id ||
        meta?.entity_id ||
        detail?.thread_id ||
        meta?.thread_id;

      const cleanTarget = String(targetTicketId || '').replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
      const cleanActive = String(activeTicketId || '').replace(/^(tkt|ord|po|room|ticket|thr)-/, '');

      if (!targetTicketId || cleanTarget === cleanActive || targetTicketId === activeTicketId) {
        fetchTicketMessages(activeTicketId, true);
      }
    };

    const unsubConsumer = registerNotificationConsumer('*', (event: any) => {
      handleNotification({ detail: event });
    });
    window.addEventListener('chat_refresh_trigger', handleNotification);
    window.addEventListener('comment_created', handleNotification);

    // Heartbeat: poll every 3 seconds while on active ticket chat for instantaneous message updates
    const timer = setInterval(() => {
      fetchTicketMessages(activeTicketId, true);
    }, 3000);

    return () => {
      unsubConsumer();
      window.removeEventListener('chat_refresh_trigger', handleNotification);
      window.removeEventListener('comment_created', handleNotification);
      clearInterval(timer);
    };
  }, [activeTicketId, activeView, fetchTicketMessages]);

  // ─── 4. Navigation & Selectors ────────────────────────────────────────────────
  const selectCommonChat = useCallback(() => {
    setActiveView('COMMON_CHAT');
    setActiveTicketId(null);
  }, []);

  const selectTicket = useCallback((ticketId: string) => {
    const resolvedId = pendingIdReplacementsRef.current.get(ticketId) || ticketId;
    setActiveTicketId(resolvedId);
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
        const isSubOnly = portalPolicy.ticket_category_mode === 'subscription_only';
        if (lower.includes('list') || lower.includes('my tickets') || lower.includes('open') || lower.includes('status')) {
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
        } else if (!isSubOnly && (metadata?.category === 'ORDER_ISSUE' || lower.includes('order') || lower.includes('delivery') || lower.includes('package'))) {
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
        } else if (isSubOnly || metadata?.category === 'SUBSCRIPTION' || lower.includes('subscription') || lower.includes('license') || lower.includes('plan')) {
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
            description: isSubOnly && !(metadata?.category) ? text : undefined,
          });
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
    [customerName, sendingCommonMsg, orders.length, tickets.length, openOpCard, portalPolicy.ticket_category_mode]
  );

  // ─── 6. Create Ticket (Operational Card) ──────────────────────────────────────
  const createTicket = useCallback(
    async (input: CreateCustomerTicketInput): Promise<CustomerTicketSummary | null> => {
      setIsSubmittingTicket(true);
      const tempId = `temp-${Date.now()}`;
      const tempNumber = `TCK-${Math.floor(1000 + Math.random() * 9000)}`;

      // 1. Optimistic Ticket Object
      const optimisticTicket: CustomerTicketSummary = {
        id: tempId,
        ticket_number: tempNumber,
        category: input.category,
        subject: input.subject,
        description: input.description,
        status: 'OPEN',
        priority: input.urgency,
        visit_required: Boolean(input.visit_required),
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
      (optimisticTicket as any).tempId = tempId;

      // Instantly prepend to ticket list for smooth UX
      setTickets((prev) => [optimisticTicket, ...prev]);

      const optimisticMsgId = `confirmed-${Date.now()}`;
      // Add confirmed card message into Common Chat stream
      setCommonMessages((prev) => [
        ...prev,
        {
          id: optimisticMsgId,
          sender_type: 'agent',
          sender_name: 'Support Assistant',
          body: `Your ticket has been logged successfully! Our team will respond shortly.`,
          created_at: new Date().toISOString(),
          ticket_card: optimisticTicket,
        },
      ]);

      closeOpCard();

      const rollbackOptimisticTicket = () => {
        setTickets((prev) => prev.filter((t) => t.id !== tempId && (t as any).tempId !== tempId));
        setCommonMessages((prev) => prev.filter((m) => m.id !== optimisticMsgId));
        setActiveTicketId((curr) => (curr === tempId ? null : curr));
      };

      try {
        const isOrderOrEnquiry =
          input.reference_type === 'order' ||
          input.category === 'ORDER_ISSUE' ||
          input.category === 'PRODUCT_ENQUIRY';

        const isSubRef = input.reference_type === 'subscription';
        const resolvedPriority = input.urgency === 'URGENT' ? 'urgent' : 'medium';
        const matchedOrgName =
          input.organisation_name ||
          organisations.find((o) => o.id === input.owner_id)?.name ||
          subscriptions.find((s) => s.id === input.reference_id)?.organisation_name;

        const payload = {
          title: input.subject,
          subject: input.subject,
          description: input.description,
          category: input.category,
          ...(isOrderOrEnquiry ? {} : { ticket_type: 'support_ticket' }),
          priority: resolvedPriority,
          owner_id: input.owner_id,
          visit_required: Boolean(input.visit_required),
          reference_type: input.reference_type,
          reference_id: input.reference_id,
          reference_name: input.reference_name,
          subscription_id: isSubRef ? input.reference_id : undefined,
          subscription_name: isSubRef ? input.reference_name : undefined,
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
            visit_required: Boolean(input.visit_required),
            client_msg_id: input.client_msg_id || tempId,
            category: input.category,
            priority: resolvedPriority,
            urgency: input.urgency,
            organisation_id: input.owner_id,
            organisation_name: matchedOrgName,
            reference_type: input.reference_type,
            reference_id: input.reference_id,
            reference_name: input.reference_name,
            subscription_id: isSubRef ? input.reference_id : undefined,
            subscription_name: isSubRef ? input.reference_name : undefined,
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
        if (!confirmed || !confirmed.id) {
          rollbackOptimisticTicket();
          return null;
        }
        const confirmedId = String(confirmed.id);
        const confirmedNumber = confirmed.ticket_number || confirmed.number || tempNumber;

        pendingIdReplacementsRef.current.set(tempId, confirmedId);

        // Reconcile optimistic ticket in-place
        setTickets((prev) =>
          prev.map((t) =>
            t.id === tempId || (t as any).tempId === tempId
              ? {
                ...t,
                id: confirmedId,
                ticket_number: confirmedNumber,
                tempId: tempId,
              }
              : t
          )
        );

        // Also reconcile ticket_card inside commonMessages stream
        setCommonMessages((prev) =>
          prev.map((m) =>
            m.ticket_card && (m.ticket_card.id === tempId || (m.ticket_card as any).tempId === tempId)
              ? {
                ...m,
                ticket_card: {
                  ...m.ticket_card,
                  id: confirmedId,
                  ticket_number: confirmedNumber,
                  tempId: tempId,
                },
              }
              : m
          )
        );

        // If user already clicked to open ticket while request was in-flight, update active ID
        setActiveTicketId((curr) => (curr === tempId ? confirmedId : curr));

        showToast(`Ticket #${confirmedNumber} created successfully!`, 'success');
        return {
          ...optimisticTicket,
          id: confirmedId,
          ticket_number: confirmedNumber,
        };
      } catch (err: any) {
        console.error('[CustomerSupportAgent] Create ticket error:', err);
        rollbackOptimisticTicket();
        showToast(err?.response?.data?.message || 'Failed to create ticket', 'error');
        return null;
      } finally {
        setIsSubmittingTicket(false);
      }
    },
    [customerName, closeOpCard, createCustomerTicket, showToast, organisations, subscriptions]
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
      if (statusFilter !== 'ALL') {
        const tStat = (t.status || '').toUpperCase();
        const fStat = statusFilter.toUpperCase();
        if (fStat === 'RESOLVED') {
          if (tStat !== 'RESOLVED' && tStat !== 'CLOSED') return false;
        } else if (tStat !== fStat) {
          return false;
        }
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
    if (!activeTicketId) return null;
    return (
      tickets.find((t) => t.id === activeTicketId) ||
      tickets.find((t) => (t as any).tempId === activeTicketId) ||
      null
    );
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
    refreshTickets: fetchTickets,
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

    // Policy & References
    portalPolicy,
    organisations,
    orders,
    subscriptions,
    invoices,
    loadingReferences,
    loadingOrderLines,
    fetchOrderLines,
    fetchCustomerReferences,
  };
}
