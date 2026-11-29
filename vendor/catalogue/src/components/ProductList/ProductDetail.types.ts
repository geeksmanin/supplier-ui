import React from 'react';

export interface ResourceRuleConfig {
  resource_type?: string;
  display_name?: string;
  included_quantity?: number;
  max_allowed?: number;
  can_extend?: boolean;
  addon_purchase_rate?: number;
  addon_renewal_rate?: number;
}

export interface SubscriptionRuleConfig {
  billing_interval?: string;
  base_renewal_price?: number;
  resource_rules?: ResourceRuleConfig[];
  resourceRules?: ResourceRuleConfig[];
}

export interface Variant {
  id?: string;
  name?: string;
  sku_code?: string;
  sale_price?: number;
  mrp?: number;
  weight?: number;
  dimensions?: string;
  is_active?: boolean;
  image_paths?: string[];
  attributes?: Array<{ attribute_name: string; value: string }>;
  subscription_rule?: SubscriptionRuleConfig;
}

export interface Packing {
  name: string;
  size: number;
  is_default: boolean;
  remarks: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  product_type: string;
  brand_name?: string;
  category_name?: string;
  group_name?: string;
  hsn_code?: string;
  tags?: string[];
  barcodes?: string[];
  image_paths?: string[];
  is_batch_tracking_enabled?: boolean;
  is_expiry_enabled?: boolean;
  is_serial_tracking_enabled?: boolean;
  is_pricelist_managed?: boolean;
  is_batch_level_pricing_enabled?: boolean;
  is_price_tax_inclusive?: boolean;
  min_order_quantity?: number;
  order_multiple?: number;
  mrp?: number;
  sale_price?: number;
  sku_code?: string;
  unit?: string;
  packings?: Packing[];
  variants?: Variant[];
}

export interface ProductDetailProps {
  product: Product | null;
  loading: boolean;
  activeImage: string;
  setActiveImage: (img: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  addons: any[];
  addonsLoading: boolean;
  showAddonDrawer: boolean;
  setShowAddonDrawer: (show: boolean) => void;
  addonSearchQuery: string;
  setAddonSearchQuery: (query: string) => void;
  addonSearchResults: any[];
  selectedAddonIDs: string[];
  setSelectedAddonIDs: React.Dispatch<React.SetStateAction<string[]>>;
  searchingAddons: boolean;
  confirmUnlinkID: string | null;
  setConfirmUnlinkID: (id: string | null) => void;
  handleBack: () => void;
  handleEdit: () => void;
  handleLinkAddons: () => Promise<void>;
  handleUnlinkAddon: (addonId: string) => Promise<void>;
  resolveMediaUrl: (path: string) => string;
}

export type ProductDetailDesktopProps = ProductDetailProps;
export type ProductDetailMobileProps = ProductDetailProps;

