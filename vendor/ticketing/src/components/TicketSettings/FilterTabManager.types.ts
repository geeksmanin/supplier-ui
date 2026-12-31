import React from 'react';
import type { FilterTab, QueryType } from '../../types/ticket';

export const REFERENCE_TYPE_OPTIONS = [
  { value: 'general', label: 'General / Manual (general)' },
  { value: 'support_chat', label: 'Support Chat (support_chat)' },
  { value: 'support_ticket', label: 'Support Ticket (support_ticket)' },
  { value: 'order_chat', label: 'Sales Order Chat (order_chat)' },
  { value: 'enquiry', label: 'Enquiry (enquiry)' },
  { value: 'purchase_order', label: 'Purchase Order (purchase_order)' },
  { value: 'sales_order', label: 'Sales Order Ref (sales_order)' },
  { value: 'order', label: 'Order Ref (order)' },
  { value: 'quotation', label: 'Quotation (quotation)' },
  { value: 'sales_quotation', label: 'Sales Quotation (sales_quotation)' },
  { value: 'sales_enquiry', label: 'Sales Enquiry Ref (sales_enquiry)' },
  { value: 'purchase_requisition', label: 'Purchase Requisition (purchase_requisition)' },
  { value: 'rfq', label: 'RFQ (rfq)' },
  { value: 'subscription', label: 'Subscription (subscription)' },
  { value: 'lead', label: 'Lead / CRM (lead)' },
  { value: 'customer', label: 'Customer (customer)' },
];

export interface FilterTabManagerProps {
  tabs: FilterTab[];
  queryTypes: QueryType[];
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  showModal: boolean;
  setShowModal: (val: boolean) => void;
  editingTab: FilterTab | null;
  name: string;
  setName: (val: string) => void;
  slug: string;
  setSlug: (val: string) => void;
  color: string;
  setColor: (val: string) => void;
  selectedQueryTypeIds: string[];
  setSelectedQueryTypeIds: React.Dispatch<React.SetStateAction<string[]>>;
  selectedReferenceTypes: string[];
  setSelectedReferenceTypes: React.Dispatch<React.SetStateAction<string[]>>;
  sortOrder: number;
  setSortOrder: (val: number) => void;
  isActive: boolean;
  setIsActive: (val: boolean) => void;
  saving: boolean;
  deleteId: string | null;
  setDeleteId: (id: string | null) => void;
  handleOpenCreate: () => void;
  handleOpenEdit: (tab: FilterTab) => void;
  handleSave: (e: React.FormEvent) => Promise<void>;
  handleDelete: (id: string) => Promise<void>;
  COLOR_PRESETS: Array<{ label: string; value: string }>;
}
