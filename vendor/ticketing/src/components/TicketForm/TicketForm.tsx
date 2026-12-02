import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate, useParams, useLocation, useSearchParams } from 'react-router-dom';
import {
  useFormKeyboardShortcuts,
  useToast,
  apiClient,
  useFormDraft,
  useMediaQuery,
} from '@geeksman/core-ui';
import type { SelectOption } from '@geeksman/core-ui';
import { TicketFormDesktop } from './TicketForm.desktop';
import { TicketFormMobile } from './TicketForm.mobile';
import type { TicketFormSubProps } from './TicketForm.types';
import { fetchTenantUsers } from '../../api/tenantUsers';
import { ticketingClient } from '../../api/ticketingClient';
import { fetchQueryTypes } from '../../api/queryTypes';
import { fetchSupportLevels } from '../../api/supportLevels';
import {
  fetchOrganisations,
  fetchOrganisationContacts,
  fetchSalesOrders,
  fetchSubscriptionsList,
  fetchQuotations,
  createQuickContact,
  defaultBrandResolver,
  type OrganisationOption,
  type ContactOption,
  type BrandResolverFunction,
} from '../../api/contactsAndBrands';
import type {
  CreateTicketPayload,
  Ticket,
  TicketStatus,
  TicketUser,
  UpdateTicketPayload,
  TicketingTeam,
  QueryType,
  BrandOption,
  SupportLevel,
} from '../../types/ticket';
import type { TenantUser } from '../../types/user';

interface TicketFormProps {
  mode: 'create' | 'edit';
  onSuccess?: (ticketId: string) => void;
  onCancel?: () => void;
  hideHeader?: boolean;
  ticketId?: string;
  brandResolver?: BrandResolverFunction;
}

const toAssignedTo = (user: TenantUser | undefined): TicketUser | undefined => {
  if (!user?.id) return undefined;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    employee_id: user.employee_id,
  };
};

export const TicketForm: React.FC<TicketFormProps> = ({
  mode,
  onSuccess,
  onCancel,
  hideHeader = false,
  ticketId,
  brandResolver = defaultBrandResolver,
}) => {
  const navigate = useNavigate();
  const { id: routeId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const state = location.state as {
    subscription_id?: string;
    subscription_name?: string;
    owner_id?: string;
    reference_type?: string;
    reference_id?: string;
    ticket_type?: string;
    duplicateTicket?: any;
  } | null;

  const id = ticketId || routeId;
  const isEdit = mode === 'edit';
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Master Data
  const [queryTypes, setQueryTypes] = useState<QueryType[]>([]);
  const [queryTypesLoading, setQueryTypesLoading] = useState(true);
  const [supportLevels, setSupportLevels] = useState<SupportLevel[]>([]);
  const [organisations, setOrganisations] = useState<OrganisationOption[]>([]);
  const [orgContacts, setOrgContacts] = useState<ContactOption[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [availableBrands, setAvailableBrands] = useState<BrandOption[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(true);
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [teams, setTeams] = useState<TicketingTeam[]>([]);

  // 1. Customer & Caller Fields
  const [selectedOrgId, setSelectedOrgId] = useState(state?.owner_id || '');
  const [callerId, setCallerId] = useState('');
  const [callerName, setCallerName] = useState('');
  const [callerPhone, setCallerPhone] = useState('');
  const [callerEmail, setCallerEmail] = useState('');
  const [callerDesignation, setCallerDesignation] = useState('');

  // 2. Reference & Brands Fields
  const [referenceType, setReferenceType] = useState(state?.reference_type || 'general');
  const [referenceId, setReferenceId] = useState(state?.reference_id || '');
  const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>([]);
  const [referenceLoading, setReferenceLoading] = useState(false);
  const [salesOrderOptions, setSalesOrderOptions] = useState<SelectOption[]>([]);
  const [allSubscriptionOptions, setAllSubscriptionOptions] = useState<SelectOption[]>([]);
  const [quotationOptions, setQuotationOptions] = useState<SelectOption[]>([]);

  // 3. Query Classification & Details Fields
  const [selectedQueryTypeId, setSelectedQueryTypeId] = useState('');
  const [selectedSubqueryTypeId, setSelectedSubqueryTypeId] = useState('');
  const [level, setLevel] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TicketStatus>('open');
  const [priority, setPriority] = useState('normal');
  const [ticketType, setTicketType] = useState<string>(
    state?.ticket_type || state?.duplicateTicket?.ticket_type || ''
  );
  const [pastingImage, setPastingImage] = useState(false);

  // 4. Assignment & Attachments Fields
  const [subscriptionId, setSubscriptionId] = useState(state?.subscription_id || '');
  const [subscriptionName, setSubscriptionName] = useState(state?.subscription_name || '');
  const [assigneeId, setAssigneeId] = useState('');
  const [teamId, setTeamId] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  // Quick Add Caller Modal State
  const [showAddCallerModal, setShowAddCallerModal] = useState(false);
  const [newCallerName, setNewCallerName] = useState('');
  const [newCallerPhone, setNewCallerPhone] = useState('');
  const [newCallerEmail, setNewCallerEmail] = useState('');
  const [newCallerDesignation, setNewCallerDesignation] = useState('');
  const [newCallerDepartment, setNewCallerDepartment] = useState('');
  const [addingCaller, setAddingCaller] = useState(false);

  // Omni-Search State
  const [omniSearchQuery, setOmniSearchQuery] = useState('');
  const [omniLoading, setOmniLoading] = useState(false);
  const [showOmniDropdown, setShowOmniDropdown] = useState(false);
  const [omniResults, setOmniResults] = useState<{
    subscriptions: Array<{ id: string; license_number: string; subscription_name?: string; customer_id?: string; customer_name?: string; brand_id?: string }>;
    orders: Array<{ id: string; order_number?: string; code?: string; customer_id?: string; customer_name?: string }>;
    organisations: Array<{ id: string; name: string; phone?: string; email?: string; code?: string }>;
  }>({ subscriptions: [], orders: [], organisations: [] });
  const omniRef = useRef<HTMLDivElement>(null);

  // Duplicate Ticket Hydration
  useEffect(() => {
    if (state?.duplicateTicket) {
      const dup = state.duplicateTicket;
      if (dup.owner_id) {
        setSelectedOrgId(dup.owner_id);
        fetchOrganisationContacts(dup.owner_id)
          .then(setOrgContacts)
          .catch(() => {});
      }
      if (dup.caller_id) setCallerId(dup.caller_id);
      if (dup.caller_name) setCallerName(dup.caller_name);
      if (dup.caller_phone) setCallerPhone(dup.caller_phone);
      if (dup.caller_email) setCallerEmail(dup.caller_email);
      if (dup.caller_designation) setCallerDesignation(dup.caller_designation);
      if (dup.reference_type) setReferenceType(dup.reference_type);
      if (dup.reference_id) setReferenceId(dup.reference_id);
      if (dup.brand_ids && Array.isArray(dup.brand_ids)) setSelectedBrandIds(dup.brand_ids);
      if (dup.query_type_id) setSelectedQueryTypeId(dup.query_type_id);
      if (dup.subquery_type_id) setSelectedSubqueryTypeId(dup.subquery_type_id);
      if (dup.level) setLevel(dup.level);
      if (dup.title) setTitle(dup.title);
      if (dup.description) setDescription(dup.description);
      if (dup.priority) setPriority(dup.priority);
      if (dup.ticket_type) setTicketType(dup.ticket_type);
      if (dup.subscription_id) setSubscriptionId(dup.subscription_id);
      if (dup.subscription_name) setSubscriptionName(dup.subscription_name);
      if (dup.assigned_staff_id) setAssigneeId(dup.assigned_staff_id);
      if (dup.assigned_team_id) setTeamId(dup.assigned_team_id);
      if (dup.images && Array.isArray(dup.images)) {
        setImageUrls(dup.images.map((img: any) => img.url).filter(Boolean));
      }
      showToast('Pre-filled from duplicate ticket', 'info');
    }
  }, [state?.duplicateTicket]);

  // ── IndexedDB Draft Auto-save / Restore ──
  const draftFormData = useMemo(
    () => ({
      selectedOrgId,
      callerId,
      callerName,
      callerPhone,
      callerEmail,
      callerDesignation,
      referenceType,
      referenceId,
      selectedBrandIds,
      selectedQueryTypeId,
      selectedSubqueryTypeId,
      level,
      title,
      description,
      status,
      priority,
      ticketType,
      subscriptionId,
      subscriptionName,
      assigneeId,
      teamId,
      imageUrls,
    }),
    [
      selectedOrgId,
      callerId,
      callerName,
      callerPhone,
      callerEmail,
      callerDesignation,
      referenceType,
      referenceId,
      selectedBrandIds,
      selectedQueryTypeId,
      selectedSubqueryTypeId,
      level,
      title,
      description,
      status,
      priority,
      ticketType,
      subscriptionId,
      subscriptionName,
      assigneeId,
      teamId,
      imageUrls,
    ]
  );

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'ticketing-ticket-create',
    formData: draftFormData,
    isEdit,
    onRestore: (draft: any) => {
      if (!draft) return;
      if (draft.selectedOrgId !== undefined) {
        setSelectedOrgId(draft.selectedOrgId);
        if (draft.selectedOrgId) {
          fetchOrganisationContacts(draft.selectedOrgId)
            .then(setOrgContacts)
            .catch(() => {});
        }
      }
      if (draft.callerId !== undefined) setCallerId(draft.callerId);
      if (draft.callerName !== undefined) setCallerName(draft.callerName);
      if (draft.callerPhone !== undefined) setCallerPhone(draft.callerPhone);
      if (draft.callerEmail !== undefined) setCallerEmail(draft.callerEmail);
      if (draft.callerDesignation !== undefined) setCallerDesignation(draft.callerDesignation);
      if (draft.referenceType !== undefined) setReferenceType(draft.referenceType);
      if (draft.referenceId !== undefined) setReferenceId(draft.referenceId);
      if (draft.selectedBrandIds !== undefined) setSelectedBrandIds(draft.selectedBrandIds);
      if (draft.selectedQueryTypeId !== undefined) setSelectedQueryTypeId(draft.selectedQueryTypeId);
      if (draft.selectedSubqueryTypeId !== undefined) setSelectedSubqueryTypeId(draft.selectedSubqueryTypeId);
      if (draft.level !== undefined) setLevel(draft.level);
      if (draft.title !== undefined) setTitle(draft.title);
      if (draft.description !== undefined) setDescription(draft.description);
      if (draft.status !== undefined) setStatus(draft.status);
      if (draft.priority !== undefined) setPriority(draft.priority);
      if (draft.ticketType !== undefined) setTicketType(draft.ticketType);
      if (draft.subscriptionId !== undefined) setSubscriptionId(draft.subscriptionId);
      if (draft.subscriptionName !== undefined) setSubscriptionName(draft.subscriptionName);
      if (draft.assigneeId !== undefined) setAssigneeId(draft.assigneeId);
      if (draft.teamId !== undefined) setTeamId(draft.teamId);
      if (draft.imageUrls !== undefined) setImageUrls(draft.imageUrls);
      showToast('Draft restored successfully', 'success');
    },
  });

  // Keyboard shortcut protection
  useFormKeyboardShortcuts({
    onSave: () => handleSave(),
    onCancel: () => handleCancel(),
  });

  // Load Query Types & Support Levels
  useEffect(() => {
    const loadMasterData = async () => {
      setQueryTypesLoading(true);
      try {
        const [types, lvls] = await Promise.all([
          fetchQueryTypes(),
          fetchSupportLevels(),
        ]);
        setQueryTypes(types);
        setSupportLevels(lvls);
      } catch (err: any) {
        console.error('Failed to load query types or support levels', err);
      } finally {
        setQueryTypesLoading(false);
      }
    };
    loadMasterData();
  }, []);

  // Load Brands from pluggable provider
  useEffect(() => {
    const loadBrands = async () => {
      setBrandsLoading(true);
      try {
        const brands = await brandResolver.getBrands();
        setAvailableBrands(brands);
      } catch (err: any) {
        console.error('Failed to load brands', err);
      } finally {
        setBrandsLoading(false);
      }
    };
    loadBrands();
  }, [brandResolver]);

  // Load Organisations
  useEffect(() => {
    const loadOrgs = async () => {
      const orgs = await fetchOrganisations();
      setOrganisations(orgs);
    };
    loadOrgs();
  }, []);

  // Load Tenant Users & Teams
  useEffect(() => {
    const loadUsersAndTeams = async () => {
      try {
        const [usrRes, tmRes] = await Promise.all([
          fetchTenantUsers(),
          ticketingClient.get('/teams').catch(() => ({ data: { data: [] } })),
        ]);
        setUsers(usrRes);
        setTeams(tmRes.data?.data || []);
      } catch (err) {
        console.error('Failed to load users or teams', err);
      }
    };
    loadUsersAndTeams();
  }, []);

  // Load Existing Ticket in Edit Mode
  useEffect(() => {
    if (!isEdit || !id) return;
    const fetchExisting = async () => {
      setLoading(true);
      try {
        const res = await ticketingClient.get(`/tickets/${id}`);
        const t: Ticket = res.data?.data;
        if (t) {
          setTitle(t.title || '');
          setDescription(t.description || '');
          setStatus(t.status || 'open');
          setSelectedOrgId(t.owner_id || '');
          if (t.owner_id) {
            fetchOrganisationContacts(t.owner_id)
              .then(setOrgContacts)
              .catch(() => {});
          }
          setCallerId(t.caller_id || '');
          setCallerName(t.caller_name || '');
          setCallerPhone(t.caller_phone || '');
          setCallerEmail(t.caller_email || '');
          setCallerDesignation(t.caller_designation || '');
          setReferenceType(t.reference_type || 'general');
          setReferenceId(t.reference_id || '');
          if (t.brand_ids) setSelectedBrandIds(t.brand_ids);
          setSelectedQueryTypeId(t.query_type_id || '');
          setSelectedSubqueryTypeId(t.subquery_type_id || '');
          setLevel(t.level || '');
          setTicketType(t.ticket_type || '');
          setSubscriptionId(t.subscription_id || '');
          setSubscriptionName(t.subscription_name || '');
          setAssigneeId(t.assigned_staff_id || t.assigned_to?.id || '');
          setTeamId(t.assigned_team_id || '');
          if (t.images) {
            setImageUrls(t.images.map((img) => img.url).filter(Boolean));
          }
        }
      } catch (err: any) {
        setError('Failed to load existing ticket');
      } finally {
        setLoading(false);
      }
    };
    fetchExisting();
  }, [id, isEdit]);

  // Handle Organization Change
  const handleOrganisationChange = async (orgId: string) => {
    setSelectedOrgId(orgId);
    setCallerId('');
    setCallerName('');
    setCallerPhone('');
    setCallerEmail('');
    setCallerDesignation('');
    setReferenceId('');
    setSalesOrderOptions([]);
    setAllSubscriptionOptions([]);
    setQuotationOptions([]);

    if (!orgId) {
      setOrgContacts([]);
      return;
    }

    setContactsLoading(true);
    try {
      const contacts = await fetchOrganisationContacts(orgId);
      setOrgContacts(contacts);
      const poc = contacts.find((c) => c.is_primary) || contacts[0];
      if (poc) {
        setCallerId(poc.id);
        setCallerName(poc.name || '');
        setCallerPhone(poc.phone || '');
        setCallerEmail(poc.email || '');
        setCallerDesignation(poc.designation || '');
      }
    } catch (err) {
      console.error('Failed to load contacts for organisation', err);
    } finally {
      setContactsLoading(false);
    }
  };

  // Handle Caller Select
  const handleCallerSelect = (contactId: string) => {
    setCallerId(contactId);
    const selected = orgContacts.find((c) => c.id === contactId);
    if (selected) {
      setCallerName(selected.name || '');
      setCallerPhone(selected.phone || '');
      setCallerEmail(selected.email || '');
      setCallerDesignation(selected.designation || '');
    } else {
      setCallerName('');
      setCallerPhone('');
      setCallerEmail('');
      setCallerDesignation('');
    }
  };

  // Load Contextual Reference Options
  useEffect(() => {
    if (!selectedOrgId || referenceType === 'general') {
      setSalesOrderOptions([]);
      setAllSubscriptionOptions([]);
      setQuotationOptions([]);
      return;
    }

    const loadReferenceOptions = async () => {
      setReferenceLoading(true);
      try {
        if (referenceType === 'sales_order') {
          const orders = await fetchSalesOrders(selectedOrgId);
          setSalesOrderOptions(orders.map((o) => ({ value: o.value, label: o.label })));
        } else if (referenceType === 'subscription') {
          const subs = await fetchSubscriptionsList(selectedOrgId);
          setAllSubscriptionOptions(subs.map((s) => ({ value: s.value, label: s.label })));
        } else if (referenceType === 'quotation') {
          const quotes = await fetchQuotations(selectedOrgId);
          setQuotationOptions(quotes.map((q) => ({ value: q.value, label: q.label })));
        }
      } catch (err) {
        console.error('Failed to load reference options', err);
      } finally {
        setReferenceLoading(false);
      }
    };
    loadReferenceOptions();
  }, [selectedOrgId, referenceType]);

  // Handle Query Type Change
  const handleQueryTypeChange = (typeId: string) => {
    setSelectedQueryTypeId(typeId);
    setSelectedSubqueryTypeId('');
  };

  // Fast Omni-Search
  useEffect(() => {
    if (!omniSearchQuery || omniSearchQuery.trim().length < 2) {
      setOmniResults({ subscriptions: [], orders: [], organisations: [] });
      setOmniLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setOmniLoading(true);
      try {
        const query = omniSearchQuery.trim();
        const [subsRes, ordsRes, orgsRes] = await Promise.all([
          apiClient.get(`/sales/subscriptions`, { params: { search: query, limit: 5 } }).catch(() => ({ data: { data: [] } })),
          apiClient.get(`/sales/orders`, { params: { search: query, limit: 5 } }).catch(() => ({ data: { data: [] } })),
          apiClient.get(`/contacts/organisations`, { params: { search: query, limit: 5 } }).catch(() => ({ data: { data: [] } })),
        ]);

        setOmniResults({
          subscriptions: subsRes.data?.data || [],
          orders: ordsRes.data?.data || [],
          organisations: orgsRes.data?.data || [],
        });
      } catch (err) {
        console.error('Omni-search error', err);
      } finally {
        setOmniLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [omniSearchQuery]);

  // Omni Selection Handlers
  const handleSelectOmniSubscription = (sub: any) => {
    if (sub.customer_id) {
      handleOrganisationChange(sub.customer_id);
    }
    setReferenceType('subscription');
    setReferenceId(sub.id);
    setSubscriptionId(sub.id);
    setSubscriptionName(sub.subscription_name || sub.license_number || '');
    if (sub.brand_id) {
      setSelectedBrandIds([sub.brand_id]);
    }
    setShowOmniDropdown(false);
    showToast(`Pre-filled from License #${sub.license_number}`, 'success');
  };

  const handleSelectOmniOrder = (ord: any) => {
    if (ord.customer_id) {
      handleOrganisationChange(ord.customer_id);
    }
    setReferenceType('sales_order');
    setReferenceId(ord.id);
    setShowOmniDropdown(false);
    showToast(`Pre-filled from Order #${ord.order_number || ord.code}`, 'success');
  };

  const handleSelectOmniOrganisation = (org: any) => {
    handleOrganisationChange(org.id);
    setShowOmniDropdown(false);
    showToast(`Selected Customer: ${org.name}`, 'success');
  };

  // Quick Add Caller Modal Submission
  const handleQuickAddCaller = async () => {
    if (!newCallerName.trim()) {
      showToast('Contact Full Name is required', 'warning');
      return;
    }
    if (!selectedOrgId) {
      showToast('Please select an Organisation first', 'warning');
      return;
    }

    setAddingCaller(true);
    try {
      const created = await createQuickContact(selectedOrgId, {
        name: newCallerName.trim(),
        phone: newCallerPhone.trim() || undefined,
        email: newCallerEmail.trim() || undefined,
        designation: newCallerDesignation.trim() || undefined,
        department: newCallerDepartment.trim() || undefined,
      });

      const updatedContacts = await fetchOrganisationContacts(selectedOrgId);
      setOrgContacts(updatedContacts);
      setCallerId(created.id);
      setCallerName(created.name);
      setCallerPhone(created.phone || '');
      setCallerEmail(created.email || '');
      setCallerDesignation(created.designation || '');

      setShowAddCallerModal(false);
      setNewCallerName('');
      setNewCallerPhone('');
      setNewCallerEmail('');
      setNewCallerDesignation('');
      setNewCallerDepartment('');
      showToast('New caller contact created and selected!', 'success');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to create caller contact', 'error');
    } finally {
      setAddingCaller(false);
    }
  };

  const handleDescriptionPaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData || !clipboardData.items) return;

    const imageFiles: File[] = [];
    for (let i = 0; i < clipboardData.items.length; i++) {
      const item = clipboardData.items[i];
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile();
        if (file) {
          imageFiles.push(file);
        }
      }
    }

    if (imageFiles.length === 0) return;

    setPastingImage(true);
    showToast(`Uploading ${imageFiles.length} pasted image(s)...`, 'info');

    try {
      const nextUrls = [...imageUrls];
      for (const file of imageFiles) {
        const formData = new FormData();
        formData.append('file', file, file.name || `screenshot_${Date.now()}.png`);
        formData.append('bucket', 'tickets');

        const res = await apiClient.post('/media/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const url = res.data?.url || res.data?.uploadId || res.data?.upload_id;
        if (url) {
          nextUrls.push(String(url));
        }
      }
      setImageUrls(nextUrls);
      showToast(`Screenshot attached to attachments successfully!`, 'success');
    } catch (err: any) {
      console.error('Failed to upload pasted image', err);
      showToast(err.response?.data?.message || 'Failed to upload pasted image', 'error');
    } finally {
      setPastingImage(false);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      const qs = searchParams.toString();
      navigate(qs ? `/tickets?${qs}` : '/tickets');
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Ticket Title is required');
      showToast('Please enter a Ticket Title', 'warning');
      return;
    }

    setSaving(true);
    setError('');

    const assignedUser = users.find((u) => u.id === assigneeId);

    try {
      if (mode === 'create') {
        const payload: CreateTicketPayload = {
          title: title.trim(),
          description: description.trim(),
          status,
          owner_id: selectedOrgId || undefined,
          owner_type: selectedOrgId ? 'customer' : undefined,
          caller_id: callerId || undefined,
          caller_name: callerName.trim() || undefined,
          caller_phone: callerPhone.trim() || undefined,
          caller_email: callerEmail.trim() || undefined,
          caller_designation: callerDesignation.trim() || undefined,
          ticket_type: ticketType || (
            referenceType === 'purchase_order' || referenceType === 'purchase' || referenceType === 'rfq' || referenceType === 'po' ? 'purchase_order' :
            referenceType === 'sales_order' || referenceType === 'order' ? 'order_chat' :
            referenceType === 'enquiry' || referenceType === 'quotation' ? 'enquiry' :
            undefined
          ),
          query_type_id: selectedQueryTypeId || undefined,
          subquery_type_id: selectedSubqueryTypeId || undefined,
          level: level || undefined,
          reference_type: referenceType || undefined,
          reference_id: referenceId.trim() || undefined,
          brand_ids: selectedBrandIds,
          subscription_id: referenceType === 'subscription' ? (subscriptionId || referenceId || undefined) : undefined,
          subscription_name: subscriptionName || undefined,
          assigned_to: toAssignedTo(assignedUser),
          assigned_staff_id: assigneeId || undefined,
          assigned_team_id: teamId || undefined,
          images: imageUrls.map((url) => ({ url })),
        };

        const res = await ticketingClient.post('/tickets', payload);
        const createdId = res.data?.data?.id || '';
        await handleClearDraft();
        showToast('Ticket created successfully!', 'success');
        if (onSuccess) {
          onSuccess(createdId);
        } else {
          const qs = searchParams.toString();
          navigate(qs ? `/tickets?highlightedId=${createdId}&${qs}` : `/tickets?highlightedId=${createdId}`);
        }
      } else {
        const payload: UpdateTicketPayload = {
          title: title.trim(),
          description: description.trim(),
          status,
          ticket_type: ticketType || (
            referenceType === 'purchase_order' || referenceType === 'purchase' || referenceType === 'rfq' || referenceType === 'po' ? 'purchase_order' :
            referenceType === 'sales_order' || referenceType === 'order' ? 'order_chat' :
            referenceType === 'enquiry' || referenceType === 'quotation' ? 'enquiry' :
            'general'
          ),
          owner_id: selectedOrgId || undefined,
          owner_type: selectedOrgId ? 'customer' : undefined,
          caller_id: callerId || undefined,
          caller_name: callerName.trim() || undefined,
          caller_phone: callerPhone.trim() || undefined,
          caller_email: callerEmail.trim() || undefined,
          caller_designation: callerDesignation.trim() || undefined,
          query_type_id: selectedQueryTypeId || undefined,
          subquery_type_id: selectedSubqueryTypeId || undefined,
          level: level || undefined,
          reference_type: referenceType || undefined,
          reference_id: referenceId.trim() || undefined,
          brand_ids: selectedBrandIds,
          assigned_to: toAssignedTo(assignedUser),
          assigned_staff_id: assigneeId || undefined,
          assigned_team_id: teamId || undefined,
          images: imageUrls.map((url) => ({ url })),
        };

        await ticketingClient.put(`/tickets/${id}`, payload);
        showToast('Ticket updated successfully!', 'success');
        if (onSuccess) {
          onSuccess(id!);
        } else {
          const qs = searchParams.toString();
          navigate(qs ? `/tickets?highlightedId=${id}&${qs}` : `/tickets?highlightedId=${id}`);
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Failed to save ticket';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredQueryTypes = useMemo(() => {
    if (selectedBrandIds.length === 0) return queryTypes;
    return queryTypes.filter(
      (qt) => qt.brand_ids?.length && qt.brand_ids.some((bid) => selectedBrandIds.includes(bid))
    );
  }, [queryTypes, selectedBrandIds]);

  useEffect(() => {
    if (!selectedQueryTypeId) return;
    const stillVisible = filteredQueryTypes.some((qt) => qt.id === selectedQueryTypeId);
    if (!stillVisible) {
      setSelectedQueryTypeId('');
      setSelectedSubqueryTypeId('');
    }
  }, [filteredQueryTypes]);

  if (loading) {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center', color: '#64748b' }}>
        <div style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>Loading Ticket...</div>
        <div style={{ fontSize: '0.875rem' }}>Fetching details and master records...</div>
      </div>
    );
  }

  const subProps: TicketFormSubProps = {
    mode,
    isEdit,
    hideHeader,
    saving,
    error,
    handleSave,
    handleCancel,
    queryTypes: filteredQueryTypes,
    queryTypesLoading,
    supportLevels,
    organisations,
    setOrganisations,
    orgContacts,
    contactsLoading,
    availableBrands,
    brandsLoading,
    users,
    teams,
    selectedOrgId,
    handleOrganisationChange,
    callerId,
    handleCallerSelect,
    callerName,
    setCallerName,
    callerPhone,
    setCallerPhone,
    callerEmail,
    setCallerEmail,
    callerDesignation,
    setCallerDesignation,
    referenceType,
    setReferenceType,
    referenceId,
    setReferenceId,
    referenceLoading,
    salesOrderOptions,
    allSubscriptionOptions,
    quotationOptions,
    selectedBrandIds,
    setSelectedBrandIds,
    selectedQueryTypeId,
    handleQueryTypeChange,
    selectedSubqueryTypeId,
    setSelectedSubqueryTypeId,
    level,
    setLevel,
    title,
    setTitle,
    description,
    setDescription,
    handleDescriptionPaste,
    pastingImage,
    status,
    setStatus,
    priority,
    setPriority,
    ticketType,
    setTicketType,
    subscriptionId,
    setSubscriptionId,
    subscriptionName,
    setSubscriptionName,
    assigneeId,
    setAssigneeId,
    teamId,
    setTeamId,
    imageUrls,
    setImageUrls,
    showAddCallerModal,
    setShowAddCallerModal,
    newCallerName,
    setNewCallerName,
    newCallerPhone,
    setNewCallerPhone,
    newCallerEmail,
    setNewCallerEmail,
    newCallerDesignation,
    setNewCallerDesignation,
    newCallerDepartment,
    setNewCallerDepartment,
    addingCaller,
    handleQuickAddCaller,
    omniSearchQuery,
    setOmniSearchQuery,
    omniLoading,
    showOmniDropdown,
    setShowOmniDropdown,
    omniResults,
    omniRef,
    handleSelectOmniSubscription,
    handleSelectOmniOrder,
    handleSelectOmniOrg: handleSelectOmniOrganisation,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
  };

  return isDesktop ? <TicketFormDesktop {...subProps} /> : <TicketFormMobile {...subProps} />;
};
