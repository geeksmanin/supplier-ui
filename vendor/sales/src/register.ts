import React from 'react';
import { 
  UIRegistry, 
  Sales3DIcon, 
  Quotation3DIcon, 
  Orders3DIcon, 
  Challan3DIcon, 
  Invoices3DIcon, 
  Subscription3DIcon, 
  Settings3DIcon,
  CRM3DIcon 
} from '@geeksman/core-ui';
const lazyComp = (loader: () => Promise<Record<string, any>>, name: string) =>
  React.lazy(() => loader().then((m) => ({ default: m[name] as React.ComponentType<any> })));

const EnquiryList = lazyComp(() => import('./components/EnquiryList'), 'EnquiryList');
const EnquiryFormPage = lazyComp(() => import('./components/EnquiryFormPage'), 'EnquiryFormPage');
const QuotationList = lazyComp(() => import('./components/QuotationList'), 'QuotationList');
const QuotationFormPage = lazyComp(() => import('./components/QuotationFormPage'), 'QuotationFormPage');
const SalesOrderList = lazyComp(() => import('./components/SalesOrderList'), 'SalesOrderList');
const SalesOrderFormPage = lazyComp(() => import('./components/SalesOrderFormPage'), 'SalesOrderFormPage');
const SalesChallanList = lazyComp(() => import('./components/SalesChallanList'), 'SalesChallanList');
const SalesChallanFormPage = lazyComp(() => import('./components/SalesChallanFormPage'), 'SalesChallanFormPage');
const SalesInvoiceList = lazyComp(() => import('./components/SalesInvoiceList'), 'SalesInvoiceList');
const SalesInvoiceFormPage = lazyComp(() => import('./components/SalesInvoiceFormPage'), 'SalesInvoiceFormPage');
const LeadsPipeline = lazyComp(() => import('./components/LeadsPipeline'), 'LeadsPipeline');
const LeadDetail = lazyComp(() => import('./components/LeadDetail'), 'LeadDetail');
const LeadFormPage = lazyComp(() => import('./components/LeadFormPage'), 'LeadFormPage');
const Subscriptions = lazyComp(() => import('./components/Subscriptions'), 'Subscriptions');
const SubscriptionForm = lazyComp(() => import('./components/SubscriptionForm'), 'SubscriptionForm');
const SubscriptionViewPage = lazyComp(() => import('./components/SubscriptionViewPage'), 'SubscriptionViewPage');
const SalesSettings = lazyComp(() => import('./components/SalesSettings'), 'SalesSettings');
const SalespersonPerformancePage = lazyComp(() => import('./components/SalespersonPerformancePage'), 'SalespersonPerformancePage');
import { fetchSalesOrdersList } from './hooks/useSalesOrders';
import { fetchSalesInvoicesList } from './hooks/useSalesInvoices';
import { fetchSalesChallansList } from './hooks/useSalesChallans';
import { fetchSubscriptionsList, extractSubscriptionsArray } from './hooks/useSubscription';

export function registerSalesPartyDataBridge() {
  UIRegistry.registerPartyDataBridge({
    fetchSubscriptions: async (orgId: string) => {
      const body = await fetchSubscriptionsList({ customer_id: orgId, limit: 100 });
      return extractSubscriptionsArray(body);
    },
    fetchSalesOrders: async (orgId: string, params?: any) => {
      const body = await fetchSalesOrdersList({ customer_id: orgId, ...params });
      return body?.data || body || [];
    },
    fetchSalesInvoices: async (orgId: string, params?: any) => {
      const body = await fetchSalesInvoicesList({ customer_id: orgId, ...params });
      return body?.data || body || [];
    },
    fetchSalesChallans: async (orgId: string, params?: any) => {
      const body = await fetchSalesChallansList({ customer_id: orgId, ...params });
      return body?.data || body || [];
    },
  });
}

export function registerSalesOrderModule() {
  registerSalesPartyDataBridge();
  // 1. Register Routes for each document type
  UIRegistry.registerRoute({
    path: '/sales-settings',
    element: React.createElement(SalesSettings),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/settings',
    element: React.createElement(SalesSettings),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-challans/new',
    element: React.createElement(SalesChallanFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/challans/new',
    element: React.createElement(SalesChallanFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-challans/:id/edit',
    element: React.createElement(SalesChallanFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/challans/:id/edit',
    element: React.createElement(SalesChallanFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-challans/:id',
    element: React.createElement(SalesChallanFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/challans/:id',
    element: React.createElement(SalesChallanFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-challans',
    element: React.createElement(SalesChallanList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/challans',
    element: React.createElement(SalesChallanList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-orders/new',
    element: React.createElement(SalesOrderFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/orders/new',
    element: React.createElement(SalesOrderFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-orders/:id/edit',
    element: React.createElement(SalesOrderFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/orders/:id/edit',
    element: React.createElement(SalesOrderFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-orders/:id',
    element: React.createElement(SalesOrderFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/orders/:id',
    element: React.createElement(SalesOrderFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-enquiries/new',
    element: React.createElement(EnquiryFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/enquiries/new',
    element: React.createElement(EnquiryFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/enquiries/new',
    element: React.createElement(EnquiryFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-enquiries/:id/edit',
    element: React.createElement(EnquiryFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/enquiries/:id/edit',
    element: React.createElement(EnquiryFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/enquiries/:id/edit',
    element: React.createElement(EnquiryFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-enquiries',
    element: React.createElement(EnquiryList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/enquiries',
    element: React.createElement(EnquiryList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/enquiries',
    element: React.createElement(EnquiryList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-quotations/new',
    element: React.createElement(QuotationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/quotations/new',
    element: React.createElement(QuotationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/quotations/new',
    element: React.createElement(QuotationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-quotations/:id/edit',
    element: React.createElement(QuotationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/quotations/:id/edit',
    element: React.createElement(QuotationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/quotations/:id/edit',
    element: React.createElement(QuotationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-quotations/:id',
    element: React.createElement(QuotationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/quotations/:id',
    element: React.createElement(QuotationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/quotations/:id',
    element: React.createElement(QuotationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-quotations',
    element: React.createElement(QuotationList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/quotations',
    element: React.createElement(QuotationList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-orders',
    element: React.createElement(SalesOrderList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-challans',
    element: React.createElement(SalesChallanList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-invoices/new',
    element: React.createElement(SalesInvoiceFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/invoices/new',
    element: React.createElement(SalesInvoiceFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-invoices/:id/edit',
    element: React.createElement(SalesInvoiceFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/invoices/:id/edit',
    element: React.createElement(SalesInvoiceFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-invoices/:id',
    element: React.createElement(SalesInvoiceFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/invoices/:id',
    element: React.createElement(SalesInvoiceFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-invoices',
    element: React.createElement(SalesInvoiceList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales/invoices',
    element: React.createElement(SalesInvoiceList),
    isProtected: true
  });

	UIRegistry.registerRoute({
    path: '/sales-leads',
    element: React.createElement(LeadsPipeline),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-leads/new',
    element: React.createElement(LeadFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-leads/:id/edit',
    element: React.createElement(LeadFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/sales-leads/:id',
    element: React.createElement(LeadDetail),
    isProtected: true
  });

  // /crm/leads route aliases
  UIRegistry.registerRoute({
    path: '/crm/leads',
    element: React.createElement(LeadsPipeline),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/crm/leads/new',
    element: React.createElement(LeadFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/crm/leads/:id/edit',
    element: React.createElement(LeadFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/crm/leads/:id',
    element: React.createElement(LeadDetail),
    isProtected: true
  });

  // /leads route aliases
  UIRegistry.registerRoute({
    path: '/leads',
    element: React.createElement(LeadsPipeline),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/leads/new',
    element: React.createElement(LeadFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/leads/:id/edit',
    element: React.createElement(LeadFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/leads/:id',
    element: React.createElement(LeadDetail),
    isProtected: true
  });

  // Fallback route for '/sales'
  UIRegistry.registerRoute({
    path: '/sales',
    element: React.createElement(EnquiryList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/subscriptions',
    element: React.createElement(Subscriptions),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/subscriptions/new',
    element: React.createElement(SubscriptionForm),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/subscriptions/:id/edit',
    element: React.createElement(SubscriptionForm),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/subscriptions/:id',
    element: React.createElement(SubscriptionViewPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/subscriptions/:id/view',
    element: React.createElement(SubscriptionViewPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/salesperson-performance',
    element: React.createElement(SalespersonPerformancePage),
    isProtected: true
  });

  // 2. Register main navigation menu item for Sales
  UIRegistry.registerNavItem({
    id: 'sales-main',
    label: 'Sales',
    path: '/sales-quotations',
    icon: React.createElement(Sales3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Sales Documents'
  });

  // 3. Register extended navigation items (subnavigation with 3D Icons)

  UIRegistry.registerNavItem({
    id: 'sales-quotations-nav',
    label: 'Quotations',
    path: '/sales-quotations',
    icon: React.createElement(Quotation3DIcon),
    section: 'extended',
    bgGradient: 'transparent',
    parentId: 'sales-main'
  });

  UIRegistry.registerNavItem({
    id: 'sales-orders-nav',
    label: 'Orders',
    path: '/sales-orders',
    icon: React.createElement(Orders3DIcon),
    section: 'extended',
    bgGradient: 'transparent',
    parentId: 'sales-main'
  });

  UIRegistry.registerNavItem({
    id: 'sales-challans-nav',
    label: 'Challans',
    path: '/sales-challans',
    icon: React.createElement(Challan3DIcon),
    section: 'extended',
    bgGradient: 'transparent',
    parentId: 'sales-main'
  });

  UIRegistry.registerNavItem({
    id: 'sales-invoices-nav',
    label: 'Invoices',
    path: '/sales-invoices',
    icon: React.createElement(Invoices3DIcon),
    section: 'extended',
    bgGradient: 'transparent',
    parentId: 'sales-main'
  });

  UIRegistry.registerNavItem({
    id: 'sales-subscriptions-nav',
    label: 'Subscriptions',
    path: '/subscriptions',
    icon: React.createElement(Subscription3DIcon),
    section: 'extended',
    bgGradient: 'transparent',
    parentId: 'sales-main'
  });

  UIRegistry.registerNavItem({
    id: 'sales-settings-nav',
    label: 'Settings',
    path: '/sales-settings',
    icon: React.createElement(Settings3DIcon),
    section: 'extended',
    bgGradient: 'transparent',
    parentId: 'sales-main'
  });

  UIRegistry.registerNavItem({
    id: 'sales-salesperson-performance-nav',
    label: 'Salesperson Performance',
    path: '/salesperson-performance',
    icon: React.createElement(Sales3DIcon),
    section: 'extended',
    bgGradient: 'transparent',
    parentId: 'sales-main'
  });

  // 4. Register Search & Quick Action Items
  // Quick Actions
  UIRegistry.registerSearchItem({
    id: 'action-sales-new-subscription',
    title: 'New Subscription',
    description: 'Register a new customer subscription license and configure add-on packages',
    category: 'Actions',
    keywords: [
      'new subscription',
      'create subscription',
      'add subscription',
      'register subscription',
      'new license',
      'create license',
      'license key',
      'addon',
      'sub-license',
      'software license',
      'saas license',
      'subscription form'
    ],
    action: (navigate) => navigate('/subscriptions/new')
  });

  UIRegistry.registerSearchItem({
    id: 'action-sales-new-order',
    title: 'New Sales Order',
    description: 'Create a new customer sales order with line items and billing details',
    category: 'Actions',
    keywords: [
      'new sales order',
      'create sales order',
      'new order',
      'create order',
      'sales order form',
      'add sales order',
      'book order'
    ],
    action: (navigate) => navigate('/sales-orders/new')
  });

  UIRegistry.registerSearchItem({
    id: 'action-sales-new-challan',
    title: 'New Sales Challan',
    description: 'Create a new dispatch delivery challan for goods shipment',
    category: 'Actions',
    keywords: [
      'new challan',
      'create challan',
      'new sales challan',
      'create sales challan',
      'delivery challan',
      'dispatch challan',
      'shipment challan'
    ],
    action: (navigate) => navigate('/sales-challans/new')
  });

  UIRegistry.registerSearchItem({
    id: 'action-sales-new-enquiry',
    title: 'New Sales Enquiry',
    description: 'Log and capture a new customer requirement or prospect inquiry',
    category: 'Actions',
    keywords: [
      'new enquiry',
      'create enquiry',
      'new sales enquiry',
      'add enquiry',
      'log enquiry',
      'prospect inquiry',
      'rfq'
    ],
    action: (navigate) => navigate('/sales-enquiries/new')
  });

  UIRegistry.registerSearchItem({
    id: 'action-sales-new-quotation',
    title: 'New Quotation',
    description: 'Generate and send a sales quotation or commercial pricing proposal',
    category: 'Actions',
    keywords: [
      'new quotation',
      'create quotation',
      'new quote',
      'create quote',
      'pricing proposal',
      'generate quote'
    ],
    action: (navigate) => navigate('/sales-quotations/new')
  });

  // Navigation Items under Sales
  UIRegistry.registerSearchItem({
    id: 'search-sales-subscriptions',
    title: 'Subscriptions & Licenses',
    description: 'Manage customer subscription licenses, add-on packages, seats, and expiry dates',
    category: 'Sales',
    keywords: [
      'subscriptions',
      'subscription',
      'licenses',
      'license key',
      'license management',
      'active subscriptions',
      'expirations',
      'renewals',
      'seats',
      'addons'
    ],
    action: (navigate) => navigate('/subscriptions')
  });

  UIRegistry.registerSearchItem({
    id: 'search-sales-orders',
    title: 'Sales Orders',
    description: 'Manage customer sales orders and order fulfillment lifecycle',
    category: 'Sales',
    keywords: ['orders', 'sales orders', 'order list', 'customer orders'],
    action: (navigate) => navigate('/sales-orders')
  });

  UIRegistry.registerSearchItem({
    id: 'search-sales-enquiries',
    title: 'Enquiries',
    description: 'Manage sales enquiries and prospect lead requests',
    category: 'Sales',
    keywords: ['enquiries', 'enquiry', 'sales', 'prospects', 'inbound'],
    action: (navigate) => navigate('/sales-enquiries')
  });

  UIRegistry.registerSearchItem({
    id: 'search-sales-quotations',
    title: 'Quotations',
    description: 'Manage sales quotations, estimates, and pricing proposals',
    category: 'Sales',
    keywords: ['quotations', 'quotation', 'sales', 'quotes', 'estimates', 'pricing'],
    action: (navigate) => navigate('/sales-quotations')
  });

  UIRegistry.registerSearchItem({
    id: 'search-sales-quotations-create',
    title: '+ Create Quotation',
    description: 'Generate and create a new commercial sales quotation or pricing estimate',
    category: 'Sales',
    keywords: ['create quotation', 'new quotation', 'add quotation', 'sales quote', 'pricing proposal', 'estimate'],
    action: (navigate) => navigate('/sales-quotations/new')
  });

  UIRegistry.registerSearchItem({
    id: 'search-sales-leads',
    title: 'Leads Pipeline',
    description: 'Track potential customers and business opportunities across pipeline stages',
    category: 'Sales',
    keywords: ['leads', 'leads pipeline', 'crm', 'opportunities', 'prospects', 'funnel'],
    action: (navigate) => navigate('/sales-leads')
  });

  UIRegistry.registerSearchItem({
    id: 'search-sales-leads-create',
    title: '+ Create Lead',
    description: 'Capture a new CRM sales lead or business deal opportunity',
    category: 'Sales',
    keywords: ['create lead', 'new lead', 'add lead', 'sales prospect', 'opportunity'],
    action: (navigate) => navigate('/sales-leads/new')
  });

  UIRegistry.registerSearchItem({
    id: 'search-sales-challans',
    title: 'Sales Challans',
    description: 'Manage sales delivery challans, dispatches, and shipments',
    category: 'Sales',
    keywords: ['challans', 'delivery', 'sales challans', 'shipment', 'dispatch', 'challan'],
    action: (navigate) => navigate('/sales-challans')
  });

  UIRegistry.registerSearchItem({
    id: 'search-sales-invoices',
    title: 'Sales Invoices',
    description: 'Manage customer sales invoices, accounts receivable, and tax invoices',
    category: 'Sales',
    keywords: ['invoices', 'sales invoices', 'billing', 'invoice', 'tax invoice', 'receivables'],
    action: (navigate) => navigate('/sales-invoices')
  });

  UIRegistry.registerSearchItem({
    id: 'search-sales-invoices-create',
    title: '+ Create Invoice',
    description: 'Create and issue a new customer sales tax invoice',
    category: 'Sales',
    keywords: ['create invoice', 'new invoice', 'add invoice', 'sales invoice', 'tax invoice', 'bill'],
    action: (navigate) => navigate('/sales-invoices/new')
  });
}


