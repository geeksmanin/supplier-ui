import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useToast, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import { fetchCatalogueProducts, createCatalogueAttribute } from './useCatalogueMasterApi';
import { fetchCatalogueAttributes } from './useQuickVariantCreate';
import { useAttributesRepo } from './useAttributesRepo';
import { fetchCatalogueVariants, deleteCatalogueVariant } from '../services/catalogueService';
import type { VariantItem } from '../components/VariantList/VariantList.types';

export const useVariantList = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { updateAttribute, removeAttribute, createAttributeValue, removeAttributeValue } = useAttributesRepo();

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
      const res = await fetchCatalogueProducts({ limit: 100 });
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
      const res = await fetchCatalogueAttributes(100);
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

      const dataRes = await fetchCatalogueVariants(params);
      const res = dataRes ? { data: dataRes } : null;
      if (res?.data && res.data.data) {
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
      await deleteCatalogueVariant(variantToDelete);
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
      await createCatalogueAttribute({ name, description, values });
      showToast('Attribute created successfully', 'success');
      fetchAttributesList();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to create attribute', 'error');
    }
  };

  const handleUpdateAttribute = async (id: number, name: string, description: string) => {
    try {
      await updateAttribute(id, { name, description });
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
      await removeAttribute(attributeToDelete);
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
      await createAttributeValue({ attribute_id: attributeId, value });
      showToast('Attribute value added successfully', 'success');
      fetchAttributesList();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to add attribute value', 'error');
    }
  };

  const handleDeleteAttributeValue = async (id: number) => {
    try {
      await removeAttributeValue(id);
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
    onExportAll: async () => fetchAllPaginated(async (page, limit) => {
      const params: any = { page, limit, search: searchQuery };
      if (selectedProduct) params.product_id = selectedProduct;
      if (selectedAttribute) params.attribute_id = selectedAttribute;
      if (columnFilters.sku) params.sku_code = columnFilters.sku;
      if (columnFilters.name) params.name = columnFilters.name;
      if (columnFilters.barcodes) params.barcode = columnFilters.barcodes;
      const dataRes = await fetchCatalogueVariants(params);
      const res = dataRes ? { data: dataRes } : null;
      const raw = res?.data?.data || [];
      const items = raw.map((v: any) => ({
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
          valueId: String(a.value_id),
          valueName: a.value_name || ''
        })),
        price: v.price || 0,
        mrp: v.mrp || 0,
        isActive: v.is_active !== false,
        imagePaths: v.image_paths || []
      }));
      const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
      return { items, total: totalCount };
    }),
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
  };
  return {
    props: {
      ...props,
      onNavigate: (path: string) => navigate(path),
    },
    deleteVariantModalOpen,
    confirmDeleteVariant,
    setDeleteVariantModalOpen,
    setVariantToDelete,
    deleteAttributeModalOpen,
    confirmDeleteAttribute,
    setDeleteAttributeModalOpen,
    setAttributeToDelete,
  };
};
