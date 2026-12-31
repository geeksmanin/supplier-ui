import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useMediaQuery, useToast, useAppConfig, registerNotificationConsumer, getDefaultBackendUrl } from '@geeksman/core-ui';
import { useNotification } from '@geeksman/notification';
import { useCustomerTickets, resolveSubscriptionDisplayName } from '@geeksman/ticketing';
import { useCustomerSales } from '@geeksman/sales';
import { useCustomerComments } from '@geeksman/comments';
import { useCustomerPortalSettings } from '@geeksman/tenant';
import { ticketStatusStyles, ticketPriorityStyles } from '../theme/tokens';

export interface Ticket {
  id: string;
  ticket_number: string;
  subject: string;
  description: string;
  created_at: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  subscription_id?: string;
  subscription_name?: string;
  created_by?: { id: string; name: string };
  metadata?: { products?: Array<{ product_id: string; product_name: string; sku: string }> };
  images?: Array<{ url: string }>;
}

export interface ReferenceItem {
  id: string;
  number: string;
  type: 'order' | 'invoice' | 'enquiry' | 'subscription';
  name?: string;
}

export interface TicketsProps {
  tickets: Ticket[];
  references: ReferenceItem[];
  loading: boolean;
  error: string | null;
  subject: string;
  setSubject: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  setPriority: (val: 'LOW' | 'MEDIUM' | 'HIGH') => void;
  selectedReferenceType: 'order' | 'invoice' | 'enquiry' | 'general' | 'subscription' | '';
  setSelectedReferenceType: (val: 'order' | 'invoice' | 'enquiry' | 'general' | 'subscription' | '') => void;
  selectedReferenceID: string;
  setSelectedReferenceID: (val: string) => void;
  orderLines: any[];
  loadingLines: boolean;
  selectedProducts: string[];
  setSelectedProducts: (val: string[]) => void;
  uploadedImages: string[];
  setUploadedImages: (val: string[]) => void;
  uploadedCommentImages: string[];
  setUploadedCommentImages: (val: string[]) => void;
  submitting: boolean;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  selectedTicket: Ticket | null;
  setSelectedTicket: (ticket: Ticket | null) => void;
  comments: any[];
  loadingComments: boolean;
  commentText: string;
  setCommentText: (val: string) => void;
  submitComment: (e: React.FormEvent) => Promise<void>;
  replyingTo: any;
  setReplyingTo: (val: any) => void;
  getStatusStyle: (status: Ticket['status']) => any;
  getPriorityStyle: (priority: Ticket['priority']) => any;
  formatDate: (dateStr: string) => string;
  refreshComments: (ticketId: string) => Promise<void>;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  dateRangeFilter: string;
  setDateRangeFilter: (val: string) => void;
  customStartDate: string;
  setCustomStartDate: (val: string) => void;
  customEndDate: string;
  setCustomEndDate: (val: string) => void;
  showCreatePanel: boolean;
  setShowCreatePanel: (val: boolean) => void;
  refreshTickets: () => void;
}

const flattenComments = (commentsTree: any[]): any[] => {
  const result: any[] = [];
  const recurse = (list: any[]) => {
    if (!Array.isArray(list)) return;
    for (const c of list) {
      if (!c || c.is_discarded || c.metadata?.is_discarded) continue;
      result.push(c);
      if (c.replies?.length > 0) recurse(c.replies);
    }
  };
  recurse(commentsTree);
  return result.sort((a, b) => (a?.created_at ? new Date(a.created_at).getTime() : 0) - (b?.created_at ? new Date(b.created_at).getTime() : 0));
};

export function useSupplierTicketsPage() {
  const { apiBaseUrl, tenantCode } = useAppConfig();
  const { defaultTicketReferenceType } = useCustomerPortalSettings();
  const isDesktop = useMediaQuery('(min-width: 1025px)');
  const location = useLocation();
  const { showToast } = useToast();
  const { notifications, markAsRead } = useNotification();
  const { fetchCustomerTickets, createCustomerTicket } = useCustomerTickets();
  const { fetchCustomerOrders, fetchCustomerOrderDetail, fetchCustomerInvoices, fetchCustomerEnquiries, fetchCustomerSubscriptions } = useCustomerSales();
  const { fetchCustomerComments, postCustomerComment } = useCustomerComments();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [currentUserId] = useState<string>(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try { const p = JSON.parse(atob(token.split('.')[1])); return p.user_id || p.userId || ''; } catch (e) { console.error(e); }
    }
    return '';
  });
  const [references, setReferences] = useState<ReferenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');
  const [selectedReferenceType, setSelectedReferenceType] = useState<'order' | 'invoice' | 'enquiry' | 'general' | 'subscription' | ''>(defaultTicketReferenceType || 'subscription');
  const [selectedReferenceID, setSelectedReferenceID] = useState('');
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [selectedSubscriptionID, setSelectedSubscriptionID] = useState('');
  const [orderLines, setOrderLines] = useState<any[]>([]);
  const [loadingLines, setLoadingLines] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploadedCommentImages, setUploadedCommentImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateRangeFilter, setDateRangeFilter] = useState<'ALL' | 'THIS_WEEK' | 'THIS_MONTH' | 'THIS_YEAR' | 'CUSTOM'>('ALL');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showCreatePanel, setShowCreatePanel] = useState(false);
  const hasParsedParams = useRef(false);

  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<any | null>(null);
  const activeTicketIdRef = useRef<string | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState<string>('');
  const [showDetailsDrawer, setShowDetailsDrawer] = useState<boolean>(false);
  const [showModal, setShowModal] = useState(false);
  const [showInfoDrawer, setShowInfoDrawer] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [cachedTicket, setCachedTicket] = useState<any>(null);
  const [visualHeight, setVisualHeight] = useState<number | null>(null);

  const handleSetSelectedTicket = (ticket: Ticket | null) => {
    setSelectedTicket(ticket);
    const hash = window.location.hash;
    const [path, query] = hash.split('?');
    const params = new URLSearchParams(query || '');
    if (ticket) {
      if (params.get('ticketId') !== ticket.id) {
        params.set('ticketId', ticket.id);
        window.location.hash = `${path}?${params.toString()}`;
      }
    } else if (params.has('ticketId')) {
      params.delete('ticketId');
      const newQuery = params.toString();
      window.location.hash = newQuery ? `${path}?${newQuery}` : path;
    }
  };

  useEffect(() => {
    if (tickets.length === 0) return;
    const searchStr = window.location.hash.includes('?') ? window.location.hash.substring(window.location.hash.indexOf('?')) : '';
    const params = new URLSearchParams(searchStr);
    const ticketId = params.get('ticketId') || params.get('id');
    if (ticketId) {
      const matched = tickets.find((t: any) => String(t.id) === String(ticketId));
      if (matched && (!selectedTicket || selectedTicket.id !== matched.id || selectedTicket.status !== matched.status || selectedTicket.priority !== matched.priority)) {
        setSelectedTicket(matched);
      }
    } else setSelectedTicket(null);
  }, [location, tickets, selectedTicket]);

  const fetchTicketComments = async (ticketId: string, silent = false) => {
    if (!silent) setLoadingComments(true);
    try {
      const list = await fetchCustomerComments(ticketId, 'ticket');
      if (activeTicketIdRef.current !== ticketId) return;
      setComments(flattenComments(list || []));
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoadingComments(false);
    }
  };

  useEffect(() => {
    if (selectedTicket) {
      const unread = notifications.filter(n => !n.is_read && n.link?.includes(selectedTicket.id));
      if (unread.length > 0) {
        unread.forEach(n => markAsRead(n.id));
        fetchTicketComments(selectedTicket.id, true);
      }
    }
  }, [selectedTicket, notifications]);

  useEffect(() => {
    if (!showCreatePanel) {
      setSubject(''); setDescription(''); setSelectedReferenceType('general');
      setSelectedReferenceID(''); setSelectedProducts([]); setUploadedImages([]);
    }
  }, [showCreatePanel]);

  useEffect(() => {
    activeTicketIdRef.current = selectedTicket?.id || null;
    (window as any).activeTicketId = selectedTicket?.id || null;
    return () => { activeTicketIdRef.current = null; (window as any).activeTicketId = null; };
  }, [selectedTicket]);

  const fetchTicketsOnly = async () => {
    try {
      const data = await fetchCustomerTickets();
      const ticketList = Array.isArray(data) ? data : data?.items || [];
      setTickets(ticketList.map((t: any) => ({ ...t, subject: t.title || t.subject })));
    } catch (err) { console.error('Failed to refresh tickets list:', err); }
  };

  useEffect(() => {
    return registerNotificationConsumer('*', (notif: any) => {
      const isComment = notif?.entity_name === 'ticket' || notif?.event_type === 'comment.created' || notif?.event_type === 'ticket.comment' || (notif?.link && notif.link.toLowerCase().includes('/tickets'));
      if (isComment) {
        fetchTicketsOnly();
        const isSelfComment = notif?.actor_id === currentUserId || notif?.created_by_id === currentUserId || notif?.created_by?.id === currentUserId || notif?.actor?.id === currentUserId;
        if (selectedTicket && !isSelfComment) fetchTicketComments(selectedTicket.id, true);
      }
    });
  }, [selectedTicket, currentUserId]);

  const fetchInitData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ticketsData, ordersData, invoicesData, enquiriesData, subsData] = await Promise.all([
        fetchCustomerTickets(), fetchCustomerOrders(), fetchCustomerInvoices(), fetchCustomerEnquiries(), fetchCustomerSubscriptions(),
      ]);
      const ticketList = Array.isArray(ticketsData) ? ticketsData : ticketsData?.items || [];
      const fetchedTickets = ticketList.map((t: any) => ({ ...t, subject: t.title || t.subject }));
      const fetchedOrders = (ordersData || []).map((o: any) => ({ id: String(o.id), number: `${o.order_number}${o.notes ? ` - ${o.notes}` : ''}`, type: 'order' as const }));
      const fetchedInvoices = (invoicesData || []).map((i: any) => ({ id: String(i.id), number: `${i.invoice_number}${i.notes ? ` - ${i.notes}` : ''}`, type: 'invoice' as const }));
      const fetchedEnquiries = (enquiriesData || []).map((e: any) => ({ id: String(e.id), number: `${e.enquiry_number}${e.remarks ? ` - ${e.remarks}` : ''}`, type: 'enquiry' as const }));
      const fetchedSubs = (subsData || []).map((s: any) => {
        const displayName = resolveSubscriptionDisplayName(
          s.subscription_name || s.product_name || s.name || 'Subscription',
          s.plan_name || s.edition_name || s.edition || ''
        );
        const licenseSuffix = s.license_number ? ` (${s.license_number})` : '';
        return { id: String(s.id), number: `${displayName}${licenseSuffix}`, name: displayName, type: 'subscription' as const };
      });

      setTickets(fetchedTickets);
      setSubscriptions(subsData || []);
      const combined = [...fetchedOrders, ...fetchedInvoices, ...fetchedEnquiries, ...fetchedSubs];
      setReferences(combined);

      if (!hasParsedParams.current) {
        hasParsedParams.current = true;
        const searchStr = window.location.hash.includes('?') ? window.location.hash.substring(window.location.hash.indexOf('?')) : '';
        const params = new URLSearchParams(searchStr);
        const ticketId = params.get('ticketId') || params.get('id');
        if (ticketId) {
          const matchedTicket = fetchedTickets.find((t: any) => String(t.id) === String(ticketId));
          if (matchedTicket) setSelectedTicket(matchedTicket);
        }
        const refType = params.get('ref_type');
        const refId = params.get('ref_id');
        if (refId) {
          const match = combined.find(r => r.id === refId && (refType ? r.type === refType : true));
          if (match) { setSelectedReferenceType(match.type); setSelectedReferenceID(refId); setShowCreatePanel(true); }
        }
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch support details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInitData(); }, []);

  useEffect(() => {
    if (!selectedReferenceID) { setOrderLines([]); setSelectedProducts([]); return; }
    const ref = references.find(r => r.id === selectedReferenceID);
    if (!ref || ref.type !== 'order') { setOrderLines([]); setSelectedProducts([]); return; }
    setLoadingLines(true);
    fetchCustomerOrderDetail(selectedReferenceID)
      .then(res => setOrderLines(res?.lines || []))
      .catch(err => console.error(err))
      .finally(() => setLoadingLines(false));
    setSelectedProducts([]);
  }, [selectedReferenceID]);

  useEffect(() => {
    if (selectedTicket) { fetchTicketComments(selectedTicket.id); setCommentText(''); }
    else setComments([]);
  }, [selectedTicket]);

  useEffect(() => {
    (window as any).activeTicketId = selectedTicket?.id || null;
    window.dispatchEvent(new CustomEvent('customer-hide-bottom-nav', { detail: Boolean(selectedTicket) }));
    return () => {
      (window as any).activeTicketId = null;
      window.dispatchEvent(new CustomEvent('customer-hide-bottom-nav', { detail: false }));
    };
  }, [selectedTicket]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    if (selectedReferenceType && selectedReferenceType !== 'general' && selectedReferenceType !== 'subscription' && !selectedReferenceID) return;
    setSubmitting(true);
    const selectedProductsSnapshots = orderLines
      .filter(line => selectedProducts.includes(line.id))
      .map(line => ({ product_id: line.product_id, product_name: line.product_name_snapshot, sku: line.sku }));
    const selectedSub = selectedReferenceType === 'subscription' ? references.find(r => r.id === selectedReferenceID && r.type === 'subscription') : null;
    try {
      await createCustomerTicket({
        title: subject,
        description,
        status: 'open',
        subscription_id: selectedReferenceType === 'subscription' ? selectedReferenceID : undefined,
        subscription_name: selectedSub ? selectedSub.name : 'General',
        reference_type: selectedReferenceType && selectedReferenceType !== 'subscription' && selectedReferenceType !== 'general' ? selectedReferenceType : undefined,
        reference_id: selectedReferenceType && selectedReferenceType !== 'subscription' && selectedReferenceType !== 'general' ? selectedReferenceID : undefined,
        images: uploadedImages.map(id => ({ url: id })),
        metadata: { products: selectedProductsSnapshots },
      });
      setSubject(''); setDescription(''); setPriority('LOW'); setSelectedReferenceType(defaultTicketReferenceType || 'subscription');
      setSelectedReferenceID(''); setSelectedSubscriptionID(''); setSelectedProducts([]); setUploadedImages([]);
      await fetchTicketsOnly();
      showToast('Ticket submitted successfully!', 'success');
    } catch (err: any) {
      console.error('Failed to submit ticket:', err);
      showToast(err?.response?.data?.error?.message || err?.response?.data?.message || 'Failed to submit ticket. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const submitComment = async (e?: React.FormEvent) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (!selectedTicket || (!commentText.trim() && uploadedCommentImages.length === 0)) return;
    const imagePayload = uploadedCommentImages.map(id => ({ url: id }));
    const fileName = imagePayload[0] ? decodeURIComponent(imagePayload[0].url).split('/').pop()?.split('?')[0] : '';
    const finalContent = commentText.trim() || (uploadedCommentImages.length > 0 ? `Sent attachment: ${fileName}` : 'Sent an attachment');
    const tempId = `temp-${Date.now()}`;
    const optimisticComment = { id: tempId, entity_name: 'ticket', entity_id: selectedTicket.id, content: finalContent, images: imagePayload, parent_comment_id: replyingTo?.id, created_at: new Date().toISOString(), created_by: { id: currentUserId, name: 'You' }, status: 'sending' };
    setComments(prev => [...prev, optimisticComment]); setCommentText(''); setUploadedCommentImages([]); setReplyingTo(null);
    try {
      await postCustomerComment({ entity_name: 'ticket', entity_id: selectedTicket.id, content: finalContent, images: imagePayload, parent_comment_id: optimisticComment.parent_comment_id });
      await fetchTicketComments(selectedTicket.id, true);
    } catch (err: any) {
      console.error('Failed to post comment:', err);
      setComments(prev => prev.map(c => c.id === tempId ? { ...c, status: 'failed' } : c));
      showToast(err?.response?.data?.error?.message || err?.response?.data?.message || 'Failed to submit comment. Please try again.', 'error');
    }
  };

  const retryComment = async (tempId: string) => {
    const comment = comments.find(c => c.id === tempId);
    if (!comment || !selectedTicket) return;
    setComments(prev => prev.map(c => c.id === tempId ? { ...c, status: 'sending' } : c));
    try {
      await postCustomerComment({ entity_name: 'ticket', entity_id: selectedTicket.id, content: comment.content, images: comment.images, parent_comment_id: comment.parent_comment_id });
      await fetchTicketComments(selectedTicket.id, true);
    } catch (err) {
      console.error('Failed to retry post comment:', err);
      setComments(prev => prev.map(c => c.id === tempId ? { ...c, status: 'failed' } : c));
      showToast('Retry failed. Please check connection.', 'error');
    }
  };

  const getStatusStyle = (status: Ticket['status']) => ticketStatusStyles[String(status).toUpperCase()] || ticketStatusStyles.CLOSED;
  const getPriorityStyle = (p: Ticket['priority']) => ticketPriorityStyles[String(p).toUpperCase()] || ticketPriorityStyles.DEFAULT;
  const formatDate = (dateStr: string) => !dateStr ? '' : new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const filteredTickets = tickets.filter(t => {
    if (statusFilter && statusFilter !== 'ALL' && t.status.toUpperCase() !== statusFilter.toUpperCase()) return false;
    const query = searchQuery.toLowerCase().trim();
    if (query) {
      const subName = (t.subscription_name || '').toLowerCase();
      const matched = (t.ticket_number || '').toLowerCase().includes(query) || (t.id || '').toLowerCase().includes(query) || (t.subject || '').toLowerCase().includes(query) || (t.description || '').toLowerCase().includes(query) || subName.includes(query) || `ref: ${subName}`.includes(query) || `ref ${subName}`.includes(query);
      if (!matched) return false;
    }
    if (dateRangeFilter === 'ALL' || !t.created_at) return true;
    const ticketDate = new Date(t.created_at);
    const now = new Date();
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    if (dateRangeFilter === 'THIS_WEEK') return ticketDate >= startOfWeek;
    if (dateRangeFilter === 'THIS_MONTH') return ticketDate >= startOfMonth;
    if (dateRangeFilter === 'THIS_YEAR') return ticketDate >= startOfYear;
    if (dateRangeFilter === 'CUSTOM') {
      return (!customStartDate || ticketDate >= new Date(customStartDate + 'T00:00:00')) && (!customEndDate || ticketDate <= new Date(customEndDate + 'T23:59:59'));
    }
    return true;
  });

  useEffect(() => {
    setShowDetailsDrawer(false);
  }, [selectedTicket]);

  useEffect(() => {
    if (!showModal) {
      setSubject('');
      setDescription('');
      setSelectedReferenceType('');
      setSelectedReferenceID('');
      setSelectedProducts([]);
      setUploadedImages([]);
    }
  }, [showModal]);

  useEffect(() => {
    if (selectedTicket) {
      setCachedTicket(selectedTicket);
    } else {
      const timer = setTimeout(() => setCachedTicket(null), 300);
      return () => clearTimeout(timer);
    }
  }, [selectedTicket]);

  useEffect(() => {
    if (selectedTicket) {
      setDrafts((prev) => {
        if (!commentText.trim()) {
          const next = { ...prev };
          delete next[selectedTicket.id];
          return next;
        }
        return { ...prev, [selectedTicket.id]: commentText };
      });
    }
  }, [commentText, selectedTicket]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    let lastHeight = vv.height;
    setVisualHeight(vv.height);
    const onResize = () => {
      if (Math.abs(vv.height - lastHeight) > 10) {
        lastHeight = vv.height;
        setVisualHeight(vv.height);
      }
    };
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, []);

  const isImageUrl = useCallback((url: string) => {
    if (!url) return false;
    const cleanUrl = url.toLowerCase().split('?')[0];
    return cleanUrl.endsWith('.png') || cleanUrl.endsWith('.jpg') || cleanUrl.endsWith('.jpeg') || cleanUrl.endsWith('.gif') || cleanUrl.endsWith('.webp') || cleanUrl.endsWith('.svg') || cleanUrl.endsWith('.bmp') || url.startsWith('data:image/');
  }, []);

  const getFileIcon = useCallback((url: string) => {
    if (!url) return 'file';
    const cleanUrl = url.split('?')[0];
    const ext = cleanUrl.split('.').pop()?.toLowerCase() || '';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'].includes(ext)) return 'image';
    if (['xls', 'xlsx', 'csv'].includes(ext)) return 'spreadsheet';
    if (ext === 'pdf') return 'pdf';
    return 'file';
  }, []);

  const getFileName = useCallback((url: string) => {
    if (!url) return '';
    const decoded = decodeURIComponent(url);
    const name = decoded.substring(decoded.lastIndexOf('/') + 1);
    return name.split('?')[0];
  }, []);

  const getAbsoluteMediaUrl = useCallback((url: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    const config = window.runtimeConfig as any;
    const backendBase = config?.apiBaseUrl || getDefaultBackendUrl();
    let backendHost = '';
    if (backendBase.startsWith('http://') || backendBase.startsWith('https://')) {
      backendHost = backendBase.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
    }
    if (url.startsWith('/')) {
      if (url.startsWith('/api/v1')) return `${backendHost}${url}`;
      return `${backendHost}/api/v1${url}`;
    }
    const tc = config?.tenantCode || 'platform';
    return `${backendHost}/api/v1/media/${tc}/${url}`;
  }, []);

  const customFetchComments = useCallback(async (since?: string) => {
    if (!selectedTicket) return [];
    const data = await fetchCustomerComments(selectedTicket.id, 'ticket', since);
    const result: any[] = [];
    const recurse = (list: any[]) => {
      if (!Array.isArray(list)) return;
      for (const c of list) {
        if (!c || c.is_discarded || c.metadata?.is_discarded) continue;
        result.push(c);
        if (c.replies && c.replies.length > 0) recurse(c.replies);
      }
    };
    recurse(data);
    return result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }, [selectedTicket, fetchCustomerComments]);

  const customOnSendMessage = useCallback(async (content: string, parentId?: string | null, images?: any[]): Promise<any> => {
    if (!selectedTicket) throw new Error('No selected ticket');
    const res = await postCustomerComment({
      entity_name: 'ticket',
      entity_id: selectedTicket.id,
      content,
      parent_comment_id: parentId || null,
      images: images || [],
    });
    return res as any;
  }, [selectedTicket, postCustomerComment]);

  const handleSelectTicket = useCallback((ticket: any) => {
    handleSetSelectedTicket(ticket);
  }, []);

  const handleBack = useCallback(() => {
    window.history.back();
  }, []);

  const onRefreshChat = useCallback(() => {
    if (cachedTicket) {
      void fetchTicketComments(cachedTicket.id);
    }
  }, [cachedTicket]);

  return {
    isDesktop,
    viewProps: {
      tickets, filteredTickets, currentUserId, references, loading, error, subject, setSubject, description, setDescription,
      priority, setPriority, selectedReferenceType, setSelectedReferenceType, selectedReferenceID, setSelectedReferenceID,
      subscriptions, selectedSubscriptionID, setSelectedSubscriptionID, orderLines, loadingLines, selectedProducts, setSelectedProducts,
      uploadedImages, setUploadedImages, uploadedCommentImages, setUploadedCommentImages, submitting, handleSubmit,
      selectedTicket, setSelectedTicket: handleSetSelectedTicket, comments, loadingComments, commentText, setCommentText,
      submitComment, retryComment, replyingTo, setReplyingTo, getStatusStyle, getPriorityStyle, formatDate,
      searchQuery, setSearchQuery, statusFilter, setStatusFilter, dateRangeFilter, setDateRangeFilter, customStartDate, setCustomStartDate,
      customEndDate, setCustomEndDate, showCreatePanel, setShowCreatePanel, refreshTickets: fetchInitData, fetchTicketComments,
      notifications, apiBaseUrl, tenantCode, userToken: localStorage.getItem('token') || '', organisationId: localStorage.getItem('organisation_id') || '',
      previewUrl, setPreviewUrl, previewTitle, setPreviewTitle, showDetailsDrawer, setShowDetailsDrawer,
      showModal, setShowModal, showInfoDrawer, setShowInfoDrawer, drafts, cachedTicket, visualHeight,
      isImageUrl, getFileIcon, getFileName, getAbsoluteMediaUrl, customFetchComments, customOnSendMessage,
      handleSelectTicket, handleBack, onRefreshChat,
    } as any,
  };
}
