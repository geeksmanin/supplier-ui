import { useState, useEffect } from 'react';
import { apiClient } from '@geeksman/core-ui';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import type { InventoryItem360 } from '../components/Item360View';

export function getItem360SkuString(sku: any): string {
  if (sku === null || sku === undefined || sku === '') return '-';
  if (typeof sku === 'object' && 'Valid' in sku) {
    if (!sku.Valid) return '-';
    return sku.String || '-';
  }
  return String(sku);
}

export function useItem360(item: InventoryItem360 | null, onClose: () => void) {
  const [loading, setLoading] = useState(false);
  const [catalogueDetail, setCatalogueDetail] = useState<any>(null);
  const [hubInventory, setHubInventory] = useState<any>(null);
  const [ledgerEntries, setLedgerEntries] = useState<any[]>([]);

  useEffect(() => {
    if (!item) {
      setCatalogueDetail(null);
      setHubInventory(null);
      setLedgerEntries([]);
      return;
    }

    const load360Data = async () => {
      setLoading(true);
      const skuStr = getItem360SkuString(item.sku_code);
      try {
        const [catData, hubRes, ledgerRes] = await Promise.all([
          fetchCatalogueVariants({ search: skuStr, limit: 1 }),
          apiClient.get('/inventory/hub-inventories', { params: { search: skuStr, limit: 1 } }),
          apiClient.get('/inventory/ledger/by-item', { params: { variant_id: skuStr, limit: 5 } }),
        ]);

        if (catData?.data?.[0]) setCatalogueDetail(catData.data[0]);
        if (hubRes.data?.data?.[0]) setHubInventory(hubRes.data.data[0]);
        if (ledgerRes.data?.data) setLedgerEntries(ledgerRes.data.data);
      } catch (err) {
        console.error('Failed to load item 360 data', err);
      } finally {
        setLoading(false);
      }
    };

    load360Data();
  }, [item]);

  const skuStr = item ? getItem360SkuString(item.sku_code) : '-';
  const variantName = item?.variant_name || catalogueDetail?.name || 'Unnamed Product';

  return {
    item,
    onClose,
    loading,
    catalogueDetail,
    hubInventory,
    ledgerEntries,
    skuStr,
    variantName,
  };
}
