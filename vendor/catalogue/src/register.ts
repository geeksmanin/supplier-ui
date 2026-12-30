import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { UIRegistry, Catalogue3DIcon, Masters3DIcon, Product3DIcon, Variant3DIcon, registerDefaultVariantMatrixRenderer } from '@geeksman/core-ui';
const lazyComp = (loader: () => Promise<Record<string, any>>, name: string) =>
  React.lazy(() => loader().catch(() => loader()).then((m) => ({ default: m[name] as React.ComponentType<any> })));

const ProductVariantMatrixModal = lazyComp(() => import('./components/ProductVariantMatrixModal'), 'ProductVariantMatrixModal');
const ProductList = lazyComp(() => import('./components/ProductList/ProductList'), 'ProductList');
const ProductFormPage = lazyComp(() => import('./components/ProductList/ProductFormPage'), 'ProductFormPage');
const ProductDetail = lazyComp(() => import('./components/ProductList/ProductDetail'), 'ProductDetail');
const VariantList = lazyComp(() => import('./components/VariantList/VariantList'), 'VariantList');
const VariantFormPage = lazyComp(() => import('./components/VariantList/VariantFormPage'), 'VariantFormPage');
const VariantDetail = lazyComp(() => import('./components/VariantList/VariantDetail'), 'VariantDetail');
const CategoryList = lazyComp(() => import('./components/CategoryList/CategoryList'), 'CategoryList');
const GroupList = lazyComp(() => import('./components/GroupList/GroupList'), 'GroupList');
const BrandList = lazyComp(() => import('./components/BrandList/BrandList'), 'BrandList');
const CurrencyList = lazyComp(() => import('./components/CurrencyList/CurrencyList'), 'CurrencyList');
const HSNList = lazyComp(() => import('./components/HSNList/HSNList'), 'HSNList');
const CatalogueMastersPage = lazyComp(() => import('./components/CatalogueMastersPage'), 'CatalogueMastersPage');

const ProductListRouteWrapper: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const returnUrl = searchParams.get('returnUrl');
  const highlightedId = searchParams.get('highlightedId');

  React.useEffect(() => {
    if (returnUrl) {
      const decoded = decodeURIComponent(returnUrl);
      const sep = decoded.includes('?') ? '&' : '?';
      const target = highlightedId && highlightedId !== 'new'
        ? `${decoded}${sep}addedProductId=${encodeURIComponent(highlightedId)}&autoRestore=true`
        : decoded;
      navigate(target, { replace: true });
    }
  }, [returnUrl, highlightedId, navigate]);

  if (returnUrl) {
    return null;
  }

  return React.createElement(ProductList);
};

export function registerCatalogueModule() {
  registerDefaultVariantMatrixRenderer((props) =>
    React.createElement(ProductVariantMatrixModal, {
      key: props?.product?.id || props?.product?.product_id || 'default-matrix',
      ...props,
    })
  );

  // 1. Register main routes
  UIRegistry.registerRoute({
    path: '/catalogue-masters',
    element: React.createElement(CatalogueMastersPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/products',
    element: React.createElement(ProductListRouteWrapper),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/products/new',
    element: React.createElement(ProductFormPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/products/:id',
    element: React.createElement(ProductDetail),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/products/:id/edit',
    element: React.createElement(ProductFormPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/variants',
    element: React.createElement(VariantList),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/variants/new',
    element: React.createElement(VariantFormPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/variants/:id',
    element: React.createElement(VariantDetail),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/variants/:id/edit',
    element: React.createElement(VariantFormPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/categories',
    element: React.createElement(CategoryList),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/groups',
    element: React.createElement(GroupList),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/brands',
    element: React.createElement(BrandList),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/currencies',
    element: React.createElement(CurrencyList),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/hsn-masters',
    element: React.createElement(HSNList),
    isProtected: true,
  });

  // 2. Register Navigation Items
  // Parent Main Nav Item
  UIRegistry.registerNavItem({
    id: 'catalogue-main',
    label: 'Catalogue',
    path: '/products', // default click target
    icon: React.createElement(Catalogue3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Product Master',
  });

  // Sub-Navigation under Catalogue
  UIRegistry.registerNavItem({
    id: 'catalogue-products',
    label: 'Products',
    path: '/products',
    icon: React.createElement(Product3DIcon, { size: 18 }),
    section: 'extended',
    parentId: 'catalogue-main',
  });

  UIRegistry.registerNavItem({
    id: 'catalogue-variants',
    label: 'Variants',
    path: '/variants',
    icon: React.createElement(Variant3DIcon, { size: 18 }),
    section: 'extended',
    parentId: 'catalogue-main',
  });

  UIRegistry.registerNavItem({
    id: 'catalogue-slotting',
    label: 'Item Slotting',
    path: '/catalogue/slotting',
    icon: React.createElement('svg', {
      width: '18',
      height: '18',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('path', { d: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z' }),
      React.createElement('circle', { cx: '12', cy: '10', r: '3' })
    ),
    section: 'extended',
    parentId: 'catalogue-main',
  });

  UIRegistry.registerNavItem({
    id: 'catalogue-masters',
    label: 'Masters',
    path: '/catalogue-masters',
    icon: React.createElement(Masters3DIcon, { size: 18 }),
    section: 'extended',
    parentId: 'catalogue-main',
  });

  // 3. Register Search & Quick Action Items
  UIRegistry.registerSearchItem({
    id: 'action-catalogue-new-product',
    title: 'New Product',
    description: 'Add a new product or subscription plan to the catalogue',
    category: 'Actions',
    keywords: ['new product', 'create product', 'add product', 'product form', 'new item', 'catalogue/new'],
    action: (navigate) => navigate('/products/new'),
  });

  UIRegistry.registerSearchItem({
    id: 'action-catalogue-new-variant',
    title: 'New Variant',
    description: 'Create a new product variant with custom attributes and SKU',
    category: 'Actions',
    keywords: ['new variant', 'create variant', 'add variant', 'variant form', 'variants/new'],
    action: (navigate) => navigate('/variants/new'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-catalogue-products',
    title: 'Product Catalogue',
    description: 'View and manage products, variants, SKUs and price details',
    category: 'Catalogue',
    keywords: ['products', 'variants', 'sku', 'price', 'brand', 'catalogue'],
    action: (navigate) => navigate('/products'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-catalogue-variants',
    title: 'Product Variants',
    description: 'Manage all specific variations, SKUs and attributes',
    category: 'Catalogue',
    keywords: ['variants', 'sku', 'attributes', 'dimensions', 'weight'],
    action: (navigate) => navigate('/variants'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-catalogue-masters',
    title: 'Masters',
    description: 'Manage Categories, Groups, Brands, Currencies, and HSN Masters',
    category: 'Catalogue',
    keywords: ['masters', 'catalogue masters', 'categories', 'groups', 'brands', 'currencies', 'hsn'],
    action: (navigate) => navigate('/catalogue-masters'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-catalogue-categories',
    title: 'Categories',
    description: 'Classify your catalog into folders and structural groups',
    category: 'Catalogue',
    keywords: ['categories', 'parent', 'levels', 'folders', 'classify'],
    action: (navigate) => navigate('/catalogue-masters?tab=categories'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-catalogue-groups',
    title: 'Groups',
    description: 'Manage tags and structural catalog collection groups',
    category: 'Catalogue',
    keywords: ['groups', 'collections', 'sets', 'tags'],
    action: (navigate) => navigate('/catalogue-masters?tab=groups'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-catalogue-brands',
    title: 'Brands',
    description: 'Onboard and manage commercial brand titles',
    category: 'Catalogue',
    keywords: ['brands', 'vendors', 'manufacturers'],
    action: (navigate) => navigate('/catalogue-masters?tab=brands'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-catalogue-currencies',
    title: 'Currencies',
    description: 'Setup currency conversion parameters and pricing base rate',
    category: 'Catalogue',
    keywords: ['currencies', 'forex', 'conversion', 'exchange', 'price rate'],
    action: (navigate) => navigate('/catalogue-masters?tab=currencies'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-catalogue-hsn-masters',
    title: 'HSN Masters',
    description: 'Setup Harmonized System of Nomenclature codes and tax rate rules',
    category: 'Catalogue',
    keywords: ['hsn', 'sac', 'tax rates', 'gst', 'cgst', 'sgst', 'igst', 'hsn masters'],
    action: (navigate) => navigate('/catalogue-masters?tab=hsn-masters'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-catalogue-attributes',
    title: 'Option Attributes',
    description: 'Manage product variant attributes and options like size, color, and material',
    category: 'Catalogue',
    keywords: ['attributes', 'options', 'size', 'color', 'variant attributes', 'attribute values'],
    action: (navigate) => navigate('/catalogue-masters?tab=attributes'),
  });
}
