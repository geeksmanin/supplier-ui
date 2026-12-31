export { ProductList } from './components/ProductList/ProductList';
export { ProductFormPage } from './components/ProductList/ProductFormPage';
export { ProductDetail } from './components/ProductList/ProductDetail';
export { Inventory as InventoryManager } from './components/Inventory/Inventory';
export { VariantList } from './components/VariantList/VariantList';
export { VariantFormPage } from './components/VariantList/VariantFormPage';
export { VariantDetail } from './components/VariantList/VariantDetail';
export { VariantCreateDrawer } from './components/VariantList/VariantCreateDrawer';
export { CategoryList } from './components/CategoryList/CategoryList';
export { GroupList } from './components/GroupList/GroupList';
export { BrandList } from './components/BrandList/BrandList';
export { CurrencyList } from './components/CurrencyList/CurrencyList';
export { CatalogueMastersPage } from './components/CatalogueMastersPage';
export type { Product, Variant } from './components/ProductList/ProductList';
export { ImageThumbnailWithZoom, resolveMediaUrl } from './components/ImageThumbnailWithZoom';
export { MaxxSyncButton } from './components/MaxxSyncButton';
export { useMaxxSync } from './hooks/useMaxxSync';
export type { UseMaxxSyncOptions } from './hooks/useMaxxSync';
export { registerCatalogueModule } from './register';
export { useCatalogue } from './hooks/useCatalogue';
export type { CatalogueItem, UseCatalogueOptions } from './hooks/useCatalogue';
export { ProductVariantMatrixModal } from './components/ProductVariantMatrixModal';
export type { ProductVariantMatrixModalProps } from './components/ProductVariantMatrixModal';
export { MobileVariantPickerSheet, MobileVariantPickerSheetMobile, MobileVariantPickerSheetDesktop } from './components/MobileVariantPickerSheet/MobileVariantPickerSheet';
export type { MobileVariantPickerSheetProps, VariantFilterType } from './components/MobileVariantPickerSheet/MobileVariantPickerSheet';
export { useVariantMatrixModal } from './hooks/useVariantMatrixModal';
export type { UseVariantMatrixModalOptions, UseVariantMatrixModalReturn } from './hooks/useVariantMatrixModal';
export { useProductVariant } from './hooks/useProductVariant';
export type { ProductVariantDetails, LineToResolve, UseProductVariantOptions } from './hooks/useProductVariant';
export { CustomerCatalogView } from './components/CustomerCatalogView';
export type { CustomerCatalogViewProps, CatalogueProduct } from './components/CustomerCatalogView';
export { ProductChatRow } from './components/ProductChatRow';
export type { ProductChatRowProps } from './components/ProductChatRow';
export { ProductDetailBottomSheet } from './components/ProductDetailBottomSheet';
export type { ProductDetailBottomSheetProps } from './components/ProductDetailBottomSheet';
export { customerCatalogAgentConfig } from './agents/catalog';
export { ProductSelector, ProductSelect } from './components/ProductSelector';
export type {
  ProductSelectorProps,
  ProductSelectorItem,
  ProductSelectProps,
  ProductSelectItem,
  ProductSelectionMode,
  ProductTypeFilter,
} from './components/ProductSelector';
export { fetchCatalogueVariants, fetchCatalogueVariantById, checkCatalogueBarcode } from './services/catalogueService';
export { fetchCatalogueProducts, fetchCatalogueProductById, fetchCatalogueBrands, fetchCatalogueCategories } from './hooks/useCatalogueMasterApi';
export { fetchVariantById } from './hooks/useVariantForm';
export { useAttributesRepo } from './hooks/useAttributesRepo';
export type { FetchCatalogueVariantsParams } from './services/catalogueService';
export {
  fetchCatalogueCurrencies,
  createCatalogueCurrency,
  updateCatalogueCurrency,
  deleteCatalogueCurrency,
  setBaseCatalogueCurrency,
} from './services/currencyService';
export { useProductDetail } from './hooks/useProductDetail';
export { useHSNReference, lookupHSNReference, invalidateHSNReferenceCache } from './hooks/useHSNReference';
export type { HSNRecord } from './hooks/useHSNReference';
export { useHsnTaxResolver, useHSNTaxResolver, resolveHSNTaxRate, extractHSNCode, invalidateHSNCache } from './hooks/useHsnTaxResolver';
export type { HSNTaxResolution } from './hooks/useHsnTaxResolver';
export { QuickVariantCreateModal } from './components/QuickVariantCreateModal';
export type { QuickVariantCreateModalProps } from './components/QuickVariantCreateModal';
export { QuickProductModal } from './components/QuickProductModal';
export type {
  QuickProductModalProps,
  QuickProductFieldConfig,
  QuickProductInitialValues,
} from './components/QuickProductModal.types';
export { useQuickProductCreate } from './hooks/useQuickProductCreate';

import React from 'react';
import { registerDefaultVariantMatrixRenderer, registerQuickModalRenderer } from '@geeksman/core-ui';
import { ProductVariantMatrixModal } from './components/ProductVariantMatrixModal';
import { QuickProductModal } from './components/QuickProductModal';
import { QuickVariantCreateModal } from './components/QuickVariantCreateModal';

registerDefaultVariantMatrixRenderer((props) =>
  React.createElement(ProductVariantMatrixModal, {
    key: props?.product?.id || props?.product?.product_id || 'default-matrix',
    ...props,
  })
);

try {
  registerQuickModalRenderer('product', QuickProductModal as any);
  registerQuickModalRenderer('variant', ((props: any) =>
    React.createElement(QuickVariantCreateModal, {
      ...props,
      product: props?.initialValues?.product || props?.product,
    })) as any);
} catch {
  // Graceful no-op in isolated test contexts
}




