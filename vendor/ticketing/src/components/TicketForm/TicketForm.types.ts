import React from 'react';
import type { SelectOption } from '@geeksman/core-ui';
import type {
  TicketStatus,
  TicketingTeam,
  QueryType,
  SubqueryType,
  BrandOption,
  SupportLevel,
} from '../../types/ticket';
import type { TenantUser } from '../../types/user';
import type {
  OrganisationOption,
  ContactOption,
} from '../../api/contactsAndBrands';

export interface TicketFormSubProps {
  mode: 'create' | 'edit';
  isEdit: boolean;
  hideHeader?: boolean;
  saving: boolean;
  error: string;
  handleSave: () => void;
  handleCancel: () => void;

  // Master Data
  queryTypes: QueryType[];
  queryTypesLoading: boolean;
  supportLevels: SupportLevel[];
  organisations: OrganisationOption[];
  setOrganisations: React.Dispatch<React.SetStateAction<OrganisationOption[]>>;
  orgContacts: ContactOption[];
  contactsLoading: boolean;
  availableBrands: BrandOption[];
  brandsLoading: boolean;
  users: TenantUser[];
  teams: TicketingTeam[];

  // Customer & Caller
  selectedOrgId: string;
  handleOrganisationChange: (orgId: string) => void;
  callerId: string;
  handleCallerSelect: (contactId: string) => void;
  callerName: string;
  setCallerName: (val: string) => void;
  callerPhone: string;
  setCallerPhone: (val: string) => void;
  callerEmail: string;
  setCallerEmail: (val: string) => void;
  callerDesignation: string;
  setCallerDesignation: (val: string) => void;

  // Reference & Brands
  referenceType: string;
  setReferenceType: (val: string) => void;
  referenceId: string;
  setReferenceId: (val: string) => void;
  referenceLoading: boolean;
  salesOrderOptions: SelectOption[];
  allSubscriptionOptions: SelectOption[];
  quotationOptions: SelectOption[];
  selectedBrandIds: string[];
  setSelectedBrandIds: React.Dispatch<React.SetStateAction<string[]>>;

  // Query Details
  selectedQueryTypeId: string;
  handleQueryTypeChange: (typeId: string) => void;
  selectedSubqueryTypeId: string;
  setSelectedSubqueryTypeId: (val: string) => void;
  level: string;
  setLevel: (val: string) => void;
  title: string;
  setTitle: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  handleDescriptionPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  pastingImage: boolean;
  status: TicketStatus;
  setStatus: (val: TicketStatus) => void;
  priority: string;
  setPriority: (val: string) => void;
  ticketType: string;
  setTicketType: (val: string) => void;

  // Assignment & Attachments
  subscriptionId: string;
  setSubscriptionId: (val: string) => void;
  subscriptionName: string;
  setSubscriptionName: (val: string) => void;
  assigneeId: string;
  setAssigneeId: (val: string) => void;
  teamId: string;
  setTeamId: (val: string) => void;
  imageUrls: string[];
  setImageUrls: React.Dispatch<React.SetStateAction<string[]>>;

  // Quick Add Caller Modal
  showAddCallerModal: boolean;
  setShowAddCallerModal: (show: boolean) => void;
  newCallerName: string;
  setNewCallerName: (val: string) => void;
  newCallerPhone: string;
  setNewCallerPhone: (val: string) => void;
  newCallerEmail: string;
  setNewCallerEmail: (val: string) => void;
  newCallerDesignation: string;
  setNewCallerDesignation: (val: string) => void;
  newCallerDepartment: string;
  setNewCallerDepartment: (val: string) => void;
  addingCaller: boolean;
  handleQuickAddCaller: () => void;

  // Omni Search
  omniSearchQuery: string;
  setOmniSearchQuery: (query: string) => void;
  omniLoading: boolean;
  showOmniDropdown: boolean;
  setShowOmniDropdown: (show: boolean) => void;
  omniResults: {
    subscriptions: Array<{ id: string; license_number: string; subscription_name?: string; customer_id?: string; customer_name?: string; brand_id?: string }>;
    orders: Array<{ id: string; order_number?: string; code?: string; customer_id?: string; customer_name?: string }>;
    organisations: Array<{ id: string; name: string; phone?: string; email?: string; code?: string }>;
  };
  omniRef: React.RefObject<HTMLDivElement | null>;
  handleSelectOmniSubscription: (sub: any) => void;
  handleSelectOmniOrder: (ord: any) => void;
  handleSelectOmniOrg: (org: any) => void;

  // Draft Banner
  hasDraft: boolean;
  draftTime: string | null;
  handleRestoreDraft: () => void;
  handleDismissDraft: () => void;
}
