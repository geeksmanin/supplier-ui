import { useEffect, useState } from 'react';
import { fetchVendorProducts } from '@geeksman/rfq';

export function useSupplierDashboard() {
  const [productCount, setProductCount] = useState<number | string>('...');
  const [skuCount, setSkuCount] = useState<number | string>('...');
  const [categoryCount, setCategoryCount] = useState<number | string>('...');

  useEffect(() => {
    fetchVendorProducts({ limit: 100 })
      .then((res: any) => {
        const products = res.data?.data || res.data || [];
        setProductCount(products.length);

        let skus = 0;
        const categories = new Set<string>();
        products.forEach((p: any) => {
          skus += p.variants?.length || 0;
          if (p.category) {
            categories.add(p.category.trim());
          }
        });

        setSkuCount(skus);
        setCategoryCount(categories.size);
      })
      .catch((err) => {
        console.error('Failed to load dashboard stats:', err);
        setProductCount(0);
        setSkuCount(0);
        setCategoryCount(0);
      });
  }, []);

  return { productCount, skuCount, categoryCount };
}
