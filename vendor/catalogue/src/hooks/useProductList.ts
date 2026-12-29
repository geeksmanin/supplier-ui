import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiClient, useToast, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import { fetchCatalogueAttributes } from './useQuickVariantCreate';
import {
  fetchCatalogueBrands,
  fetchCatalogueCategories,
  fetchCatalogueGroups,
  fetchCatalogueProducts,
  createCatalogueProduct,
  updateCatalogueProduct,
} from './useCatalogueMasterApi';
import { useProductCreateForm } from './useProductCreateForm';
import type { Product, MetadataItem } from '../components/ProductList/ProductList.types';

export const useProductList = () => {
  const navigate = useNavigate();
  const isMobile = false;
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalItems, setTotalItems] = useState(0);

  // Metadata Lists
  const [brandsList, setBrandsList] = useState<MetadataItem[]>([]);
  const [categoriesList, setCategoriesList] = useState<MetadataItem[]>([]);
  const [groupsList, setGroupsList] = useState<MetadataItem[]>([]);
  const [attributesList, setAttributesList] = useState<any[]>([]);

  // Filter & Search states (derived from URL query parameters)
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('search') || '';
  const selectedBrand = searchParams.get('brand') || '';
  const selectedCategory = searchParams.get('category') || '';
  const selectedGroup = searchParams.get('group') || '';
  const selectedTag = searchParams.get('tag') || '';
  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;

  const columnFilters = useMemo(() => {
    const filters: Record<string, string> = {};
    for (const [key, value] of searchParams.entries()) {
      if (key.startsWith('col_')) {
        filters[key.substring(4)] = value;
      }
    }
    return filters;
  }, [searchParams]);

  const setSearchQuery = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val);
      else next.delete('search');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setSelectedBrand = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('brand', val);
      else next.delete('brand');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setSelectedCategory = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('category', val);
      else next.delete('category');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setSelectedGroup = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('group', val);
      else next.delete('group');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setSelectedTag = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('tag', val);
      else next.delete('tag');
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

  const setColumnFilters = (filters: any) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      for (const key of Array.from(next.keys())) {
        if (key.startsWith('col_')) {
          next.delete(key);
        }
      }
      const resolved = typeof filters === 'function' ? filters(columnFilters) : filters;
      for (const [key, value] of Object.entries(resolved)) {
        if (value) {
          next.set(`col_${key}`, String(value));
        }
      }
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const highlightedId = searchParams.get('highlightedId');
  const lastFetchedHighlightRef = useRef<string | null>(null);

  useEffect(() => {
    if (highlightedId && highlightedId !== lastFetchedHighlightRef.current) {
      lastFetchedHighlightRef.current = highlightedId;
      console.log('[ProductList] ⚡ highlightedId detected → refetching fresh product data:', highlightedId);
      fetchProducts();
    }
  }, [highlightedId]);

  useEffect(() => {
    if (highlightedId && products.length > 0) {
      const element = document.getElementById(`row-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          element.classList.remove('row-flash-highlight');
          setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.delete('highlightedId');
            return next;
          }, { replace: true });
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, products, setSearchParams]);

  // Creation/Edit State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Maps for resolving IDs to Names
  const brandMap = useMemo(() => new Map(brandsList.map(b => [b.id, b.name])), [brandsList]);
  const categoryMap = useMemo(() => new Map(categoriesList.map(c => [c.id, c.name])), [categoriesList]);
  const groupMap = useMemo(() => new Map(groupsList.map(g => [g.id, g.name])), [groupsList]);

  // Fetch Metadata on mount
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [aRes, bRes, cRes, gRes] = await Promise.all([
          fetchCatalogueAttributes(200),
          fetchCatalogueBrands({ limit: 200 }),
          fetchCatalogueCategories({ limit: 200 }),
          fetchCatalogueGroups({ limit: 200 }),
        ]);
        if (aRes.data && aRes.data.data) setAttributesList(aRes.data.data);
        if (bRes.data && bRes.data.data) setBrandsList(bRes.data.data.map((b: any) => ({ id: b.id, name: b.name })));
        if (cRes.data && cRes.data.data) setCategoriesList(cRes.data.data.map((c: any) => ({ id: c.id, name: c.name })));
        if (gRes.data && gRes.data.data) setGroupsList(gRes.data.data.map((g: any) => ({ id: g.id, name: g.name })));
      } catch (err) {
        console.error('Failed to fetch metadata lists', err);
      }
    };
    fetchMetadata();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const params: any = {
        page: currentPage,
        limit: pageSize,
        search: searchQuery
      };
      if (selectedBrand) {
        const found = brandsList.find(b => String(b.id) === selectedBrand || b.name === selectedBrand);
        params.brand_id = found ? String(found.id) : selectedBrand;
      }
      if (selectedCategory) {
        const found = categoriesList.find(c => String(c.id) === selectedCategory || c.name === selectedCategory);
        params.category_id = found ? String(found.id) : selectedCategory;
      }
      if (selectedGroup) {
        const found = groupsList.find(g => String(g.id) === selectedGroup || g.name === selectedGroup);
        params.group_id = found ? String(found.id) : selectedGroup;
      }
      if (selectedTag) params.tags = selectedTag;
      if (columnFilters.skuCode) {
        params.sku = columnFilters.skuCode;
      }
      if (columnFilters.name) {
        params.name = columnFilters.name;
      }

      const res = await fetchCatalogueProducts(params);
      if (res.data && res.data.data) {
        const mapped = res.data.data.map((p: any) => ({
          id: String(p.id),
          name: p.name,
          description: p.description || '',
          productType: p.product_type || 'product',
          brand: p.brand_name || 'Generic',
          category: p.category_name || 'General',
          group: p.group_name || 'General',
          brand_id: p.brand_id ? String(p.brand_id) : '',
          category_id: p.category_id ? String(p.category_id) : '',
          group_id: p.group_id ? String(p.group_id) : '',
          hsn_id: p.hsn_id ? String(p.hsn_id) : '',
          tags: p.tags || [],
          isBatchTrackingEnabled: !!p.is_batch_tracking_enabled,
          isExpiryEnabled: !!p.is_expiry_enabled,
          isSerialTrackingEnabled: !!p.is_serial_tracking_enabled,
          minOrderQuantity: p.min_order_quantity || 0,
          orderMultiple: p.order_multiple || 1,
          isPricelistManaged: !!p.is_pricelist_managed,
          isBatchLevelPricingEnabled: !!p.is_batch_level_pricing_enabled,
          isPriceTaxInclusive: !!p.is_price_tax_inclusive,
          mrp: p.mrp || 0,
          salePrice: p.sale_price || 0,
          skuCode: p.sku_code || '',
          isActive: p.is_active !== false,
          packings: p.packings || [],
          imagePaths: p.image_paths || [],
          variants: (p.variants || []).map((v: any) => ({
            id: String(v.id),
            name: v.name || '',
            sku: v.sku_code || '',
            price: (v.custom_fields?.price !== undefined && v.custom_fields?.price !== null) ? Number(v.custom_fields.price) : 0,
            attributes: (v.attributes || []).reduce((acc: any, attr: any) => {
              acc[attr.attribute_name || 'attribute'] = attr.value || '';
              return acc;
            }, {}),
            stock: (v.custom_fields?.stock !== undefined && v.custom_fields?.stock !== null) ? Number(v.custom_fields.stock) : 0,
            hsn: v.hsn || '',
            weight: v.weight || 0,
            dimensions: v.dimensions || '',
            status: v.is_active === false ? 'Inactive' : 'Active',
            is_active: v.is_active !== false,
            isPricelistManaged: !!v.is_pricelist_managed,
            isBatchLevelPricingEnabled: !!v.is_batch_level_pricing_enabled,
            isPriceTaxInclusive: !!v.is_price_tax_inclusive,
            mrp: v.mrp || 0,
            salePrice: v.sale_price || 0,
            externalId: v.external_id || '',
            externalSource: v.external_source || '',
            videoUrl: v.video_url || '',
            mediaMetadata: v.media_metadata || null,
            barcodes: v.barcodes || [],
            imagePaths: v.image_paths || [],
            packings: v.packings || [],
            rawAttributes: (v.attributes || []).map((attr: any) => ({
              attributeId: attr.attribute_id,
              attributeValueId: attr.attribute_value_id,
              attributeName: attr.attribute_name,
              value: attr.value
            }))
          }))
        }));
        setProducts(mapped);
        const pagination = res.data?.pagination_data || res.data?.pagination;
        if (pagination && typeof pagination.total_results === 'number') {
          setTotalItems(pagination.total_results);
        } else {
          setTotalItems(mapped.length);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('%c[ProductList MOUNTED]', 'color: #0284c7; font-weight: bold; background: #e0f2fe; padding: 2px 6px; border-radius: 4px;');
    return () => {
      console.log('%c[ProductList UNMOUNTED]', 'color: #b45309; font-weight: bold; background: #fef3c7; padding: 2px 6px; border-radius: 4px;');
    };
  }, []);

  useEffect(() => {
    console.log('[ProductList] 🔄 Fetching data → page:', currentPage, 'pageSize:', pageSize, 'search:', searchQuery);
    fetchProducts();
  }, [currentPage, pageSize, searchQuery, selectedBrand, selectedCategory, selectedGroup, selectedTag, brandMap, categoryMap, groupMap, columnFilters]);

  // Extract unique filter options for filter dropdowns (from Master APIs first, fallback to products)
  const filterOptions = useMemo(() => {
    const brands = brandsList.length > 0 ? brandsList.map(b => b.name) : Array.from(new Set(products.map(p => p.brand)));
    const categories = categoriesList.length > 0 ? categoriesList.map(c => c.name) : Array.from(new Set(products.map(p => p.category)));
    const groups = groupsList.length > 0 ? groupsList.map(g => g.name) : Array.from(new Set(products.map(p => p.group)));
    const tags = Array.from(new Set(products.flatMap(p => p.tags)));
    return { brands, categories, groups, tags };
  }, [brandsList, categoriesList, groupsList, products]);

  // Refresh data and dropdowns when the browser tab regains visibility.
  // User-entered filters and form state are never touched here.
  useRefreshOnVisible(() => {
    console.log('[ProductList] ⚡ Tab visible / focused → refreshing data');
    fetchProducts();
  });
  const handleSaveProduct = async (payload: any) => {
    try {
      if (editingProduct) {
        const updatePayload = {
          name: payload.name,
          description: payload.description,
          product_type: payload.product_type,
          category_id: payload.category_id,
          group_id: payload.group_id,
          brand_id: payload.brand_id,
          image_paths: payload.image_paths,
          custom_fields: payload.custom_fields,
          is_batch_tracking_enabled: payload.is_batch_tracking_enabled,
          is_expiry_enabled: payload.is_batch_tracking_enabled && !!payload.is_expiry_enabled,
          is_serial_tracking_enabled: payload.is_serial_tracking_enabled,
          min_order_quantity: payload.min_order_quantity,
          order_multiple: payload.order_multiple,
          is_pricelist_managed: payload.is_pricelist_managed,
          is_batch_level_pricing_enabled: payload.is_batch_level_pricing_enabled,
          is_price_tax_inclusive: payload.is_price_tax_inclusive,
          mrp: payload.mrp,
          sale_price: payload.sale_price,
          sku_code: payload.sku_code,
          variants: payload.variants,
          is_active: payload.is_active,
        };
        await updateCatalogueProduct(editingProduct.id, updatePayload);
        showToast('Product updated successfully', 'success');
      } else {
        await createCatalogueProduct(payload);
        showToast('Product created successfully', 'success');
      }
      setIsCreateOpen(false);
      setEditingProduct(null);
      fetchProducts();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save product', 'error');
    }
  };

  // Delete Confirmation State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const handleDeleteProduct = async (id: string) => {
    setProductToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      await apiClient.delete(`/catalogue/products/${productToDelete}`);
      showToast('Product deleted successfully', 'success');
      fetchProducts();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete product', 'error');
    } finally {
      setDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  const handleResetFilters = () => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.delete('brand');
      next.delete('category');
      next.delete('group');
      next.delete('tag');
      next.delete('search');
      for (const key of Array.from(next.keys())) {
        if (key.startsWith('col_')) {
          next.delete(key);
        }
      }
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const props = {
    products,
    searchQuery,
    setSearchQuery,
    selectedBrand,
    setSelectedBrand,
    selectedCategory,
    setSelectedCategory,
    selectedGroup,
    setSelectedGroup,
    selectedTag,
    setSelectedTag,
    filterOptions,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
    totalItems,
    isCreateOpen,
    setIsCreateOpen,
    editingProduct,
    setEditingProduct,
    brandsList,
    categoriesList,
    groupsList,
    attributesList,
    onSaveProduct: handleSaveProduct,
    onDeleteProduct: handleDeleteProduct,
    loading,
    onRefresh: fetchProducts,
    onExportAll: async () => fetchAllPaginated(async (page, limit) => {
      const params: any = { page, limit, search: searchQuery };
      if (selectedBrand) {
        const found = brandsList.find(b => String(b.id) === selectedBrand || b.name === selectedBrand);
        params.brand_id = found ? String(found.id) : selectedBrand;
      }
      if (selectedCategory) {
        const found = categoriesList.find(c => String(c.id) === selectedCategory || c.name === selectedCategory);
        params.category_id = found ? String(found.id) : selectedCategory;
      }
      if (selectedGroup) {
        const found = groupsList.find(g => String(g.id) === selectedGroup || g.name === selectedGroup);
        params.group_id = found ? String(found.id) : selectedGroup;
      }
      if (selectedTag) params.tags = selectedTag;
      if (columnFilters.skuCode) params.sku = columnFilters.skuCode;
      if (columnFilters.name) params.name = columnFilters.name;
      const res = await fetchCatalogueProducts(params);
      const raw = res.data?.data || [];
      const items = raw.map((p: any) => ({
        id: String(p.id),
        name: p.name,
        description: p.description || '',
        productType: p.product_type || 'product',
        brand: p.brand_name || 'Generic',
        category: p.category_name || 'General',
        group: p.group_name || 'General',
        brand_id: p.brand_id ? String(p.brand_id) : '',
        category_id: p.category_id ? String(p.category_id) : '',
        group_id: p.group_id ? String(p.group_id) : '',
        hsn_id: p.hsn_id ? String(p.hsn_id) : '',
        tags: p.tags || [],
        isBatchTrackingEnabled: !!p.is_batch_tracking_enabled,
        isExpiryEnabled: !!p.is_expiry_enabled,
        isSerialTrackingEnabled: !!p.is_serial_tracking_enabled,
        minOrderQuantity: p.min_order_quantity || 0,
        orderMultiple: p.order_multiple || 1,
        isPricelistManaged: !!p.is_pricelist_managed,
        isBatchLevelPricingEnabled: !!p.is_batch_level_pricing_enabled,
        isPriceTaxInclusive: !!p.is_price_tax_inclusive,
        mrp: p.mrp || 0,
        salePrice: p.sale_price || 0,
        skuCode: p.sku_code || '',
        isActive: p.is_active !== false,
        packings: p.packings || [],
        imagePaths: p.image_paths || [],
      }));
      const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
      return { items, total: totalCount };
    }),
    onResetFilters: handleResetFilters,
    columnFilters,
    setColumnFilters,
  };
  const createForm = useProductCreateForm({
    attributesList,
    brandsList,
    categoriesList,
    groupsList,
    editingProduct,
    setEditingProduct,
    setIsCreateOpen,
    onSaveProduct: handleSaveProduct,
    onNavigate: (path: string) => navigate(path),
  });

  return {
    props: {
      ...props,
      onNavigate: (path: string) => navigate(path),
      createForm,
    },
    deleteModalOpen,
    confirmDeleteProduct,
    setDeleteModalOpen,
    setProductToDelete,
  };
};
