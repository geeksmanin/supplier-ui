import React from 'react';
import { UIRegistry, PurchaseOrder3DIcon, Invoices3DIcon, Settings3DIcon } from '@geeksman/core-ui';
const lazyComp = (loader: () => Promise<Record<string, any>>, name: string) =>
  React.lazy(() => loader().catch(() => loader()).then((m) => ({ default: m[name] as React.ComponentType<any> })));

const PurchaseOrderList = lazyComp(() => import('./components/orders'), 'PurchaseOrderList');
const PurchaseOrderFormPage = lazyComp(() => import('./components/orders'), 'PurchaseOrderFormPage');
const PurchaseOrderFastFormPage = lazyComp(() => import('./components/orders'), 'PurchaseOrderFastFormPage');
const PurchaseInvoiceList = lazyComp(() => import('./components/invoices'), 'PurchaseInvoiceList');
const PurchaseInvoiceFastFormPage = lazyComp(() => import('./components/invoices'), 'PurchaseInvoiceFastFormPage');
const PurchaseInvoiceFastFormPageDesktop = lazyComp(() => import('./components/invoices'), 'PurchaseInvoiceFastFormPageDesktop');
const PurchaseInvoiceViewPage = lazyComp(() => import('./components/invoices'), 'PurchaseInvoiceViewPage');
const MaxxPurchaseOrderImportPage = lazyComp(() => import('./components/import/MaxxPurchaseOrderImportPage'), 'MaxxPurchaseOrderImportPage');
const PurchaseAgentView = lazyComp(() => import('./components/agent/PurchaseAgentView'), 'PurchaseAgentView');
const PurchaseOrderAgentView = lazyComp(() => import('./components/agent/orders/PurchaseOrderAgentView'), 'PurchaseOrderAgentView');
const PurchaseInvoiceAgentView = lazyComp(() => import('./components/agent/invoices/PurchaseInvoiceAgentView'), 'PurchaseInvoiceAgentView');
const PurchaseSettingsPage = lazyComp(() => import('./components/settings/PurchaseSettingsPage'), 'PurchaseSettingsPage');

export function registerPurchaseModule() {
  // Purchase Order Routes
  UIRegistry.registerRoute({
    path: '/purchase-orders/import',
    element: React.createElement(MaxxPurchaseOrderImportPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/purchase-orders/new',
    element: React.createElement(PurchaseOrderFastFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/purchase-orders/:id/edit',
    element: React.createElement(PurchaseOrderFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/purchase-orders/:id',
    element: React.createElement(PurchaseOrderFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/purchase-orders',
    element: React.createElement(PurchaseOrderList),
    isProtected: true
  });

  // Dedicated Purchase Order Agent Desk Route
  UIRegistry.registerRoute({
    path: '/purchase/orders',
    element: React.createElement(PurchaseOrderAgentView),
    isProtected: true
  });

  // Purchase Invoice Routes
  UIRegistry.registerRoute({
    path: '/purchase-invoices/new',
    element: React.createElement(PurchaseInvoiceFastFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/purchase-invoices/:id/edit',
    element: React.createElement(PurchaseInvoiceFastFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/purchase-invoices/:id',
    element: React.createElement(PurchaseInvoiceViewPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/purchase-invoices',
    element: React.createElement(PurchaseInvoiceList),
    isProtected: true
  });

  // Dedicated Purchase Invoice Agent Desk Route
  UIRegistry.registerRoute({
    path: '/purchase/invoices',
    element: React.createElement(PurchaseInvoiceAgentView),
    isProtected: true
  });

  // Unified Purchase Agent Desk Routes (Issue #65 & Issue #78)
  UIRegistry.registerRoute({
    path: '/purchase/agent',
    element: React.createElement(PurchaseAgentView),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/purchase/desk',
    element: React.createElement(PurchaseAgentView),
    isProtected: true
  });

  // Purchase Settings Route (Issue #152 / posIssueTracker#9)
  UIRegistry.registerRoute({
    path: '/purchase/settings',
    element: React.createElement(PurchaseSettingsPage),
    isProtected: true
  });

  // Main Dashboard Navigation (Renamed from 'Purchase Orders' to 'Purchase')
  UIRegistry.registerNavItem({
    id: 'purchaseorder-main',
    label: 'Purchase',
    path: '/purchase-orders',
    icon: React.createElement(PurchaseOrder3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Procurement & Bills'
  });

  // Subnav: Purchase Orders
  UIRegistry.registerNavItem({
    id: 'purchaseorder-list-sub',
    label: 'Purchase Orders',
    path: '/purchase-orders',
    icon: React.createElement(PurchaseOrder3DIcon),
    section: 'extended',
    parentId: 'purchaseorder-main',
  });

  // Subnav: Purchase Invoices
  UIRegistry.registerNavItem({
    id: 'purchaseinvoice-list-sub',
    label: 'Purchase Invoices',
    path: '/purchase-invoices',
    icon: React.createElement(Invoices3DIcon),
    section: 'extended',
    parentId: 'purchaseorder-main',
  });

  // Subnav: Purchase Settings (Issue #152 / posIssueTracker#9)
  UIRegistry.registerNavItem({
    id: 'purchase-settings-sub',
    label: 'Purchase Settings',
    path: '/purchase/settings',
    icon: React.createElement(Settings3DIcon),
    section: 'extended',
    parentId: 'purchaseorder-main',
  });


  // Search Items
  UIRegistry.registerSearchItem({
    id: 'search-purchase-orders',
    title: 'Purchase Orders',
    description: 'Manage procurement purchase orders and supplier intakes',
    category: 'Procurement',
    action: (navigate: (path: string) => void) => navigate('/purchase-orders')
  });

  UIRegistry.registerSearchItem({
    id: 'search-create-purchase-order',
    title: 'New Purchase Order',
    description: 'Issue a new supplier purchase order with fast voucher entry',
    category: 'Actions',
    keywords: ['new purchase order', 'create purchase order', 'add po', 'issue po', 'po form', 'purchase order/new'],
    action: (navigate: (path: string) => void) => navigate('/purchase-orders/new')
  });

  UIRegistry.registerSearchItem({
    id: 'search-purchase-order-desk',
    title: 'Purchase Orders Desk',
    description: 'Smart procurement desk, fast PO entry, activity timeline, and auto-stock inwarding',
    category: 'Procurement',
    keywords: ['purchase order agent', 'orders desk', 'fast po', 'order stream', 'quick po desk'],
    action: (navigate: (path: string) => void) => navigate('/purchase/orders')
  });

  UIRegistry.registerSearchItem({
    id: 'search-purchase-invoices',
    title: 'Purchase Invoices',
    description: 'Manage supplier bills, intake invoices, and trade commitments',
    category: 'Procurement',
    action: (navigate: (path: string) => void) => navigate('/purchase-invoices')
  });

  UIRegistry.registerSearchItem({
    id: 'search-create-purchase-invoice',
    title: 'New Purchase Invoice',
    description: 'Issue a new supplier purchase invoice using fast voucher entry',
    category: 'Actions',
    keywords: ['new purchase invoice', 'create purchase invoice', 'supplier bill', 'add invoice', 'purchase invoice/new'],
    action: (navigate: (path: string) => void) => navigate('/purchase-invoices/new')
  });

  UIRegistry.registerSearchItem({
    id: 'search-purchase-invoice-desk',
    title: 'Purchase Invoices Desk',
    description: 'Smart supplier bills desk, fast voucher entry, activity timeline, and payment matching',
    category: 'Procurement',
    keywords: ['purchase invoice agent', 'invoices desk', 'fast bill', 'invoice stream', 'quick bill desk'],
    action: (navigate: (path: string) => void) => navigate('/purchase/invoices')
  });

  UIRegistry.registerSearchItem({
    id: 'search-import-purchase-orders',
    title: 'Import Maxx Purchase Order',
    description: 'Bulk import Maxx purchase orders and line items from Excel',
    category: 'Actions',
    keywords: ['import purchase orders', 'import po', 'bulk purchase order', 'excel po import', 'maxx po import', 'maxx purchase order'],
    action: (navigate: (path: string) => void) => navigate('/purchase-orders/import')
  });

  UIRegistry.registerSearchItem({
    id: 'search-purchase-agent-desk',
    title: 'Procurement Desk (All)',
    description: 'Unified smart procurement desk for purchase orders and supplier bills',
    category: 'Procurement',
    keywords: ['purchase agent', 'procurement desk', 'fast purchase', 'purchase stream', 'quick purchase desk'],
    action: (navigate: (path: string) => void) => navigate('/purchase/desk')
  });

  // Purchase Settings Search Item (Issue #152 / posIssueTracker#9)
  UIRegistry.registerSearchItem({
    id: 'search-purchase-settings',
    title: 'Purchase Settings',
    description: 'Configure procurement policies, auto-inwarding rules, payment defaults, and desk preferences',
    category: 'Settings',
    keywords: ['purchase settings', 'procurement config', 'auto inward', 'purchase policy', 'stock inwarding', 'purchase preferences'],
    action: (navigate: (path: string) => void) => navigate('/purchase/settings')
  });
}
export const registerPurchaseOrderModule = registerPurchaseModule;
