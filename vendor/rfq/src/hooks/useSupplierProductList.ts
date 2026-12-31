import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiClient, useToast, fetchAllPaginated } from '@geeksman/core-ui';
import { fetchVendorProducts } from './useSupplierVendorProducts';
import { useOrganisations } from '@geeksman/contacts';

export interface SupplierProduct {
  id: number;
  vendor_id: string;
  name: string;
  description?: string;
  brand_name: string;
  category: string;
  is_active: boolean;
  variants?: Array<{ id?: number; name: string; sku_code: string; price: number }>;
  created_at: string;
}

export function useSupplierProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { organisations } = useOrganisations({ baseFilter: { organisationType: 'supplier' }, limit: 1000 });

  const searchVal = searchParams.get('search') || '';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const limitParam = parseInt(searchParams.get('limit') || '20', 10);
  const vendorIdParam = searchParams.get('vendor_id') || '';
  const highlightedId = searchParams.get('highlightedId');

  const [products, setProducts] = useState<SupplierProduct[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(vendorIdParam);

  const suppliers = (organisations || []).map((s: any) => ({
    value: String(s.id),
    label: s.name || s.display_name || s.legal_name || 'Unnamed Supplier',
  }));

  const fetchProducts = useCallback(() => {
    setLoading(true);
    fetchVendorProducts({
      search: searchVal,
      page: pageParam,
      limit: limitParam,
      vendor_id: selectedVendor || undefined,
    })
      .then((res: any) => {
        const data = res.data?.data || [];
        const total = res.data?.total ?? data.length;
        setProducts(data);
        setTotalItems(total);
      })
      .catch(() => showToast('Failed to load supplier products', 'error'))
      .finally(() => setLoading(false));
  }, [searchVal, pageParam, limitParam, selectedVendor, showToast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (highlightedId) {
      const el = document.getElementById(`row-${highlightedId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('row-flash-highlight');
        setTimeout(() => el.classList.remove('row-flash-highlight'), 2500);
      }
    }
  }, [products, highlightedId]);

  const handleExportAll = useCallback(async () => {
    return fetchAllPaginated(async (page, limit) => {
      const res: any = await fetchVendorProducts({
        search: searchVal,
        page,
        limit,
        vendor_id: selectedVendor || undefined,
      });
      const items = res.data?.data || [];
      const totalCount = res.data?.total;
      return { items, total: totalCount };
    });
  }, [searchVal, selectedVendor]);

  return {
    searchParams,
    setSearchParams,
    navigate,
    searchVal,
    pageParam,
    limitParam,
    products,
    totalItems,
    loading,
    isImportOpen,
    setIsImportOpen,
    suppliers,
    selectedVendor,
    setSelectedVendor,
    fetchProducts,
    handleExportAll,
  };
}
