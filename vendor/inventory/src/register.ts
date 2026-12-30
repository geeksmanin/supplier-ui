import React from 'react';
import { UIRegistry, WMS3DIcon, Inventory3DIcon, StockLedger3DIcon } from '@geeksman/core-ui';
const lazyComp = (loader: () => Promise<Record<string, any>>, name: string) =>
  React.lazy(() => loader().catch(() => loader()).then((m) => ({ default: m[name] as React.ComponentType<any> })));

const SupplierList = lazyComp(() => import('@geeksman/contacts'), 'SupplierList');
const BatchesList = lazyComp(() => import('./components/BatchesList'), 'BatchesList');
const LedgerList = lazyComp(() => import('./components/LedgerList'), 'LedgerList');
const GRNList = lazyComp(() => import('./components/GRNList'), 'GRNList');
const GRNCreatePage = lazyComp(() => import('./components/GRNCreatePage'), 'GRNCreatePage');
const GRNItemsPage = lazyComp(() => import('./components/GRNItemsPage'), 'GRNItemsPage');
const HubInventoryList = lazyComp(() => import('./components/HubInventoryList'), 'HubInventoryList');
const LocationInventoryList = lazyComp(() => import('./components/LocationInventoryList'), 'LocationInventoryList');
const ItemList = lazyComp(() => import('./components/ItemList'), 'ItemList');
const ItemFormPage = lazyComp(() => import('./components/ItemFormPage'), 'ItemFormPage');
const InventoryOrderList = lazyComp(() => import('./components/InventoryOrderList'), 'InventoryOrderList');
const InventoryOrderFormPage = lazyComp(() => import('./components/InventoryOrderFormPage'), 'InventoryOrderFormPage');
const WarehouseHub = lazyComp(() => import('./components/WarehouseHub'), 'WarehouseHub');
const WarehouseSettingsPage = lazyComp(() => import('./components/WarehouseSettingsPage'), 'WarehouseSettingsPage');
const SerialPassportView = lazyComp(() => import('./components/SerialPassportView'), 'SerialPassportView');
const PutawayPage = lazyComp(() => import('./components/PutawayPage'), 'PutawayPage');
const StockLedgerView = lazyComp(() => import('./components/StockLedgerView'), 'StockLedgerView');
const ItemSlottingPage = lazyComp(() => import('./components/ItemSlotting'), 'ItemSlottingPage');
import { initInventoryStockQueue } from './utils/inventoryStockQueue';

export function registerInventoryModule() {
  // Initialize the event-driven inventory stock & batch queue
  initInventoryStockQueue();

  UIRegistry.registerRoute({
    path: '/catalogue/slotting',
    title: 'Item Slotting',
    element: React.createElement(ItemSlottingPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/inventory/slotting',
    title: 'Item Slotting',
    element: React.createElement(ItemSlottingPage),
    isProtected: true,
  });
  UIRegistry.registerRoute({
    path: '/inventory-serial-passport',
    title: 'Serial Unit Passport',
    element: React.createElement(SerialPassportView),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-putaway',
    title: 'Dock Putaway',
    element: React.createElement(PutawayPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/warehouse',
    title: 'Warehouse Hub',
    element: React.createElement(WarehouseHub),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/warehouse/settings',
    title: 'Warehouse Settings',
    element: React.createElement(WarehouseSettingsPage),
    isProtected: true
  });
  UIRegistry.registerRoute({
    path: '/inventory-items',
    element: React.createElement(ItemList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-items/new',
    element: React.createElement(ItemFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-batches',
    element: React.createElement(BatchesList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory/stock-ledgers',
    title: 'Stock Ledgers & Summaries',
    element: React.createElement(StockLedgerView),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-ledger',
    title: 'Stock Ledgers & Summaries',
    element: React.createElement(StockLedgerView),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-grn',
    element: React.createElement(GRNList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory/grns',
    element: React.createElement(GRNList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-grn/new',
    element: React.createElement(GRNCreatePage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory/grns/new',
    element: React.createElement(GRNCreatePage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-grn/:id',
    element: React.createElement(GRNItemsPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory/grns/:id',
    element: React.createElement(GRNItemsPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-hub',
    element: React.createElement(HubInventoryList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-location',
    element: React.createElement(LocationInventoryList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-orders',
    element: React.createElement(InventoryOrderList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-orders/new',
    element: React.createElement(InventoryOrderFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/inventory-suppliers',
    element: React.createElement(SupplierList),
    isProtected: true
  });

  // Unified Warehouse & Inventory Top-Level Navigation Item
  UIRegistry.registerNavItem({
    id: 'inventory-main',
    label: 'Warehouse & Inventory',
    path: '/inventory-ledger',
    icon: React.createElement(Inventory3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Stock & Logistics'
  });

  // ==========================================
  // 1. Lots, Batches & Serial Tracking (parentId: 'inventory-main')
  // ==========================================

  UIRegistry.registerNavItem({
    id: 'inventory-batches-nav',
    label: 'Lots & Batches',
    path: '/inventory-batches',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('path', { d: 'M12 2L2 7l10 5 10-5-10-5z' }),
      React.createElement('path', { d: 'M2 17l10 5 10-5' }),
      React.createElement('path', { d: 'M2 12l10 5 10-5' })
    ),
    section: 'extended',
    parentId: 'inventory-main'
  });

  UIRegistry.registerNavItem({
    id: 'inventory-serial-passport-nav',
    label: 'Serial Passports',
    path: '/inventory-serial-passport',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('rect', { x: '3', y: '4', width: '18', height: '16', rx: '2' }),
      React.createElement('line', { x1: '7', y1: '8', x2: '7', y2: '16' }),
      React.createElement('line', { x1: '10', y1: '8', x2: '10', y2: '12' }),
      React.createElement('line', { x1: '14', y1: '8', x2: '14', y2: '16' }),
      React.createElement('line', { x1: '17', y1: '8', x2: '17', y2: '12' })
    ),
    section: 'extended',
    parentId: 'inventory-main'
  });

  UIRegistry.registerNavItem({
    id: 'inventory-hub-nav',
    label: 'Stock Balances / Hub',
    path: '/inventory-hub',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('path', { d: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }),
      React.createElement('polyline', { points: '9 22 9 12 15 12 15 22' })
    ),
    section: 'extended',
    parentId: 'inventory-main'
  });

  UIRegistry.registerNavItem({
    id: 'inventory-location-nav',
    label: 'Storage Bins',
    path: '/inventory-location',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('path', { d: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z' }),
      React.createElement('circle', { cx: '12', cy: '10', r: '3' })
    ),
    section: 'extended',
    parentId: 'inventory-main'
  });

  // ==========================================
  // 2. Warehouse Operations (parentId: 'inventory-main')
  // ==========================================
  UIRegistry.registerNavItem({
    id: 'warehouse-hub-nav',
    label: 'Operations Hub',
    path: '/warehouse',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('path', { d: 'm7.5 4.27 9 5.15' }),
      React.createElement('path', { d: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z' }),
      React.createElement('path', { d: 'm3.3 7 8.7 5 8.7-5' }),
      React.createElement('path', { d: 'M12 22V12' })
    ),
    section: 'extended',
    parentId: 'inventory-main'
  });

  UIRegistry.registerNavItem({
    id: 'inventory-putaway-nav',
    label: 'Dock Putaway',
    path: '/inventory-putaway',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('polyline', { points: '8 17 12 21 16 17' }),
      React.createElement('line', { x1: '12', y1: '12', x2: '12', y2: '21' }),
      React.createElement('path', { d: 'M20.88 18.09A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.29' })
    ),
    section: 'extended',
    parentId: 'inventory-main'
  });

  UIRegistry.registerNavItem({
    id: 'inventory-orders-nav',
    label: 'Orders & Fulfillment',
    path: '/inventory-orders',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('path', { d: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z' }),
      React.createElement('line', { x1: '3', y1: '6', x2: '21', y2: '6' }),
      React.createElement('path', { d: 'M16 10a4 4 0 0 1-8 0' })
    ),
    section: 'extended',
    parentId: 'inventory-main'
  });

  // ==========================================
  // 3. Audits & Accounting (parentId: 'inventory-main')
  // ==========================================
  UIRegistry.registerNavItem({
    id: 'inventory-ledger-nav',
    label: 'Stock Ledgers',
    path: '/inventory-ledger',
    icon: React.createElement(StockLedger3DIcon, { size: 16 }),
    section: 'extended',
    parentId: 'inventory-main'
  });

  UIRegistry.registerNavItem({
    id: 'warehouse-settings-nav',
    label: 'Warehouse Settings',
    path: '/warehouse/settings',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10' }),
      React.createElement('path', { d: 'm9 12 2 2 4-4' })
    ),
    section: 'extended',
    parentId: 'inventory-main'
  });

  // ==========================================
  // Global Search Items (Ctrl+K Accessible)
  // ==========================================
  UIRegistry.registerSearchItem({
    id: 'warehouse-hub-search',
    title: 'Warehouse Operations Hub',
    description: 'Inward procurement lifecycle, GRN inspection, and putaway bins',
    category: 'Inventory',
    keywords: ['warehouse', 'inward', 'hub', 'grn', 'qc', 'putaway', 'bins', 'logistics', 'security', 'operations'],
    action: (navigate) => navigate('/warehouse')
  });

  UIRegistry.registerSearchItem({
    id: 'warehouse-settings-search',
    title: 'Warehouse Policies & Verification Settings',
    description: 'Configure mandatory camera proof for GRN damage proof, and auto stock ledger posting',
    category: 'Settings',
    keywords: ['warehouse settings', 'photo policy', 'mandatory camera', 'damaged photos', 'grn policy', 'auto post'],
    action: (navigate) => navigate('/warehouse/settings')
  });

  UIRegistry.registerSearchItem({
    id: 'inventory-serial-passport-search',
    title: 'Serial Unit Passport & Custody Timeline',
    description: 'Track lifetime barcode provenance, warehouse hops, condition, and ownership history',
    category: 'Inventory',
    keywords: ['serial', 'passport', 'custody', 'barcode', 'timeline', 'provenance', 'imei', 'hops', 'history', 'serial unit'],
    action: (navigate) => navigate('/inventory-serial-passport')
  });

  UIRegistry.registerSearchItem({
    id: 'inventory-putaway-search',
    title: 'Dock Putaway & Storage Shelving',
    description: 'Shelve inspected goods from dock staging queues to warehouse storage racks and bins',
    category: 'Inventory',
    keywords: ['putaway', 'dock', 'shelve', 'rack', 'bin', 'stage', 'staged stock', 'warehouse'],
    action: (navigate) => navigate('/inventory-putaway')
  });

  UIRegistry.registerSearchItem({
    id: 'inventory-batches-search',
    title: 'Lots & Batches',
    description: 'Track manufactured batches, lot numbers, and FEFO expiration dates',
    category: 'Inventory',
    keywords: ['batches', 'lots', 'fefo', 'expiry', 'manufacture date', 'shelf life'],
    action: (navigate) => navigate('/inventory-batches')
  });

  UIRegistry.registerSearchItem({
    id: 'inventory-ledger-search',
    title: 'Stock Ledgers & Double-Entry Balance',
    description: 'View immutable double-entry stock transactions, ledger balances, and valuation audits',
    category: 'Inventory',
    keywords: ['stock ledger', 'ledger', 'audit', 'inventory valuation', 'double entry', 'stock movement'],
    action: (navigate) => navigate('/inventory-ledger')
  });

  UIRegistry.registerSearchItem({
    id: 'inventory-hub-search',
    title: 'Stock Balances / Hub Inventory',
    description: 'Real-time aggregated warehouse balances, reserved stock, and available inventory',
    category: 'Inventory',
    keywords: ['hub', 'balances', 'stock balance', 'available stock', 'on hand', 'reserved stock'],
    action: (navigate) => navigate('/inventory-hub')
  });

  UIRegistry.registerSearchItem({
    id: 'inventory-location-search',
    title: 'Storage Bins & Locations',
    description: 'Manage warehouse bins, aisles, racks, and location-specific stock allocations',
    category: 'Inventory',
    keywords: ['bins', 'locations', 'storage', 'racks', 'aisles', 'zones', 'shelf'],
    action: (navigate) => navigate('/inventory-location')
  });

  UIRegistry.registerSearchItem({
    id: 'inventory-orders-search',
    title: 'Orders & Fulfillment',
    description: 'Manage internal inventory transfers, material requisitions, and warehouse dispatch orders',
    category: 'Inventory',
    keywords: ['orders', 'fulfillment', 'transfer orders', 'dispatch', 'material request', 'requisition'],
    action: (navigate) => navigate('/inventory-orders')
  });

  UIRegistry.registerSearchItem({
    id: 'inventory-new-order-search',
    title: '+ Create Inventory Order',
    description: 'Create a new internal transfer or fulfillment order across warehouses',
    category: 'Inventory',
    keywords: ['create order', 'new transfer', 'dispatch order', 'internal order'],
    action: (navigate) => navigate('/inventory-orders/new')
  });

  UIRegistry.registerSearchItem({
    id: 'inventory-stock-ledgers-search',
    title: 'Stock Ledgers & Summaries',
    description: 'Double-entry stock ledgers, location balances, vendor & customer accounts, and voucher posting',
    category: 'Inventory',
    keywords: ['stock', 'ledger', 'balance', 'summaries', 'warehouse', 'statement', 'vouchers', 'serials', 'batches'],
    action: (navigate) => navigate('/inventory/stock-ledgers')
  });
}


