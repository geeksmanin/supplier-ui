import React, { useState, useEffect } from 'react';
import { apiClient, useMediaQuery } from '@geeksman/core-ui';
import { Item360ViewMobile } from './Item360View.mobile';
import { Item360ViewDesktop } from './Item360View.desktop';

export interface InventoryItem360 {
  id: number;
  sku_code: { String: string; Valid: boolean } | string | null;
  variant_name?: string;
  description?: string;
}

interface Item360ViewProps {
  item: InventoryItem360 | null;
  onClose: () => void;
}

export const Item360View: React.FC<Item360ViewProps> = ({ item, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [catalogueDetail, setCatalogueDetail] = useState<any>(null);
  const [hubInventory, setHubInventory] = useState<any>(null);
  const [ledgerEntries, setLedgerEntries] = useState<any[]>([]);

  const isDesktop = useMediaQuery('(min-width: 768px)');

  const getSkuString = (sku: any): string => {
    if (sku === null || sku === undefined || sku === '') return '-';
    if (typeof sku === 'object' && 'Valid' in sku) {
      if (!sku.Valid) return '-';
      return sku.String || '-';
    }
    return String(sku);
  };

  useEffect(() => {
    if (!item) {
      setCatalogueDetail(null);
      setHubInventory(null);
      setLedgerEntries([]);
      return;
    }

    const load360Data = async () => {
      setLoading(true);
      const skuStr = getSkuString(item.sku_code);
      try {
        const [catRes, hubRes, ledgerRes] = await Promise.all([
          apiClient.get('/catalogue/variants', { params: { search: skuStr, limit: 1 } }),
          apiClient.get('/inventory/hub-inventories', { params: { search: skuStr, limit: 1 } }),
          apiClient.get('/inventory/ledger/by-item', { params: { variant_id: skuStr, limit: 5 } })
        ]);

        if (catRes.data?.data?.[0]) setCatalogueDetail(catRes.data.data[0]);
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

  if (!item) return null;

  const skuStr = getSkuString(item.sku_code);
  const variantName = item.variant_name || catalogueDetail?.name || 'Unnamed Product';

  const renderProps = {
    item,
    onClose,
    loading,
    catalogueDetail,
    hubInventory,
    ledgerEntries,
    skuStr,
    variantName
  };

  return isDesktop
    ? <Item360ViewDesktop {...renderProps} />
    : <Item360ViewMobile {...renderProps} />;
};
