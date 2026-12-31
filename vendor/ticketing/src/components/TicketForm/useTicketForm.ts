import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation, useSearchParams } from 'react-router-dom';
import {
  useFormKeyboardShortcuts,
  useToast,
  useFormDraft,
  useMediaQuery,
  useMediaUpload,
} from '@geeksman/core-ui';
import type { TicketFormSubProps } from './TicketForm.types';
import { ticketingClient } from '../../api/ticketingClient';
import {
  fetchOrganisationContacts,
  createQuickContact,
  defaultBrandResolver,
  type ContactOption,
  type BrandResolverFunction,
} from '../../api/contactsAndBrands';
import type { Ticket, TicketStatus } from '../../types/ticket';
import { useTicketFormMasterData } from './useTicketFormMasterData';
import {
  buildCreateTicketPayload,
  buildUpdateTicketPayload,
  extractPastedImageFiles,
  uploadPastedTicketImages,
} from './ticketFormHelpers';
import { useTicketFormOmniSearch } from './useTicketFormOmniSearch';

export interface TicketFormProps {
  mode: 'create' | 'edit';
  onSuccess?: (ticketId: string) => void;
  onCancel?: () => void;
  hideHeader?: boolean;
  ticketId?: string;
  brandResolver?: BrandResolverFunction;
}

export function useTicketForm({
  mode,
  onSuccess,
  onCancel,
  hideHeader = false,
  ticketId,
  brandResolver = defaultBrandResolver,
}: TicketFormProps) {
  const navigate = useNavigate();
  const { id: routeId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { uploadMedia } = useMediaUpload({ bucket: 'tickets' });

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

  // 1. Customer & Caller Fields
  const [selectedOrgId, setSelectedOrgId] = useState(state?.owner_id || '');
  const [orgContacts, setOrgContacts] = useState<ContactOption[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [callerId, setCallerId] = useState('');
  const [callerName, setCallerName] = useState('');
  const [callerPhone, setCallerPhone] = useState('');
  const [callerEmail, setCallerEmail] = useState('');
  const [callerDesignation, setCallerDesignation] = useState('');

  // 2. Reference & Brands Fields
  const [referenceType, setReferenceType] = useState(state?.reference_type || 'general');
  const [referenceId, setReferenceId] = useState(state?.reference_id || '');
  const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>([]);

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

  const {
    queryTypes,
    queryTypesLoading,
    supportLevels,
    organisations,
    setOrganisations,
    availableBrands,
    brandsLoading,
    users,
    teams,
    referenceLoading,
    salesOrderOptions,
    setSalesOrderOptions,
    allSubscriptionOptions,
    setAllSubscriptionOptions,
    quotationOptions,
    setQuotationOptions,
  } = useTicketFormMasterData(brandResolver, selectedOrgId, referenceType);

  // Duplicate Ticket Hydration
  useEffect(() => {
    const dup = state?.duplicateTicket;
    if (!dup) return;
    if (dup.owner_id) {
      setSelectedOrgId(dup.owner_id);
      fetchOrganisationContacts(dup.owner_id).then(setOrgContacts).catch(() => {});
    }
    if (dup.caller_id) setCallerId(dup.caller_id);
    if (dup.caller_name) setCallerName(dup.caller_name);
    if (dup.caller_phone) setCallerPhone(dup.caller_phone);
    if (dup.caller_email) setCallerEmail(dup.caller_email);
    if (dup.caller_designation) setCallerDesignation(dup.caller_designation);
    if (dup.reference_type) setReferenceType(dup.reference_type);
    if (dup.reference_id) setReferenceId(dup.reference_id);
    if (Array.isArray(dup.brand_ids)) setSelectedBrandIds(dup.brand_ids);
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
    if (Array.isArray(dup.images)) {
      setImageUrls(dup.images.map((img: any) => img.url).filter(Boolean));
    }
    showToast('Pre-filled from duplicate ticket', 'info');
  }, [state?.duplicateTicket]);

  // IndexedDB Draft Auto-save / Restore
  const draftFormData = useMemo(
    () => ({
      selectedOrgId, callerId, callerName, callerPhone, callerEmail, callerDesignation,
      referenceType, referenceId, selectedBrandIds, selectedQueryTypeId, selectedSubqueryTypeId,
      level, title, description, status, priority, ticketType, subscriptionId, subscriptionName,
      assigneeId, teamId, imageUrls,
    }),
    [
      selectedOrgId, callerId, callerName, callerPhone, callerEmail, callerDesignation,
      referenceType, referenceId, selectedBrandIds, selectedQueryTypeId, selectedSubqueryTypeId,
      level, title, description, status, priority, ticketType, subscriptionId, subscriptionName,
      assigneeId, teamId, imageUrls,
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
          fetchOrganisationContacts(draft.selectedOrgId).then(setOrgContacts).catch(() => {});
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

  useFormKeyboardShortcuts({
    onSave: () => handleSave(),
    onCancel: () => handleCancel(),
  });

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
            fetchOrganisationContacts(t.owner_id).then(setOrgContacts).catch(() => {});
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
          if (t.images) setImageUrls(t.images.map((img) => img.url).filter(Boolean));
        }
      } catch {
        setError('Failed to load existing ticket');
      } finally {
        setLoading(false);
      }
    };
    fetchExisting();
  }, [id, isEdit]);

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

  const handleCallerSelect = (contactId: string) => {
    setCallerId(contactId);
    const selected = orgContacts.find((c) => c.id === contactId);
    setCallerName(selected?.name || '');
    setCallerPhone(selected?.phone || '');
    setCallerEmail(selected?.email || '');
    setCallerDesignation(selected?.designation || '');
  };

  const handleQueryTypeChange = (typeId: string) => {
    setSelectedQueryTypeId(typeId);
    setSelectedSubqueryTypeId('');
  };

  const {
    omniSearchQuery,
    setOmniSearchQuery,
    omniLoading,
    showOmniDropdown,
    setShowOmniDropdown,
    omniResults,
    omniRef,
    handleSelectOmniSubscription,
    handleSelectOmniOrder,
    handleSelectOmniOrganisation,
  } = useTicketFormOmniSearch({
    handleOrganisationChange,
    setReferenceType,
    setReferenceId,
    setSubscriptionId,
    setSubscriptionName,
    setSelectedBrandIds,
    showToast,
  });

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
    const imageFiles = extractPastedImageFiles(e.clipboardData?.items);
    if (imageFiles.length === 0) return;

    setPastingImage(true);
    showToast(`Uploading ${imageFiles.length} pasted image(s)...`, 'info');
    try {
      const nextUrls = await uploadPastedTicketImages(imageFiles, imageUrls, uploadMedia);
      setImageUrls(nextUrls);
      showToast('Screenshot attached to attachments successfully!', 'success');
    } catch (err: any) {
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
    const payloadInput = {
      title, description, status, selectedOrgId, callerId, callerName, callerPhone,
      callerEmail, callerDesignation, ticketType, referenceType, referenceId,
      selectedQueryTypeId, selectedSubqueryTypeId, level, selectedBrandIds,
      subscriptionId, subscriptionName, assigneeId, teamId, imageUrls, assignedUser,
    };

    try {
      if (mode === 'create') {
        const res = await ticketingClient.post('/tickets', buildCreateTicketPayload(payloadInput));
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
        await ticketingClient.put(`/tickets/${id}`, buildUpdateTicketPayload(payloadInput));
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
    if (!filteredQueryTypes.some((qt) => qt.id === selectedQueryTypeId)) {
      setSelectedQueryTypeId('');
      setSelectedSubqueryTypeId('');
    }
  }, [filteredQueryTypes]);

  const subProps: TicketFormSubProps = {
    mode, isEdit, hideHeader, saving, error, handleSave, handleCancel,
    queryTypes: filteredQueryTypes, queryTypesLoading, supportLevels,
    organisations, setOrganisations, orgContacts, contactsLoading,
    availableBrands, brandsLoading, users, teams,
    selectedOrgId, handleOrganisationChange,
    callerId, handleCallerSelect, callerName, setCallerName,
    callerPhone, setCallerPhone, callerEmail, setCallerEmail,
    callerDesignation, setCallerDesignation,
    referenceType, setReferenceType, referenceId, setReferenceId,
    referenceLoading, salesOrderOptions, allSubscriptionOptions, quotationOptions,
    selectedBrandIds, setSelectedBrandIds,
    selectedQueryTypeId, handleQueryTypeChange, selectedSubqueryTypeId, setSelectedSubqueryTypeId,
    level, setLevel, title, setTitle, description, setDescription,
    handleDescriptionPaste, pastingImage, status, setStatus, priority, setPriority,
    ticketType, setTicketType, subscriptionId, setSubscriptionId,
    subscriptionName, setSubscriptionName, assigneeId, setAssigneeId,
    teamId, setTeamId, imageUrls, setImageUrls,
    showAddCallerModal, setShowAddCallerModal, newCallerName, setNewCallerName,
    newCallerPhone, setNewCallerPhone, newCallerEmail, setNewCallerEmail,
    newCallerDesignation, setNewCallerDesignation, newCallerDepartment, setNewCallerDepartment,
    addingCaller, handleQuickAddCaller,
    omniSearchQuery, setOmniSearchQuery, omniLoading, showOmniDropdown, setShowOmniDropdown,
    omniResults, omniRef,
    handleSelectOmniSubscription, handleSelectOmniOrder,
    handleSelectOmniOrg: handleSelectOmniOrganisation,
    hasDraft, draftTime, handleRestoreDraft, handleDismissDraft,
  };

  return { isDesktop, loading, subProps };
}
