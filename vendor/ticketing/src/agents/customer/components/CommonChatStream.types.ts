import React from 'react';
import {
  CreateCustomerTicketInput,
  CustomerReferenceOrder,
  CustomerReferenceSubscription,
  CustomerReferenceInvoice,
  CustomerReferenceOrganisation,
  CustomerPortalTicketingPolicy,
  CustomerTicketSummary,
  QueryTypeItem,
} from '../../../types/customerSupport';

export interface CommonChatStreamProps {
  messages: any[];
  onSendMessage: (text: string, metadata?: any) => Promise<void>;
  sending?: boolean;
  isOpCardOpen: boolean;
  opCardPrefill: Partial<CreateCustomerTicketInput> | null;
  onCloseOpCard: () => void;
  onOpenOpCard: (prefill?: Partial<CreateCustomerTicketInput>) => void;
  onSubmitTicket: (input: CreateCustomerTicketInput) => Promise<any>;
  isSubmittingTicket?: boolean;
  organisations?: CustomerReferenceOrganisation[];
  portalPolicy?: CustomerPortalTicketingPolicy;
  orders: CustomerReferenceOrder[];
  subscriptions: CustomerReferenceSubscription[];
  invoices: CustomerReferenceInvoice[];
  queryTypes?: QueryTypeItem[];
  loadingOrderLines?: boolean;
  onFetchOrderLines?: (orderId: string) => Promise<void>;
  onSelectTicket?: (ticketId: string) => void;
  onBack?: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  onRefresh?: () => void;
  hideHeader?: boolean;
}

export interface CommonChatStreamViewProps {
  messages: any[];
  inputText: string;
  onInputTextChange: (val: string) => void;
  onSend: (e?: React.FormEvent) => void;
  sending: boolean;
  onPromptChipClick: (label: string, category: string) => void;
  isOpCardOpen: boolean;
  opCardPrefill: Partial<CreateCustomerTicketInput> | null;
  onCloseOpCard: () => void;
  onOpenOpCard: (prefill?: Partial<CreateCustomerTicketInput>) => void;
  onSubmitTicket: (input: CreateCustomerTicketInput) => Promise<any>;
  isSubmittingTicket: boolean;
  organisations?: CustomerReferenceOrganisation[];
  portalPolicy?: CustomerPortalTicketingPolicy;
  orders: CustomerReferenceOrder[];
  subscriptions: CustomerReferenceSubscription[];
  invoices: CustomerReferenceInvoice[];
  queryTypes?: QueryTypeItem[];
  loadingOrderLines?: boolean;
  onFetchOrderLines?: (orderId: string) => Promise<void>;
  onSelectTicket?: (ticketId: string) => void;
  onBack?: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  onRefresh?: () => void;
  hideHeader?: boolean;
}
