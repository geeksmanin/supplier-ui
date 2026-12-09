import React from 'react';
import { CreateCustomerTicketInput, CustomerTicketCategory } from '../../../types/customerSupport';
import {
  OrderIssue3DIcon,
  ProductEnquiry3DIcon,
  SubscriptionCategory3DIcon,
  BillingPayment3DIcon,
  TechSupport3DIcon,
} from '../../../components/icons/TicketCategory3DIcon';

export interface ActionItem {
  id: CustomerTicketCategory;
  label: string;
  icon: React.ReactNode;
  bg: string;
  text: string;
  border: string;
}

export const TICKET_OPERATIONAL_ACTIONS: ActionItem[] = [
  { id: 'ORDER_ISSUE', label: 'Issue', icon: React.createElement(OrderIssue3DIcon, { size: 16 }), bg: '#008069', text: '#ffffff', border: '#006D59' },
  { id: 'PRODUCT_ENQUIRY', label: 'Enquiry', icon: React.createElement(ProductEnquiry3DIcon, { size: 16 }), bg: '#2563eb', text: '#ffffff', border: '#1d4ed8' },
  { id: 'SUBSCRIPTION', label: 'Subscription', icon: React.createElement(SubscriptionCategory3DIcon, { size: 16 }), bg: '#7c3aed', text: '#ffffff', border: '#6d28d9' },
  { id: 'TECHNICAL_SUPPORT', label: 'Tech Help', icon: React.createElement(TechSupport3DIcon, { size: 16 }), bg: '#475569', text: '#ffffff', border: '#334155' },
];

export interface CustomerTicketActionBarProps {
  onOpenOpCard: (prefill?: Partial<CreateCustomerTicketInput>) => void;
  disabled?: boolean;
  subscriptionOnly?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export interface CustomerTicketActionBarViewProps {
  onTriggerAction: (category: CustomerTicketCategory) => void;
  disabled?: boolean;
  subscriptionOnly?: boolean;
  className?: string;
  style?: React.CSSProperties;
}
