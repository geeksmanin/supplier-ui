import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { fetchVendorProducts } from '@geeksman/rfq';

export interface VendorPacking {
  name: string;
  size: number;
  is_default: boolean;
  remarks?: string;
}

export interface VendorVariant {
  id?: number;
  name: string;
  sku_code: string;
  price: number;
  min_order_qty: number;
  packings: VendorPacking[];
  media_paths?: string[];
  attributes?: Record<number, number>;
  attrTexts?: string[];
}

export interface VendorListing {
  id: number;
  vendor_id?: string;
  name: string;
  description?: string;
  brand_name: string;
  category: string;
  is_active: boolean;
  variants?: VendorVariant[];
  media_paths?: string[];
}

export function useVendorListings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const searchVal = searchParams.get('search') || '';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const limitParam = parseInt(searchParams.get('limit') || '20', 10);

  const [products, setProducts] = useState<VendorListing[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(() => {
    setLoading(true);
    fetchVendorProducts({ search: searchVal, page: pageParam, limit: 250 })
      .then((res: any) => {
        const data = res.data?.data || [];
        setProducts(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [searchVal, pageParam, limitParam]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const setSearchVal = useCallback(
    (val: string) => {
      setSearchParams((prev) => {
        if (val) {
          prev.set('search', val);
        } else {
          prev.delete('search');
        }
        prev.set('page', '1');
        return prev;
      });
    },
    [setSearchParams]
  );

  const onAdd = useCallback(() => {
    navigate(`/products/new?${searchParams.toString()}`);
  }, [navigate, searchParams]);

  const onEdit = useCallback(
    (id: number) => {
      navigate(`/products/${id}/edit?${searchParams.toString()}`);
    },
    [navigate, searchParams]
  );

  return {
    isDesktop,
    products,
    searchVal,
    setSearchVal,
    loading,
    onRefresh: fetchProducts,
    onAdd,
    onEdit,
  };
}
