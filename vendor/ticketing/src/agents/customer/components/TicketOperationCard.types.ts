import React from 'react';
import {
  CustomerTicketCategory,
  CustomerTicketPriority,
  CreateCustomerTicketInput,
  CustomerReferenceOrder,
  CustomerReferenceSubscription,
  CustomerReferenceInvoice,
  CustomerReferenceOrganisation,
  CustomerPortalTicketingPolicy,
  AffectedItem,
  QueryTypeItem,
} from '../../../types/customerSupport';

export interface TicketOperationFormState {
  category: CustomerTicketCategory;
  handleCategoryChange: (cat: CustomerTicketCategory) => void;
  referenceType: 'order' | 'subscription' | 'invoice' | 'product' | 'none';
  setReferenceType: (t: 'order' | 'subscription' | 'invoice' | 'product' | 'none') => void;
  referenceId: string;
  setReferenceId: (id: string) => void;
  referenceName: string;
  setReferenceName: (name: string) => void;
  affectedItems: AffectedItem[];
  handleToggleAffectedItem: (item: AffectedItem) => void;
  subject: string;
  setSubject: (sub: string) => void;
  description: string;
  setDescription: (desc: string) => void;
  urgency: CustomerTicketPriority;
  setUrgency: (u: CustomerTicketPriority) => void;
  visitRequired: boolean;
  setVisitRequired: (v: boolean) => void;
  photos: string[];
  handlePhotoUpload: (file: File) => void;
  handleRemovePhoto: (index: number) => void;
  callbackContact: string;
  setCallbackContact: (phone: string) => void;
  callerName: string;
  setCallerName: (name: string) => void;
  callerPhone: string;
  setCallerPhone: (phone: string) => void;
  callerEmail: string;
  setCallerEmail: (email: string) => void;
  callerDesignation: string;
  setCallerDesignation: (desig: string) => void;
  queryTypeId: string;
  handleQueryTypeChange: (id: string) => void;
  subqueryTypeId: string;
  handleSubqueryTypeChange: (id: string) => void;
  queryTypeOptions: Array<{ value: string; label: string }>;
  subqueryTypeOptions: Array<{ value: string; label: string }>;
  selectedOrgId: string;
  handleOrgChange: (orgId: string) => void;
  filteredSubscriptions: CustomerReferenceSubscription[];
  isSubscriptionOnly: boolean;
  hideQueryTypes: boolean;
  showCallerInfo: boolean;
  usePriorityLevelLabels: boolean;
  useCallTypeLabels: boolean;
  showOrgPicker: boolean;
  needsOrganisationSelection: boolean;
  hasDraft: boolean;
  draftTime: string | null;
  handleRestoreDraft: () => void;
  handleDismissDraft: () => void;
  isSubmitting: boolean;
  handleSubmit: () => void;
}

export interface TicketOperationCardProps {
  isOpen?: boolean;
  onClose: () => void;
  prefill?: Partial<CreateCustomerTicketInput> | null;
  organisations?: CustomerReferenceOrganisation[];
  portalPolicy?: CustomerPortalTicketingPolicy;
  orders?: CustomerReferenceOrder[];
  subscriptions?: CustomerReferenceSubscription[];
  invoices?: CustomerReferenceInvoice[];
  queryTypes?: QueryTypeItem[];
  loadingOrderLines?: boolean;
  onFetchOrderLines?: (orderId: string) => Promise<void>;
  onSubmit: (input: CreateCustomerTicketInput) => Promise<any>;
  isSubmitting?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export type UseTicketOperationFormProps = TicketOperationCardProps;

export interface TicketOperationCardViewProps {
  onClose: () => void;
  organisations: CustomerReferenceOrganisation[];
  orders: CustomerReferenceOrder[];
  subscriptions: CustomerReferenceSubscription[];
  invoices: CustomerReferenceInvoice[];
  queryTypes?: QueryTypeItem[];
  loadingOrderLines?: boolean;
  onFetchOrderLines?: (orderId: string) => Promise<void>;
  form: TicketOperationFormState;
  submitting: boolean;
}
