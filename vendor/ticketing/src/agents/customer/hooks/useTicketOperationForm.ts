import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useFormDraft, useToast, uploadMediaFile, getCurrentUser } from '@geeksman/core-ui';
import {
  CustomerTicketCategory,
  CustomerTicketPriority,
  CreateCustomerTicketInput,
  AffectedItem,
} from '../../../types/customerSupport';
import { UseTicketOperationFormProps } from '../components/TicketOperationCard.types';
import { formatSubscriptionReferenceName } from '../../../utils/subscriptionLabel';

function resolveConfiguredReferenceType(
  explicit?: 'order' | 'subscription' | 'invoice' | 'product' | 'none'
): 'order' | 'subscription' | 'invoice' | 'product' | 'none' {
  if (explicit) return explicit;
  if (typeof window === 'undefined') return 'subscription';
  try {
    const user = getCurrentUser() as any;
    const rawTc = String(user?.tenantCode || user?.tenant_code || localStorage.getItem('tenant_code') || 'platform').trim();
    const raw =
      localStorage.getItem(`portal_configs_${rawTc}`) ||
      localStorage.getItem(`portal_configs_${rawTc.toLowerCase()}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      const val = String(parsed?.customer?.settings?.default_ticket_reference_type || '').toLowerCase();
      if (val === 'order' || val === 'subscription' || val === 'invoice') return val;
      if (val === 'enquiry') return 'product';
      if (val === 'general') return 'none';
    }
  } catch {
    // ignore storage errors
  }
  return 'subscription';
}

export function useTicketOperationForm({
  prefill,
  organisations = [],
  portalPolicy,
  orders = [],
  subscriptions = [],
  invoices = [],
  queryTypes = [],
  onSubmit,
  onClose,
}: UseTicketOperationFormProps) {
  const { showToast } = useToast();
  const currentUser = getCurrentUser();

  const isSubscriptionOnly = portalPolicy?.ticket_category_mode === 'subscription_only';
  const hideQueryTypes = Boolean(portalPolicy?.hide_query_type_fields);
  const showCallerInfo = portalPolicy?.show_caller_info !== false;
  const isSynchxTenant = Boolean(portalPolicy?.use_priority_and_call_type_labels);
  const autoSelectSingle = Boolean(portalPolicy?.auto_select_single_org_sub);
  const showOrgPicker =
    organisations.length > 1 || (organisations.length === 1 && !autoSelectSingle && isSubscriptionOnly);
  const prevSubOnlyRef = useRef<boolean>(isSubscriptionOnly);

  const [category, setCategory] = useState<CustomerTicketCategory>(
    isSubscriptionOnly ? 'SUBSCRIPTION' : prefill?.category || 'ORDER_ISSUE'
  );
  const [referenceType, setReferenceType] = useState<'order' | 'subscription' | 'invoice' | 'product' | 'none'>(
    isSubscriptionOnly ? 'subscription' : resolveConfiguredReferenceType(prefill?.reference_type)
  );
  const [selectedOrgId, setSelectedOrgId] = useState<string>(prefill?.owner_id || '');
  const [referenceId, setReferenceId] = useState<string>(prefill?.reference_id || '');
  const [referenceName, setReferenceName] = useState<string>(prefill?.reference_name || '');
  const [affectedItems, setAffectedItems] = useState<AffectedItem[]>(prefill?.affected_items || []);
  const [subject, setSubject] = useState<string>(prefill?.subject || '');
  const [description, setDescription] = useState<string>(prefill?.description || '');
  const [urgency, setUrgency] = useState<CustomerTicketPriority>(prefill?.urgency || 'NORMAL');
  const [visitRequired, setVisitRequired] = useState<boolean>(Boolean(prefill?.visit_required));
  const [photos, setPhotos] = useState<string[]>(prefill?.photos || []);
  const [callbackContact, setCallbackContact] = useState<string>(prefill?.callback_contact || '');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Caller & Contact Details (Auto-populated from User context, editable)
  const userAny = currentUser as any;
  const [callerName, setCallerName] = useState<string>(
    prefill?.caller_name || userAny?.name || userAny?.full_name || userAny?.userName || ''
  );
  const [callerPhone, setCallerPhone] = useState<string>(
    prefill?.caller_phone || userAny?.phone || userAny?.mobile || ''
  );
  const [callerEmail, setCallerEmail] = useState<string>(
    prefill?.caller_email || userAny?.email || userAny?.userEmail || ''
  );
  const [callerDesignation, setCallerDesignation] = useState<string>(
    prefill?.caller_designation || userAny?.designation || ''
  );

  // Query Type & Subquery Selection
  const [queryTypeId, setQueryTypeId] = useState<string>(prefill?.query_type_id || '');
  const [subqueryTypeId, setSubqueryTypeId] = useState<string>(prefill?.subquery_type_id || '');

  const queryTypeOptions = useMemo(
    () => queryTypes.map((qt) => ({ value: qt.id, label: qt.name })),
    [queryTypes]
  );

  const selectedQueryType = useMemo(
    () => queryTypes.find((qt) => qt.id === queryTypeId),
    [queryTypes, queryTypeId]
  );

  const subqueryTypeOptions = useMemo(
    () =>
      (selectedQueryType?.subqueries || []).map((sq) => ({
        value: sq.id,
        label: sq.name,
      })),
    [selectedQueryType]
  );

  const handleQueryTypeChange = useCallback(
    (newId: string) => {
      setQueryTypeId(newId);
      setSubqueryTypeId('');
      const qt = queryTypes.find((q) => q.id === newId);
      if (qt) {
        setSubject((prev) => (!prev || prev.startsWith('Inquiry') ? `${qt.name} Inquiry` : prev));
      }
    },
    [queryTypes]
  );

  const handleSubqueryTypeChange = useCallback(
    (newSubId: string) => {
      setSubqueryTypeId(newSubId);
      const sq = selectedQueryType?.subqueries?.find((s) => s.id === newSubId);
      if (sq) {
        if (sq.title_template) {
          const tpl = sq.title_template;
          setSubject((prev) => (!prev || prev.startsWith('Inquiry') ? tpl : prev));
        }
        if (sq.description_template) {
          const descTpl = sq.description_template;
          setDescription((prev) => (!prev ? descTpl : prev));
        }
        if (sq.default_priority) {
          const p = sq.default_priority.toUpperCase();
          if (p === 'URGENT' || p === 'HIGH') {
            setUrgency('URGENT');
          }
        }
      }
    },
    [selectedQueryType]
  );

  // Auto-sync reference type when category changes (uses functional subject update so callback stays stable)
  const handleCategoryChange = useCallback(
    (newCat: CustomerTicketCategory) => {
      const resolvedCat = isSubscriptionOnly ? 'SUBSCRIPTION' : newCat;
      setCategory(resolvedCat);
      const shouldReplaceDefault = (prev: string) =>
        !prev || prev.startsWith('Inquiry') || prev.startsWith('Issue') || prev.startsWith('Subscription') || prev.startsWith('Product') || prev.startsWith('Technical');

      if (resolvedCat === 'ORDER_ISSUE') {
        setReferenceType('order');
        setSubject((prev) => (shouldReplaceDefault(prev) ? 'Issue with Order' : prev));
      } else if (resolvedCat === 'SUBSCRIPTION') {
        setReferenceType('subscription');
        setSubject((prev) => (shouldReplaceDefault(prev) ? 'Subscription & License Key Inquiry' : prev));
      } else if (resolvedCat === 'PRODUCT_ENQUIRY') {
        setReferenceType('product');
        setSubject((prev) => (shouldReplaceDefault(prev) ? 'Product Specification & Availability' : prev));
      } else {
        setReferenceType('none');
        setSubject((prev) => (shouldReplaceDefault(prev) ? 'Technical Support Request' : prev));
      }
    },
    [isSubscriptionOnly]
  );

  const handleOrgChange = useCallback((orgId: string) => {
    setSelectedOrgId(orgId);
    setReferenceId('');
    setReferenceName('');
  }, []);

  // Enforce subscription_only policy without fighting user edits to subject
  useEffect(() => {
    if (isSubscriptionOnly) {
      if (category !== 'SUBSCRIPTION') setCategory('SUBSCRIPTION');
      if (referenceType !== 'subscription') setReferenceType('subscription');
      if (!prevSubOnlyRef.current) {
        setSubject((prev) => (!prev ? 'Subscription & License Key Inquiry' : prev));
      }
    }
    prevSubOnlyRef.current = isSubscriptionOnly;
  }, [isSubscriptionOnly, category, referenceType]);

  // Auto-select single organisation when configured
  useEffect(() => {
    if (autoSelectSingle && organisations.length === 1 && !selectedOrgId) {
      setSelectedOrgId(organisations[0].id);
    }
  }, [autoSelectSingle, organisations, selectedOrgId]);

  const needsOrganisationSelection = showOrgPicker && !selectedOrgId;

  const filteredSubscriptions = useMemo(() => {
    if (needsOrganisationSelection) {
      return [];
    }
    const hasOwnerMetadata = subscriptions.some((s) => Boolean(s.owner_id));
    if (selectedOrgId && hasOwnerMetadata) {
      const primaryOrgId = organisations[0]?.id;
      return subscriptions.filter((s) =>
        s.owner_id ? s.owner_id === selectedOrgId : selectedOrgId === primaryOrgId
      );
    }
    return subscriptions;
  }, [needsOrganisationSelection, selectedOrgId, subscriptions, organisations]);

  // Auto-select single subscription under chosen/single organisation when configured
  useEffect(() => {
    if (
      category === 'SUBSCRIPTION' &&
      autoSelectSingle &&
      !needsOrganisationSelection &&
      filteredSubscriptions.length === 1 &&
      !referenceId
    ) {
      const onlySub = filteredSubscriptions[0];
      const displayName = formatSubscriptionReferenceName(onlySub);
      setReferenceId(onlySub.id);
      setReferenceName(displayName);
      setSubject((prev) =>
        !prev || prev === 'Subscription & License Key Inquiry' || prev.startsWith('Inquiry')
          ? `Inquiry for ${displayName}`
          : prev
      );
    }
  }, [category, autoSelectSingle, needsOrganisationSelection, filteredSubscriptions, referenceId]);

  // Handle affected item toggle (for orders)
  const handleToggleAffectedItem = useCallback((item: AffectedItem) => {
    setAffectedItems((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      if (exists) {
        return prev.filter((i) => i.id !== item.id);
      }
      return [...prev, item];
    });
  }, []);

  // Update form if prefill changes
  useEffect(() => {
    if (prefill) {
      if (prefill.owner_id) setSelectedOrgId(prefill.owner_id);
      if (prefill.category) handleCategoryChange(prefill.category);
      if (prefill.reference_type) setReferenceType(prefill.reference_type);
      if (prefill.reference_id) setReferenceId(prefill.reference_id);
      if (prefill.reference_name) setReferenceName(prefill.reference_name);
      if (prefill.affected_items) setAffectedItems(prefill.affected_items);
      if (prefill.subject) setSubject(prefill.subject);
      if (prefill.description) setDescription(prefill.description);
      if (prefill.urgency) setUrgency(prefill.urgency);
      if (typeof prefill.visit_required === 'boolean') setVisitRequired(prefill.visit_required);
      if (prefill.photos) setPhotos(prefill.photos);
      if (prefill.callback_contact) setCallbackContact(prefill.callback_contact);
      if (prefill.caller_name) setCallerName(prefill.caller_name);
      if (prefill.caller_phone) setCallerPhone(prefill.caller_phone);
      if (prefill.caller_email) setCallerEmail(prefill.caller_email);
      if (prefill.caller_designation) setCallerDesignation(prefill.caller_designation);
      if (prefill.query_type_id) setQueryTypeId(prefill.query_type_id);
      if (prefill.subquery_type_id) setSubqueryTypeId(prefill.subquery_type_id);
    }
  }, [prefill, handleCategoryChange]);

  // IndexedDB Draft Auto-Save (AGENTS.md Rule 1)
  const draftPayload = {
    category,
    selectedOrgId,
    referenceType,
    referenceId,
    referenceName,
    affectedItems,
    subject,
    description,
    urgency,
    visitRequired,
    photos,
    callbackContact,
    callerName,
    callerPhone,
    callerEmail,
    callerDesignation,
    queryTypeId,
    subqueryTypeId,
  };

  const {
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleClearDraft,
  } = useFormDraft({
    formKey: 'customer-support-ticket-draft',
    formData: draftPayload,
    isEdit: false,
    onRestore: (draft: any) => {
      if (draft.subject) setSubject(draft.subject);
      if (draft.description) setDescription(draft.description);
      if (draft.category && !isSubscriptionOnly) setCategory(draft.category);
      const canRestoreOrg =
        Boolean(draft.selectedOrgId) &&
        (organisations.length === 0 || organisations.some((o) => o.id === draft.selectedOrgId));
      if (canRestoreOrg) setSelectedOrgId(draft.selectedOrgId);
      if (draft.referenceType && !isSubscriptionOnly) setReferenceType(draft.referenceType);
      const canRestoreRef = !isSubscriptionOnly || draft.referenceType === 'subscription';
      if (canRestoreRef && draft.referenceId) setReferenceId(draft.referenceId);
      if (canRestoreRef && draft.referenceName) setReferenceName(draft.referenceName);
      if (draft.urgency) setUrgency(draft.urgency);
      if (typeof draft.visitRequired === 'boolean') setVisitRequired(draft.visitRequired);
      if (draft.photos) setPhotos(draft.photos);
      if (draft.callbackContact) setCallbackContact(draft.callbackContact);
      if (draft.callerName) setCallerName(draft.callerName);
      if (draft.callerPhone) setCallerPhone(draft.callerPhone);
      if (draft.callerEmail) setCallerEmail(draft.callerEmail);
      if (draft.callerDesignation) setCallerDesignation(draft.callerDesignation);
      if (draft.queryTypeId) setQueryTypeId(draft.queryTypeId);
      if (draft.subqueryTypeId) setSubqueryTypeId(draft.subqueryTypeId);
    },
  });

  // Photo Upload Handlers
  const handlePhotoUpload = useCallback(async (file: File) => {
    try {
      const uploadedUrl = await uploadMediaFile(file, 'ticket_proof');
      if (uploadedUrl) {
        setPhotos((prev) => [...prev, uploadedUrl]);
        showToast('Photo uploaded successfully', 'success');
      }
    } catch (err) {
      console.error('Failed to upload photo:', err);
      const localUrl = URL.createObjectURL(file);
      setPhotos((prev) => [...prev, localUrl]);
    }
  }, [showToast]);

  const handleRemovePhoto = useCallback((index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // Submit Handler
  const handleSubmit = useCallback(async () => {
    if (!subject.trim()) {
      showToast('Please enter a short subject describing your issue', 'error');
      return;
    }
    if (!description.trim()) {
      showToast('Please provide a description of the problem', 'error');
      return;
    }
    if (referenceType === 'order' && !referenceId && orders.length > 0) {
      showToast('Please select the related order', 'error');
      return;
    }
    if (category === 'SUBSCRIPTION' && showOrgPicker && !selectedOrgId) {
      showToast('Please select an organisation first', 'error');
      return;
    }
    if (referenceType === 'subscription' && filteredSubscriptions.length > 0 && !referenceId) {
      showToast('Please select the related subscription / license', 'error');
      return;
    }

    const matchedSub = filteredSubscriptions.find((s) => s.id === referenceId);
    const resolvedOwnerId = selectedOrgId || matchedSub?.owner_id || undefined;
    const matchedOrg = organisations.find((o) => o.id === resolvedOwnerId);
    const resolvedOrgName = matchedOrg?.name || matchedSub?.organisation_name || undefined;

    setIsSubmitting(true);
    try {
      const input: CreateCustomerTicketInput = {
        owner_id: resolvedOwnerId,
        organisation_name: resolvedOrgName,
        category,
        reference_type: referenceType,
        reference_id: referenceId || undefined,
        reference_name: referenceName || undefined,
        affected_items: affectedItems.length > 0 ? affectedItems : undefined,
        subject: subject.trim(),
        description: description.trim(),
        urgency,
        visit_required: visitRequired,
        photos: photos.length > 0 ? photos : undefined,
        callback_contact: callbackContact.trim() || callerPhone.trim() || undefined,
        caller_name: callerName.trim() || undefined,
        caller_phone: callerPhone.trim() || undefined,
        caller_email: callerEmail.trim() || undefined,
        caller_designation: callerDesignation.trim() || undefined,
        query_type_id: queryTypeId || undefined,
        subquery_type_id: subqueryTypeId || undefined,
      };

      const created = await onSubmit(input);
      if (created === null || created === false) {
        return;
      }
      handleClearDraft();
      onClose();
    } catch (err: any) {
      console.error('Submit ticket failed:', err);
      showToast(err?.message || 'Failed to submit ticket', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }, [
    subject,
    description,
    referenceType,
    referenceId,
    orders.length,
    category,
    selectedOrgId,
    showOrgPicker,
    organisations,
    filteredSubscriptions,
    referenceName,
    affectedItems,
    urgency,
    visitRequired,
    photos,
    callbackContact,
    callerName,
    callerPhone,
    callerEmail,
    callerDesignation,
    queryTypeId,
    subqueryTypeId,
    onSubmit,
    handleClearDraft,
    onClose,
    showToast,
  ]);

  return {
    category,
    handleCategoryChange,
    referenceType,
    setReferenceType,
    referenceId,
    setReferenceId,
    referenceName,
    setReferenceName,
    affectedItems,
    handleToggleAffectedItem,
    subject,
    setSubject,
    description,
    setDescription,
    urgency,
    setUrgency,
    visitRequired,
    setVisitRequired,
    photos,
    handlePhotoUpload,
    handleRemovePhoto,
    callbackContact,
    setCallbackContact,
    callerName,
    setCallerName,
    callerPhone,
    setCallerPhone,
    callerEmail,
    setCallerEmail,
    callerDesignation,
    setCallerDesignation,
    queryTypeId,
    handleQueryTypeChange,
    subqueryTypeId,
    handleSubqueryTypeChange,
    queryTypeOptions,
    subqueryTypeOptions,
    selectedOrgId,
    handleOrgChange,
    filteredSubscriptions,
    isSubscriptionOnly,
    hideQueryTypes,
    showCallerInfo,
    isSynchxTenant,
    showOrgPicker,
    needsOrganisationSelection,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    isSubmitting,
    handleSubmit,
  };
}
