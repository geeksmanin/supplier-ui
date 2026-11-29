import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  useToast,
  useMediaQuery,
  useRefreshOnVisible,
  useIsTabActive,
  useSalesOrderLookup,
  useTenantUsers,
} from '@geeksman/core-ui';
import { useSalesReferenceLookup } from '@geeksman/sales';
import {
  saveCachedConversations,
  getCachedConversations,
  deleteCachedConversation,
} from '@geeksman/comments';
import { TicketsProps } from './Tickets.desktop';
import { Ticket, TicketSortOption, FilterTab } from './components/types';
import { fetchFilterTabs } from '../../api/filterTabs';
import { ticketingClient } from '../../api/ticketingClient';
import { fetchOrganisations as fetchContactsOrganisations } from '../../api/contactsAndBrands';
import { sortTickets } from './ticketHelpers';
import { useLegacyTicketFilters } from './useLegacyTicketFilters';
import { useLegacyTicketChatSync, TICKETS_DB } from './useLegacyTicketChatSync';

const decodeJwtPayload = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    console.error(e);
    return null;
  }
};

export function useLegacyTicketsWorkspace() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const isTabActive = useIsTabActive();
  const { showToast } = useToast();
  const { fetchCustomerSalesReferences } = useSalesReferenceLookup();
  const { fetchSalesOrder } = useSalesOrderLookup();
  const { fetchUsers: fetchTenantUsersList } = useTenantUsers();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filterTabs, setFilterTabs] = useState<FilterTab[]>([]);
  const [sortBy, setSortByState] = useState<TicketSortOption>(() => {
    const saved = localStorage.getItem('tickets_sort_by');
    if (saved === 'CREATED_DESC' || saved === 'CREATED_ASC' || saved === 'RECENT_ACTIVITY' || saved === 'EXTERNAL_REF_DESC' || saved === 'EXTERNAL_REF_ASC') {
      return saved as TicketSortOption;
    }
    return 'RECENT_ACTIVITY';
  });
  const setSortBy = (option: TicketSortOption) => {
    setSortByState(option);
    localStorage.setItem('tickets_sort_by', option);
  };
  const [currentUserId] = useState<string>(() => {
    const p = decodeJwtPayload();
    return p?.user_id || p?.userId || '';
  });
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const handleSetSelectedTicket = (ticket: Ticket | null) => {
    setSelectedTicket(ticket);
    if (!ticket) navigate('/tickets');
    else navigate(`/tickets/${ticket.id}`);
  };
  const [isCustomerUser] = useState<boolean>(() => (decodeJwtPayload()?.roles || []).includes('CUSTOMER'));
  const [canReassign] = useState<boolean>(() => {
    const roles = decodeJwtPayload()?.roles;
    if (!roles) return false;
    return !roles.includes('CUSTOMER') && !roles.includes('customer');
  });

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState<string>('');
  const [showCreateDrawer, setShowCreateDrawer] = useState(false);
  const [createCustomerId, setCreateCustomerId] = useState('');
  const [createTitle, setCreateTitle] = useState('');
  const [createDescription, setCreateDescription] = useState('');
  const [createReferenceType, setCreateReferenceType] = useState('general');
  const [createReferenceId, setCreateReferenceId] = useState('');
  const [createImages, setCreateImages] = useState<string[]>([]);
  const [createTicketType, setCreateTicketType] = useState('');
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRangeFilter, setDateRangeFilter] = useState('ALL');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [filterCustomerId, setFilterCustomerId] = useState('');
  const [selectedCustomerFilter, setSelectedCustomerFilter] = useState<string>('');
  const [references, setReferences] = useState<any[]>([]);
  const [loadingReferences, setLoadingReferences] = useState(false);
  const [orderLines, setOrderLines] = useState<any[]>([]);
  const [loadingLines, setLoadingLines] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [createSubscriptionId, setCreateSubscriptionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [ticketTypeFilter, setTicketTypeFilter] = useState('');
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

  const activeTicketIdRef = useRef<string | null>(null);
  const latestRequestedTicketIdRef = useRef<string | null>(null);
  const fetchTicketsRef = useRef<(options?: { silent?: boolean }) => Promise<void>>(async () => {});

  const chatSync = useLegacyTicketChatSync({
    selectedTicket,
    setSelectedTicket,
    setTickets,
    currentUserId,
    latestRequestedTicketIdRef,
    fetchTicketsRef,
  });

  useEffect(() => {
    if (!isDesktop && location.pathname.startsWith('/tickets')) {
      const o1 = document.body.style.overflow;
      const o2 = document.documentElement.style.overflow;
      const o3 = document.body.style.position;
      const o4 = document.body.style.width;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      return () => {
        document.body.style.overflow = o1;
        document.documentElement.style.overflow = o2;
        document.body.style.position = o3;
        document.body.style.width = o4;
      };
    }
  }, [isDesktop, location.pathname]);

  useEffect(() => {
    if (showCreateDrawer && isCustomerUser && currentUserId) setCreateCustomerId(currentUserId);
  }, [showCreateDrawer, isCustomerUser, currentUserId]);

  useEffect(() => {
    if (!createCustomerId) { setReferences([]); setSubscriptions([]); return; }
    setLoadingReferences(true);
    fetchCustomerSalesReferences(createCustomerId)
      .then((result) => { setReferences(result.references); setSubscriptions(result.subscriptions); })
      .catch((err) => console.error('Failed to fetch references:', err))
      .finally(() => setLoadingReferences(false));
    setCreateReferenceType('general');
    setCreateReferenceId('');
    setOrderLines([]);
    setSelectedProducts([]);
  }, [createCustomerId, fetchCustomerSalesReferences]);

  useEffect(() => {
    if (createReferenceType === 'order' && createReferenceId) {
      setLoadingLines(true);
      fetchSalesOrder(createReferenceId)
        .then((orderData) => setOrderLines(orderData?.lines || []))
        .catch((err) => console.error('Failed to fetch order lines:', err))
        .finally(() => setLoadingLines(false));
      setSelectedProducts([]);
    } else {
      setOrderLines([]);
      setSelectedProducts([]);
    }
  }, [createReferenceType, createReferenceId, fetchSalesOrder]);

  const handleProductToggle = (productId: string) => {
    setSelectedProducts((prev) => (prev.includes(productId) ? prev.filter((p) => p !== productId) : [...prev, productId]));
  };

  const fetchTickets = async (options?: { silent?: boolean }) => {
    const isSilent = options?.silent ?? false;
    try {
      if (!isSilent && tickets.length === 0) setLoading(true);
      const params: any = {};
      if (showArchived || statusFilter === 'archived') params.show_archived = true;
      if (filterCustomerId) params.owner_id = filterCustomerId;
      for (const [key, val] of Object.entries(columnFilters)) {
        if (val) params[key === 'assigned_staff_id' ? 'assigned_to' : key] = val;
      }

      const res = await ticketingClient.get('/tickets', { params });
      let data: Ticket[] = res.data?.data || res.data || [];

      const staleSupportChats = data.filter((t) => t.ticket_type === 'support_chat' && (!t.title || t.title === 'Support Chat'));
      if (staleSupportChats.length > 0) {
        const patchedMap: Record<string, Ticket> = {};
        await Promise.allSettled(
          staleSupportChats.map(async (t) => {
            try {
              const patchRes = await ticketingClient.post('/tickets/support-chat', { owner_id: t.owner_id });
              const patched: Ticket = patchRes.data?.data;
              if (patched?.id) patchedMap[patched.id] = patched;
            } catch {}
          })
        );
        if (Object.keys(patchedMap).length > 0) data = data.map((t) => patchedMap[t.id] ?? t);
      }

      await saveCachedConversations(data as any, TICKETS_DB, false);
      setTickets((prev) => {
        if (prev.length === 0) return data;
        const prevMap = new Map(prev.map((item) => [item.id, item]));
        return data.map((freshItem) => {
          const oldTicket = prevMap.get(freshItem.id);
          if (!oldTicket) return freshItem;
          if (
            oldTicket.status === freshItem.status &&
            oldTicket.payment_status === freshItem.payment_status &&
            oldTicket.title === freshItem.title &&
            oldTicket.created_at === freshItem.created_at &&
            (oldTicket as any).updated_at === (freshItem as any).updated_at &&
            oldTicket.assigned_staff_id === freshItem.assigned_staff_id &&
            oldTicket.assigned_team_id === freshItem.assigned_team_id
          ) return oldTicket;
          return { ...oldTicket, ...freshItem };
        });
      });
    } catch {
      if (!isSilent) showToast('Failed to fetch tickets', 'error');
    } finally {
      setLoading(false);
    }
  };
  fetchTicketsRef.current = fetchTickets;

  const fetchTicketDetails = async (ticketId: string) => {
    latestRequestedTicketIdRef.current = ticketId;
    try {
      const res = await ticketingClient.get('/tickets/detail', { params: { id: ticketId } });
      if (latestRequestedTicketIdRef.current !== ticketId) return;
      const ticketData = res.data?.data || res.data;
      setSelectedTicket(ticketData);
      chatSync.setReplyingTo(null);
      chatSync.fetchComments(ticketId);
    } catch (err: any) {
      if (latestRequestedTicketIdRef.current !== ticketId) return;
      const statusCode = err.response?.status;
      if (statusCode === 404 || statusCode === 403) {
        if (statusCode === 404 && typeof window !== 'undefined') {
          try {
            if (window.location.search) {
              const sp = new URLSearchParams(window.location.search);
              if (sp.has('ticketId') || sp.has('id')) {
                sp.delete('ticketId'); sp.delete('id');
                window.history.replaceState(null, '', `${window.location.pathname}${sp.toString() ? `?${sp.toString()}` : ''}${window.location.hash}`);
              }
            }
            if (window.location.hash.includes('?')) {
              const [hashBase, hashQuery] = window.location.hash.split('?');
              const hp = new URLSearchParams(hashQuery);
              if (hp.has('ticketId') || hp.has('id')) {
                hp.delete('ticketId'); hp.delete('id');
                window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hashBase}${hp.toString() ? `?${hp.toString()}` : ''}`);
              }
            }
          } catch (e) { console.warn('Failed to clean up stale ticket query params:', e); }
          showToast('This ticket has been deleted or is no longer available.', 'warning');
          deleteCachedConversation(ticketId, TICKETS_DB, true);
        } else {
          showToast('You do not have permission to view this ticket.', 'warning');
        }
        setSelectedTicket(null);
        setTickets((prev) => prev.filter((t) => t.id !== ticketId));
        chatSync.setComments([]);
        chatSync.setActivities([]);
      } else {
        showToast('Failed to load ticket details', 'error');
      }
    }
  };

  const fetchTeams = async () => {
    try {
      const res = await ticketingClient.get('/teams');
      setTeams(res.data?.data || res.data || []);
    } catch (err) { console.error('Failed to fetch teams', err); }
  };

  const fetchStaff = async () => {
    try {
      const users = await fetchTenantUsersList();
      const seen = new Set<string>();
      const list: any[] = [];
      users.forEach((u: any) => {
        if (!u || !u.id) return;
        const key = u.employee_id || u.id;
        if (seen.has(key)) return;
        seen.add(key);
        const name = u.display_name || u.name || [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || u.email || '';
        list.push({ id: u.id, employee_id: u.employee_id || u.id, name, display_name: name, email: u.email || '', team_id: u.team_id, team_name: u.team_name });
      });
      setStaffList(list);
    } catch (err) { console.error('Failed to fetch staff', err); }
  };

  const fetchOrganisations = async () => {
    try { setOrganisations(await fetchContactsOrganisations('')); } catch (err) { console.error('Failed to fetch organisations', err); }
  };

  const fetchFilterTabsList = async () => {
    try {
      const data = await fetchFilterTabs();
      if (Array.isArray(data)) setFilterTabs(data);
    } catch (err) { console.error('Failed to fetch filter tabs', err); }
  };

  useEffect(() => { fetchTickets(); }, [filterCustomerId, columnFilters, showArchived]);
  useEffect(() => { fetchTeams(); fetchStaff(); fetchOrganisations(); fetchFilterTabsList(); }, []);
  useRefreshOnVisible(() => { fetchTickets({ silent: true }); fetchTeams(); fetchStaff(); fetchOrganisations(); fetchFilterTabsList(); });

  useEffect(() => {
    (async () => {
      try {
        const cached = await getCachedConversations(TICKETS_DB);
        if (cached?.length) { setTickets(sortTickets(cached as any, sortBy)); setLoading(false); }
      } catch (e) { console.warn('Failed to load tickets from IndexedDB cache:', e); }
      fetchTicketsRef.current({ silent: true });
    })();
  }, []);

  useEffect(() => {
    if (isTabActive === false) return;
    const hashPath = (window.location.hash || '').split('?')[0];
    const isTicketRoute = hashPath.startsWith('#/tickets') || hashPath.startsWith('#/support') || location.pathname.startsWith('/tickets') || location.pathname.startsWith('/support');
    const isUUID = (s?: string | null) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s || '');
    if (id && isUUID(id)) {
      fetchTicketDetails(id);
    } else if (isTicketRoute) {
      const qp = new URLSearchParams(window.location.hash.split('?')[1] || window.location.search || '');
      const tId = qp.get('ticketId') || qp.get('id');
      const refId = qp.get('reference_id');
      const refType = qp.get('reference_type');
      if (tId && isUUID(tId)) {
        fetchTicketDetails(tId);
      } else if (refId) {
        ticketingClient.get('/tickets', { params: { reference_id: refId, ...(refType ? { reference_type: refType } : {}) } })
          .then((res) => { const list = res.data?.data || res.data || []; if (Array.isArray(list) && list[0]?.id) fetchTicketDetails(list[0].id); })
          .catch((err) => console.error('Failed to load ticket by reference:', err));
      }
    }
  }, [id, window.location.hash, location.search, isTabActive]);

  useEffect(() => {
    activeTicketIdRef.current = selectedTicket?.id || null;
    (window as any).activeTicketId = selectedTicket?.id || null;
    (window as any).activeReferenceId = selectedTicket?.reference_id || null;
    (window as any).activeConversationId = (selectedTicket as any)?.conversation_id || null;
    return () => {
      activeTicketIdRef.current = null;
      (window as any).activeTicketId = null;
      (window as any).activeReferenceId = null;
      (window as any).activeConversationId = null;
    };
  }, [selectedTicket]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createCustomerId) { showToast('Please select a customer', 'error'); return; }
    if (!createTitle.trim()) { showToast('Please enter a title', 'error'); return; }
    if (!createDescription.trim()) { showToast('Please enter a description', 'error'); return; }
    try {
      const selectedSub = createReferenceType === 'subscription' ? references.find((r) => r.id === createReferenceId && r.type === 'subscription') : null;
      const selectedProductsSnapshots = orderLines
        .filter((line) => selectedProducts.includes(line.product_id))
        .map((line) => ({ product_id: line.product_id, product_name: line.product_name_snapshot, sku: line.sku }));

      await ticketingClient.post('/tickets', {
        owner_id: createCustomerId,
        title: createTitle,
        description: createDescription,
        ticket_type: createTicketType || undefined,
        reference_type: createReferenceType && createReferenceType !== 'subscription' ? createReferenceType : undefined,
        reference_id: createReferenceType && createReferenceType !== 'subscription' ? createReferenceId : undefined,
        subscription_id: createReferenceType === 'subscription' ? createReferenceId : undefined,
        subscription_name: selectedSub ? selectedSub.name : undefined,
        images: createImages.map((imgId) => ({ url: imgId })),
        metadata: selectedProductsSnapshots.length > 0 ? { products: selectedProductsSnapshots } : undefined,
      });
      showToast('Ticket created successfully', 'success');
      setShowCreateDrawer(false); setCreateCustomerId(''); setCreateTitle(''); setCreateDescription('');
      setCreateTicketType(''); setCreateReferenceType('general'); setCreateReferenceId(''); setCreateSubscriptionId('');
      setCreateImages([]); setOrderLines([]); setSelectedProducts([]);
      fetchTickets();
    } catch { showToast('Failed to create ticket', 'error'); }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedTicket) return;
    const targetId = selectedTicket.id;
    setTickets((prev) => prev.map((t) => (t.id === targetId ? { ...t, status: newStatus } : t)));
    setSelectedTicket((prev) => (prev && prev.id === targetId ? { ...prev, status: newStatus } : prev));
    try {
      await ticketingClient.put(`/tickets/${targetId}`, {
        status: newStatus, subscription_id: selectedTicket.subscription_id || '', subscription_name: selectedTicket.subscription_name || '',
        title: selectedTicket.title, description: selectedTicket.description,
        assigned_team_id: selectedTicket.assigned_team_id || null, assigned_staff_id: selectedTicket.assigned_staff_id || null,
      });
      showToast(`Ticket status updated to ${newStatus}`, 'success');
      fetchTicketDetails(targetId); fetchTickets({ silent: true });
    } catch { showToast('Failed to update ticket status', 'error'); fetchTickets(); }
  };

  const handleAssign = async (teamId: string | null, staffId: string | null, reason?: string) => {
    if (!selectedTicket) return;
    const targetId = selectedTicket.id;
    try {
      await ticketingClient.put(`/tickets/${targetId}`, {
        status: selectedTicket.status, subscription_id: selectedTicket.subscription_id || '', subscription_name: selectedTicket.subscription_name || '',
        title: selectedTicket.title, description: selectedTicket.description,
        assigned_team_id: teamId || null, assigned_staff_id: staffId || null, reason: reason || '',
      });
      showToast('Assignment updated successfully', 'success');
      await fetchTicketDetails(targetId); await fetchTickets({ silent: true });
    } catch { showToast('Failed to update ticket assignment', 'error'); }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    try {
      await ticketingClient.delete(`/tickets/${ticketId}`);
      showToast('Ticket deleted successfully', 'success');
      if (selectedTicket?.id === ticketId) handleSetSelectedTicket(null);
      fetchTickets();
    } catch (err: any) { showToast(err.response?.data?.error?.message || 'Failed to delete ticket', 'error'); }
  };

  const handleDeleteAllTickets = async () => {
    try {
      await ticketingClient.delete('/tickets');
      showToast('All tickets and support chats deleted', 'success');
      handleSetSelectedTicket(null); setTickets([]); fetchTickets();
    } catch (err: any) { showToast(err.response?.data?.error?.message || 'Failed to delete tickets', 'error'); }
  };

  const { ticketUnreadMap, tabUnreadCounts, tabTotalCounts, scopedTickets, filteredTickets } = useLegacyTicketFilters({
    tickets, notifications: chatSync.notifications, filterTabs, currentUserId, showArchived,
    ticketTypeFilter, selectedCustomerFilter, searchQuery, dateRangeFilter, customStartDate, customEndDate, statusFilter, sortBy,
  });

  const viewProps: TicketsProps = {
    tickets: scopedTickets, filteredTickets, sortBy, setSortBy, currentUserId, selectedTicket, setSelectedTicket: handleSetSelectedTicket,
    comments: chatSync.comments, activities: chatSync.activities, newComment: chatSync.newComment, setNewComment: chatSync.setNewComment,
    uploadedImages: chatSync.uploadedImages, setUploadedImages: chatSync.setUploadedImages, commentUploading: chatSync.commentUploading,
    replyingTo: chatSync.replyingTo, setReplyingTo: chatSync.setReplyingTo, commentFileInputRef: chatSync.commentFileInputRef,
    previewUrl, setPreviewUrl, previewTitle, setPreviewTitle, showCreateDrawer, setShowCreateDrawer,
    createCustomerId, setCreateCustomerId, createTitle, setCreateTitle, createDescription, setCreateDescription,
    createReferenceType, setCreateReferenceType, createReferenceId, setCreateReferenceId, createSubscriptionId, setCreateSubscriptionId,
    subscriptions, createImages, setCreateImages, organisations, setOrganisations, teams, staffList, searchQuery, setSearchQuery,
    dateRangeFilter, setDateRangeFilter, customStartDate, setCustomStartDate, customEndDate, setCustomEndDate,
    references, loadingReferences, orderLines, loadingLines, selectedProducts, handleProductToggle,
    handleCreateTicket, handleCommentFilesUpload: chatSync.handleCommentFilesUpload, fetchTickets, fetchTicketDetails,
    fetchComments: chatSync.fetchComments, handleUpdateStatus, handleAssign, handleAddComment: chatSync.handleAddComment,
    retryComment: chatSync.retryComment, statusFilter, setStatusFilter, showArchived, setShowArchived,
    ticketTypeFilter, setTicketTypeFilter, filterCustomerId, setFilterCustomerId, filterTabs, notifications: chatSync.notifications,
    ticketUnreadMap, tabUnreadCounts, tabTotalCounts, isCustomerUser, canReassign, selectedCustomerFilter, setSelectedCustomerFilter,
    columnFilters, setColumnFilters, loading, createTicketType, setCreateTicketType, handleDeleteTicket,
    handleClearTicketHistory: chatSync.handleClearTicketHistory, handleDeleteAllTickets, handleClearAllTicketComments: chatSync.handleClearAllTicketComments,
  };

  return { isDesktop, viewProps };
}
