import React from 'react';
import { UIRegistry, RFQ3DIcon } from '@geeksman/core-ui';
import { RFQList } from './components/RFQList';
import { RFQFormPage } from './components/RFQFormPage';
import { VendorCatalogueComparator } from './components/VendorCatalogueComparator';
import { SupplierProductList } from './components/SupplierProductList';
import { SupplierProductForm } from './components/SupplierProductForm';

export function registerRfqModule() {
  UIRegistry.registerRoute({
    path: '/purchase/supplier-products/new',
    element: React.createElement(SupplierProductForm),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/purchase/supplier-products/:id/edit',
    element: React.createElement(SupplierProductForm),
    isProtected: true
  });
  UIRegistry.registerRoute({
    path: '/rfqs/compare/:id',
    element: React.createElement(VendorCatalogueComparator),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/rfqs/new',
    element: React.createElement(RFQFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/rfqs/:id/edit',
    element: React.createElement(RFQFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/rfqs',
    element: React.createElement(RFQList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/purchase/supplier-products',
    element: React.createElement(SupplierProductList),
    isProtected: true
  });

  UIRegistry.registerNavItem({
    id: 'rfq-main',
    label: 'RFQs',
    path: '/rfqs',
    icon: React.createElement(RFQ3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Request for Quote'
  });

  UIRegistry.registerNavItem({
    id: 'supplier-products-staff',
    label: 'Supplier Products',
    path: '/purchase/supplier-products',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2'
    },
      React.createElement('path', { d: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z' })
    ),
    section: 'extended',
    parentId: 'rfq-main'
  });
}
