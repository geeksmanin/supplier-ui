export { registerPurchaseModule, registerPurchaseOrderModule } from './register';

// Purchase Orders (Classic & Fast Forms)
export { 
  PurchaseOrderList, 
  PurchaseOrderListDesktop, 
  PurchaseOrderListMobile, 
  PurchaseOrderFormPage, 
  PurchaseOrderFormPageDesktop,
  PurchaseOrderFormPageMobile,
  PurchaseOrderFastFormPage,
  PurchaseOrderFastFormPageDesktop,
  PurchaseOrderFastFormPageMobile,
} from './components/orders';
export type {
  PurchaseOrderFastFormPageProps,
  PurchaseOrderFastFormPageDesktopProps,
  PurchaseOrderFastFormPageMobileProps,
} from './components/orders';
export { MaxxPOImportButton } from './components/MaxxPOImportButton';
export { PurchaseOrderImportPage, MaxxPurchaseOrderImportPage } from './components/import/MaxxPurchaseOrderImportPage';
export type { PurchaseOrderImportPageProps, MaxxPurchaseOrderImportPageProps } from './components/import/MaxxPurchaseOrderImportPage';
export { LineItemDetailsModal } from './components/LineItemDetailsModal';
export type { LineItemDetailsData } from './components/LineItemDetailsModal';

// Purchase Invoices (Classic & Fast Forms)
export { 
  PurchaseInvoiceList, 
  PurchaseInvoiceListDesktop, 
  PurchaseInvoiceListMobile, 
  PurchaseInvoiceFastFormPage,
  PurchaseInvoiceFastFormPageDesktop,
  PurchaseInvoiceFastFormPageMobile,
  PurchaseInvoiceViewPage,
  PurchaseInvoiceViewPageDesktop,
  PurchaseInvoiceViewPageMobile,
  PurchaseInvoiceRowActions 
} from './components/invoices';

// Canonical Hooks
export { usePurchaseOrders, buildCreatePurchaseOrderPayload } from './hooks/usePurchaseOrders';
export type { PurchaseOrder, PurchaseOrderLineItem, CreatePurchaseOrderPayload, BuildPurchaseOrderPayloadParams } from './hooks/usePurchaseOrders';
export { usePurchaseInvoices, buildCreatePurchaseInvoicePayload } from './hooks/usePurchaseInvoices';
export { usePurchaseInvoiceFastForm } from './hooks/usePurchaseInvoiceFastForm';
export { usePurchaseInvoiceView } from './hooks/usePurchaseInvoiceView';
export type { UsePurchaseInvoiceViewReturn, VoucherLedgerTab } from './hooks/usePurchaseInvoiceView';
export type { 
  PurchaseInvoice, 
  PurchaseInvoiceLineItem, 
  CreatePurchaseInvoicePayload, 
  BuildPurchaseInvoicePayloadParams,
  ImmediatePaymentInput,
  RecordPurchasePaymentPayload,
  InvoiceSettlementSummary,
  UnifiedVoucherPosting
} from './hooks/usePurchaseInvoices';
export { usePurchaseAgent } from './hooks/usePurchaseAgent';
export type { PurchaseDocType, PurchaseStatusFilter, PurchaseAgentDoc, PurchaseTimelineEvent } from './hooks/usePurchaseAgent';
export { usePurchaseAgentSettings } from './hooks/usePurchaseAgentSettings';
export type { PurchaseAgentSettings } from './hooks/usePurchaseAgentSettings';

// Separated & Unified Agent Desks (Issue #78)
import './components/agent/PurchaseAgent.css';

// 1. Unified Procurement Desk
export { PurchaseAgentView, PurchaseAgentView as PurchaseInvoiceAgent } from './components/agent/PurchaseAgentView';
export type { PurchaseAgentViewProps } from './components/agent/PurchaseAgentView';
export { PurchaseAgentViewDesktop } from './components/agent/PurchaseAgentView.desktop';
export type { PurchaseAgentViewDesktopProps } from './components/agent/PurchaseAgentView.desktop';
export { PurchaseAgentViewMobile } from './components/agent/PurchaseAgentView.mobile';
export type { PurchaseAgentViewMobileProps } from './components/agent/PurchaseAgentView.mobile';

// 2. Dedicated Purchase Order Agent Desk
export { PurchaseOrderAgentView } from './components/agent/orders/PurchaseOrderAgentView';
export type { PurchaseOrderAgentViewProps } from './components/agent/orders/PurchaseOrderAgentView';
export { PurchaseOrderAgentViewDesktop } from './components/agent/orders/PurchaseOrderAgentView.desktop';
export type { PurchaseOrderAgentViewDesktopProps } from './components/agent/orders/PurchaseOrderAgentView.desktop';
export { PurchaseOrderAgentViewMobile } from './components/agent/orders/PurchaseOrderAgentView.mobile';
export type { PurchaseOrderAgentViewMobileProps } from './components/agent/orders/PurchaseOrderAgentView.mobile';

// 3. Dedicated Purchase Invoice Agent Desk
export { PurchaseInvoiceAgentView } from './components/agent/invoices/PurchaseInvoiceAgentView';
export type { PurchaseInvoiceAgentViewProps } from './components/agent/invoices/PurchaseInvoiceAgentView';
export { PurchaseInvoiceAgentViewDesktop } from './components/agent/invoices/PurchaseInvoiceAgentView.desktop';
export type { PurchaseInvoiceAgentViewDesktopProps } from './components/agent/invoices/PurchaseInvoiceAgentView.desktop';
export { PurchaseInvoiceAgentViewMobile } from './components/agent/invoices/PurchaseInvoiceAgentView.mobile';
export type { PurchaseInvoiceAgentViewMobileProps } from './components/agent/invoices/PurchaseInvoiceAgentView.mobile';
export { InvoiceSettlementAndPostings } from './components/agent/invoices/InvoiceSettlementAndPostings';
export type { InvoiceSettlementAndPostingsProps } from './components/agent/invoices/InvoiceSettlementAndPostings';
export { RecordPaymentModal } from './components/agent/invoices/RecordPaymentModal';
export type { RecordPaymentModalProps } from './components/agent/invoices/RecordPaymentModal';

// WhatsApp Mobile Cards
export { PurchaseDocCardMobile } from './components/agent/PurchaseDocCard.mobile';
export { PurchaseOrderDocCardMobile } from './components/agent/orders/PurchaseOrderDocCard.mobile';
export { PurchaseInvoiceDocCardMobile } from './components/agent/invoices/PurchaseInvoiceDocCard.mobile';
export type { PurchaseDocCardProps } from './components/agent/PurchaseDocCard.types';

// Fast Voucher Entry Cards & Pinned Creator
export { PurchaseAgentPinnedCreator } from './components/agent/PurchaseAgentPinnedCreator';
export type { PurchaseAgentPinnedCreatorProps } from './components/agent/PurchaseAgentPinnedCreator';
export { QuickPurchaseCard } from './components/agent/QuickPurchaseCard';
export type { QuickPurchaseCardProps } from './components/agent/QuickPurchaseCard';
export { QuickPurchaseOrderCard } from './components/agent/orders/QuickPurchaseOrderCard';
export type { QuickPurchaseOrderCardProps } from './components/agent/orders/QuickPurchaseOrderCard';
export { QuickPurchaseInvoiceCard } from './components/agent/invoices/QuickPurchaseInvoiceCard';
export type { QuickPurchaseInvoiceCardProps } from './components/agent/invoices/QuickPurchaseInvoiceCard';
export { QuickPurchaseDeskModal } from './components/agent/QuickPurchaseDeskModal';

// Stream & Settings
export { PurchaseAgentStream } from './components/agent/PurchaseAgentStream';
export { PurchaseAgentStreamCard } from './components/agent/PurchaseAgentStreamCard';
export { PurchaseAgentSettingsDrawer } from './components/agent/settings/PurchaseAgentSettingsDrawer';
export { purchaseAgentDefinition } from './components/agent/purchaseAgentConfig';

// Standalone Purchase Settings Page (Issue #152 / posIssueTracker#9)
export { PurchaseSettingsPage } from './components/settings/PurchaseSettingsPage';
export { PurchaseSettingsPageDesktop } from './components/settings/PurchaseSettingsPage.desktop';
export { PurchaseSettingsPageMobile } from './components/settings/PurchaseSettingsPage.mobile';

// Register operational cards into global agent registry
import { registerOperationalCard } from '@geeksman/core-ui';
import { QuickPurchaseCard } from './components/agent/QuickPurchaseCard';
import { QuickPurchaseOrderCard } from './components/agent/orders/QuickPurchaseOrderCard';
import { QuickPurchaseInvoiceCard } from './components/agent/invoices/QuickPurchaseInvoiceCard';

if (typeof registerOperationalCard === 'function') {
  registerOperationalCard('quick_purchase', QuickPurchaseCard as any);
  registerOperationalCard('quick_purchase_order', QuickPurchaseOrderCard as any);
  registerOperationalCard('quick_purchase_invoice', QuickPurchaseInvoiceCard as any);
  registerOperationalCard('ephemeral_quick_purchase', QuickPurchaseCard as any);
  registerOperationalCard('ephemeral_purchase_operation', QuickPurchaseCard as any);
}
