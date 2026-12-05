import { useState, useEffect, useCallback, useMemo } from 'react';
import { useFormDraft, useToast, uploadMediaFile, getCurrentUser } from '@geeksman/core-ui';
import {
  CustomerTicketCategory,
  CustomerTicketPriority,
  CreateCustomerTicketInput,
  AffectedItem,
} from '../../../types/customerSupport';
import { UseTicketOperationFormProps } from '../components/TicketOperationCard.types';

function resolveConfiguredReferenceType(
  explicit?: 'order' | 'subscription' | 'invoice' | 'product' | 'none'
): 'order' | 'subscription' | 'invoice' | 'product' | 'none' {
  if (explicit) return explicit;
  if (typeof window === 'undefined') return 'subscription';
  try {
    const user = getCurrentUser() as any;
    const tc = user?.tenantCode || localStorage.getItem('tenant_code') || 'platform';
    const raw = localStorage.getItem(`portal_configs_${tc}`);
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
  orders = [],
  subscriptions = [],
  invoices = [],
  queryTypes = [],
  onSubmit,
  onClose,
}: UseTicketOperationFormProps) {
  const { showToast } = useToast();
  const currentUser = getCurrentUser();

  const [category, setCategory] = useState<CustomerTicketCategory>(
    prefill?.category || 'ORDER_ISSUE'
  );
  const [referenceType, setReferenceType] = useState<'order' | 'subscription' | 'invoice' | 'product' | 'none'>(
    resolveConfiguredReferenceType(prefill?.reference_type)
  );
  const [referenceId, setReferenceId] = useState<string>(prefill?.reference_id || '');
  const [referenceName, setReferenceName] = useState<string>(prefill?.reference_name || '');
  const [affectedItems, setAffectedItems] = useState<AffectedItem[]>(prefill?.affected_items || []);
  const [subject, setSubject] = useState<string>(prefill?.subject || '');
  const [description, setDescription] = useState<string>(prefill?.description || '');
  const [urgency, setUrgency] = useState<CustomerTicketPriority>(prefill?.urgency || 'NORMAL');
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
      if (qt && (!subject || subject.startsWith('Inquiry'))) {
        setSubject(`${qt.name} Inquiry`);
      }
    },
    [queryTypes, subject]
  );

  const handleSubqueryTypeChange = useCallback(
    (newSubId: string) => {
      setSubqueryTypeId(newSubId);
      const sq = selectedQueryType?.subqueries?.find((s) => s.id === newSubId);
      if (sq) {
        if (sq.title_template && (!subject || subject.startsWith('Inquiry'))) {
          setSubject(sq.title_template);
        }
        if (sq.description_template && !description) {
          setDescription(sq.description_template);
        }
        if (sq.default_priority) {
          const p = sq.default_priority.toUpperCase();
          if (p === 'URGENT' || p === 'HIGH') {
            setUrgency('URGENT');
          }
        }
      }
    },
    [selectedQueryType, subject, description]
  );

  // Auto-sync reference type when category changes
  const handleCategoryChange = useCallback((newCat: CustomerTicketCategory) => {
    setCategory(newCat);
    if (newCat === 'ORDER_ISSUE') {
      setReferenceType('order');
      if (!subject || subject.startsWith('Inquiry') || subject.startsWith('Issue')) {
        setSubject('Issue with Order');
      }
    } else if (newCat === 'SUBSCRIPTION') {
      setReferenceType('subscription');
      if (!subject || subject.startsWith('Inquiry') || subject.startsWith('Issue')) {
        setSubject('Subscription & License Key Inquiry');
      }
    } else if (newCat === 'PRODUCT_ENQUIRY') {
      setReferenceType('product');
      if (!subject || subject.startsWith('Inquiry') || subject.startsWith('Issue')) {
        setSubject('Product Specification & Availability');
      }
    } else {
      setReferenceType('none');
      if (!subject || subject.startsWith('Inquiry') || subject.startsWith('Issue')) {
        setSubject('Technical Support Request');
      }
    }
  }, [subject]);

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
      if (prefill.category) handleCategoryChange(prefill.category);
      if (prefill.reference_type) setReferenceType(prefill.reference_type);
      if (prefill.reference_id) setReferenceId(prefill.reference_id);
      if (prefill.reference_name) setReferenceName(prefill.reference_name);
      if (prefill.affected_items) setAffectedItems(prefill.affected_items);
      if (prefill.subject) setSubject(prefill.subject);
      if (prefill.description) setDescription(prefill.description);
      if (prefill.urgency) setUrgency(prefill.urgency);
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
    referenceType,
    referenceId,
    referenceName,
    affectedItems,
    subject,
    description,
    urgency,
    photos,
    callbackContact,
    callerName,
    callerPhone,
    callerEmail,
    callerDesignation,
    queryTypeId,
    subqueryTypeId,
  };

  const { handleClearDraft } = useFormDraft({
    formKey: 'customer-support-ticket-draft',
    formData: draftPayload,
    isEdit: false,
    onRestore: (draft: any) => {
      if (draft.subject) setSubject(draft.subject);
      if (draft.description) setDescription(draft.description);
      if (draft.category) setCategory(draft.category);
      if (draft.referenceType) setReferenceType(draft.referenceType);
      if (draft.referenceId) setReferenceId(draft.referenceId);
      if (draft.referenceName) setReferenceName(draft.referenceName);
      if (draft.urgency) setUrgency(draft.urgency);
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

    setIsSubmitting(true);
    try {
      const input: CreateCustomerTicketInput = {
        category,
        reference_type: referenceType,
        reference_id: referenceId || undefined,
        reference_name: referenceName || undefined,
        affected_items: affectedItems.length > 0 ? affectedItems : undefined,
        subject: subject.trim(),
        description: description.trim(),
        urgency,
        photos: photos.length > 0 ? photos : undefined,
        callback_contact: callbackContact.trim() || callerPhone.trim() || undefined,
        caller_name: callerName.trim() || undefined,
        caller_phone: callerPhone.trim() || undefined,
        caller_email: callerEmail.trim() || undefined,
        caller_designation: callerDesignation.trim() || undefined,
        query_type_id: queryTypeId || undefined,
        subquery_type_id: subqueryTypeId || undefined,
      };

      await onSubmit(input);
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
    referenceName,
    affectedItems,
    urgency,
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
    isSubmitting,
    handleSubmit,
  };
}
