import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useMediaQuery, apiClient, useToast, ConfirmModal, useRefreshOnVisible } from '@geeksman/core-ui';
import { VariantListDesktop } from './VariantList.desktop';
import { VariantListMobile } from './VariantList.mobile';

export interface VariantItem {
  id: string;
  productId: string;
  name: string;
  description: string;
  sku: string;
  hsn: string;
  weight: number;
  dimensions: string;
  barcodes: string[];
  tags: string[];
  attributes: Array<{
    attributeId: string;
    attributeName: string;
    attributeValueId: string;
    value: string;
  }>;
  status: string;
  isBatchTrackingEnabled: boolean;
  isSerialTrackingEnabled: boolean;
  isPricelistManaged?: boolean;
  isBatchLevelPricingEnabled?: boolean;
  minOrderQuantity?: number;
  orderMultiple?: number;
  imagePaths?: string[];
  mrp?: number;
  salePrice?: number;
  packings?: Array<{ name: string; size: number; is_default: boolean; remarks: string }>;
}

export const VariantList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [variants, setVariants] = useState<VariantItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Tabs
  const [activeTab, setActiveTab] = useState<'variants' | 'attributes'>('variants');

  // URL search params sync
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('search') || '';
  const selectedProduct = searchParams.get('product_id') || '';
  const selectedAttribute = searchParams.get('attribute_id') || '';
  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const [totalItems, setTotalItems] = useState(0);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

  const setSearchQuery = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val);
      else next.delete('search');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setSelectedProduct = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('product_id', val);
      else next.delete('product_id');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setSelectedAttribute = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('attribute_id', val);
      else next.delete('attribute_id');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setCurrentPage = (val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('page', String(val));
      return next;
    }, { replace: true });
  };

  const setPageSize = (val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('limit', String(val));
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.delete('search');
      next.delete('product_id');
      next.delete('attribute_id');
      for (const key of Array.from(next.keys())) {
        if (key.startsWith('col_')) {
          next.delete(key);
        }
      }
      next.set('page', '1');
      return next;
    }, { replace: true });
    setColumnFilters({});
  };

  // Products and Attributes lists
  const [productsList, setProductsList] = useState<{ id: string; name: string }[]>([]);
  const [attributesList, setAttributesList] = useState<any[]>([]);

  const fetchProductsList = async () => {
    try {
      const res = await apiClient.get('/catalogue/products', { params: { limit: 100 } });
      if (res.data && res.data.data) {
        setProductsList(
          res.data.data.map((p: any) => ({
            id: String(p.id),
            name: p.name,
          }))
        );
      }
    } catch (err) {
      console.error('Failed to fetch products list', err);
    }
  };

  const fetchAttributesList = async () => {
    try {
      const res = await apiClient.get('/catalogue/attributes', { params: { limit: 100 } });
      if (res.data && res.data.data) {
        setAttributesList(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch attributes list', err);
    }
  };

  const fetchVariants = async () => {
    setLoading(true);
    setError('');
    try {
      const params: any = {
        page: currentPage,
        limit: pageSize,
        search: searchQuery,
      };
      if (selectedProduct) {
        params.product_id = selectedProduct;
      }
      if (selectedAttribute) {
        params.attribute_id = selectedAttribute;
      }
      if (columnFilters.sku) {
        params.sku_code = columnFilters.sku;
      }
      if (columnFilters.name) {
        params.name = columnFilters.name;
      }
      if (columnFilters.barcodes) {
        params.barcode = columnFilters.barcodes;
      }

      const res = await apiClient.get('/catalogue/variants', { params });
      if (res.data && res.data.data) {
        setVariants(
          res.data.data.map((v: any) => ({
            id: String(v.id),
            productId: String(v.product_id),
            name: v.name,
            description: v.description || '',
            sku: v.sku_code || '',
            hsn: v.hsn || '',
            weight: v.weight || 0,
            dimensions: v.dimensions || '',
            barcodes: v.barcodes || [],
            tags: v.tags || [],
            attributes: (v.attributes || []).map((a: any) => ({
              attributeId: String(a.attribute_id),
              attributeName: a.attribute_name || 'Attribute',
              attributeValueId: String(a.attribute_value_id),
              value: a.value || '',
            })),
            status: v.status || 'Active',
            isBatchTrackingEnabled: !!v.is_batch_tracking_enabled,
            isSerialTrackingEnabled: !!v.is_serial_tracking_enabled,
            isPricelistManaged: !!v.is_pricelist_managed,
            isBatchLevelPricingEnabled: !!v.is_batch_level_pricing_enabled,
            minOrderQuantity: v.min_order_quantity || 0,
            orderMultiple: v.order_multiple || 1,
            imagePaths: v.image_paths || [],
            mrp: v.mrp || 0,
            salePrice: v.sale_price || 0,
            packings: v.packings || [],
          }))
        );

        const pagination = res.data.pagination_data || res.data.pagination;
        if (pagination) {
          setTotalItems(pagination.total_results);
        } else {
          setTotalItems(res.data.data.length);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch variants from the server.');
    } finally {
      setLoading(false);
    }
  };

  // Delete Variant Confirmation State
  const [deleteVariantModalOpen, setDeleteVariantModalOpen] = useState(false);
  const [variantToDelete, setVariantToDelete] = useState<string | null>(null);

  const handleDeleteVariant = async (id: string) => {
    setVariantToDelete(id);
    setDeleteVariantModalOpen(true);
  };

  const confirmDeleteVariant = async () => {
    if (!variantToDelete) return;
    try {
      await apiClient.delete(`/catalogue/variants/${variantToDelete}`);
      showToast('Variant deleted successfully', 'success');
      fetchVariants();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete variant', 'error');
    } finally {
      setDeleteVariantModalOpen(false);
      setVariantToDelete(null);
    }
  };

  const handleCreateAttribute = async (name: string, description: string, values: string[]) => {
    try {
      await apiClient.post('/catalogue/attributes', { name, description, values });
      showToast('Attribute created successfully', 'success');
      fetchAttributesList();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to create attribute', 'error');
    }
  };

  const handleUpdateAttribute = async (id: number, name: string, description: string) => {
    try {
      await apiClient.put(`/catalogue/attributes/${id}`, { name, description });
      showToast('Attribute updated successfully', 'success');
      fetchAttributesList();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to update attribute', 'error');
    }
  };

  // Delete Attribute Confirmation State
  const [deleteAttributeModalOpen, setDeleteAttributeModalOpen] = useState(false);
  const [attributeToDelete, setAttributeToDelete] = useState<number | null>(null);

  const handleDeleteAttribute = async (id: number) => {
    setAttributeToDelete(id);
    setDeleteAttributeModalOpen(true);
  };

  const confirmDeleteAttribute = async () => {
    if (attributeToDelete === null) return;
    try {
      await apiClient.delete(`/catalogue/attributes/${attributeToDelete}`);
      showToast('Attribute deleted successfully', 'success');
      fetchAttributesList();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete attribute', 'error');
    } finally {
      setDeleteAttributeModalOpen(false);
      setAttributeToDelete(null);
    }
  };

  const handleCreateAttributeValue = async (attributeId: number, value: string) => {
    try {
      await apiClient.post('/catalogue/attributes/values', { attribute_id: attributeId, value });
      showToast('Attribute value added successfully', 'success');
      fetchAttributesList();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to add attribute value', 'error');
    }
  };

  const handleDeleteAttributeValue = async (id: number) => {
    try {
      await apiClient.delete(`/catalogue/attributes/values/${id}`);
      showToast('Value deleted successfully', 'success');
      fetchAttributesList();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete value', 'error');
    }
  };

  useEffect(() => {
    console.log('%c[VariantList MOUNTED]', 'color: #0284c7; font-weight: bold; background: #e0f2fe; padding: 2px 6px; border-radius: 4px;');
    return () => {
      console.log('%c[VariantList UNMOUNTED]', 'color: #b45309; font-weight: bold; background: #fef3c7; padding: 2px 6px; border-radius: 4px;');
    };
  }, []);

  useEffect(() => {
    console.log('[VariantList] 🔄 Fetching data → page:', currentPage, 'pageSize:', pageSize, 'search:', searchQuery, 'product:', selectedProduct, 'attribute:', selectedAttribute);
    fetchVariants();
  }, [currentPage, pageSize, searchQuery, selectedProduct, selectedAttribute, columnFilters]);

  useEffect(() => {
    fetchProductsList();
    fetchAttributesList();
  }, []);

  useRefreshOnVisible(() => {
    console.log('[VariantList] ⚡ Tab visible / focused → refreshing master lists & data');
    fetchAttributesList();
    fetchProductsList();
    fetchVariants();
  });

  const props = {
    variants,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    selectedProduct,
    setSelectedProduct,
    selectedAttribute,
    setSelectedAttribute,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
    totalItems,
    onRefresh: fetchVariants,
    onResetFilters: handleResetFilters,
    onDeleteVariant: handleDeleteVariant,
    productsList,
    attributesList,
    onCreateAttribute: handleCreateAttribute,
    onUpdateAttribute: handleUpdateAttribute,
    onDeleteAttribute: handleDeleteAttribute,
    onCreateAttributeValue: handleCreateAttributeValue,
    onDeleteAttributeValue: handleDeleteAttributeValue,
    activeTab,
    setActiveTab,
    columnFilters,
    setColumnFilters,
    onNavigate: navigate,
  };

  return (
    <>
      {isDesktop ? <VariantListDesktop {...props} /> : <VariantListMobile {...props} />}
      <ConfirmModal
        isOpen={deleteVariantModalOpen}
        title="Delete Variant"
        message="Are you sure you want to delete this variant? This action cannot be undone."
        onConfirm={confirmDeleteVariant}
        onCancel={() => {
          setDeleteVariantModalOpen(false);
          setVariantToDelete(null);
        }}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
      <ConfirmModal
        isOpen={deleteAttributeModalOpen}
        title="Delete Attribute"
        message="Are you sure you want to delete this option attribute? This action cannot be undone."
        onConfirm={confirmDeleteAttribute}
        onCancel={() => {
          setDeleteAttributeModalOpen(false);
          setAttributeToDelete(null);
        }}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </>
  );
};
