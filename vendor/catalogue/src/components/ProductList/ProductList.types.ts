export interface Variant {
  id?: string;
  name?: string;
  sku: string;
  price: number;
  attributes: Record<string, string>; // e.g. { size: 'M', color: 'Blue' }
  stock: number;
  hsn: string;
  weight: number;
  dimensions: string;
  status: string;
  isPricelistManaged: boolean;
  isBatchLevelPricingEnabled: boolean;
  mrp: number;
  salePrice: number;
  isPriceTaxInclusive?: boolean;
  minOrderQuantity?: number;
  orderMultiple?: number;
  externalId?: string;
  externalSource?: string;
  videoUrl?: string;
  mediaMetadata?: any;
  barcodes?: string[];
  imagePaths?: string[];
  rawAttributes?: Array<{
    attributeId: number;
    attributeValueId: number;
    attributeName: string;
    value: string;
  }>;
  packings?: Array<{ name: string; size: number; is_default: boolean; remarks: string }>;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  productType: string;
  brand: string;
  category: string;
  group: string;
  brand_id?: string;
  category_id?: string;
  group_id?: string;
  hsn_id?: string;
  tags: string[];
  variants: Variant[];
  skuCode?: string;
  isBatchTrackingEnabled: boolean;
  isSerialTrackingEnabled: boolean;
  minOrderQuantity?: number;
  orderMultiple?: number;
  isPricelistManaged?: boolean;
  isBatchLevelPricingEnabled?: boolean;
  mrp?: number;
  salePrice?: number;
  isActive?: boolean;
  isPriceTaxInclusive?: boolean;
  packings?: Array<{ name: string; size: number; is_default: boolean; remarks: string }>;
  imagePaths?: string[];
}

export interface MetadataItem {
  id: number;
  name: string;
}


export interface ProductListDesktopProps {
  products: Product[];
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedBrand: string;
  setSelectedBrand: (val: string) => void;
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
  selectedGroup: string;
  setSelectedGroup: (val: string) => void;
  selectedTag: string;
  setSelectedTag: (val: string) => void;
  filterOptions: { brands: string[]; categories: string[]; groups: string[]; tags: string[] };
  pageSize: number;
  setPageSize: (size: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  isCreateOpen: boolean;
  setIsCreateOpen: (val: boolean) => void;
  editingProduct: Product | null;
  setEditingProduct: (val: Product | null) => void;
  brandsList: { id: number; name: string }[];
  categoriesList: { id: number; name: string }[];
  groupsList: { id: number; name: string }[];
  attributesList: any[];
  onSaveProduct: (payload: any) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  loading?: boolean;
  onRefresh?: () => void;
  onExportAll?: () => Promise<any[]>;
  totalItems?: number;
  onNavigate?: (path: string) => void;
  createForm?: any;
  columnFilters?: Record<string, string>;
  setColumnFilters?: (filters: Record<string, string>) => void;
}

export const ALL_COLUMNS = [
    { key: 'index', label: '#' },
    { key: 'image', label: 'Image' },
    { key: 'name', label: 'Product Name' },
    { key: 'skuCode', label: 'SKU Code' },
    { key: 'brand', label: 'Brand' },
    { key: 'category', label: 'Category' },
    { key: 'group', label: 'Group' },
    { key: 'tags', label: 'Tags' },
    { key: 'status', label: 'Status' },
    { key: 'action', label: 'Actions' },
  ];
