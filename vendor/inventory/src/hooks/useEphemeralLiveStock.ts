import { useState, useEffect, useCallback } from 'react';
import { useLiveInventory } from './useLiveInventory';
import type {
  EphemeralLiveStockProduct,
  EphemeralLiveStockBreakdown,
  EphemeralLiveStockCardProps,
} from '../components/agent/EphemeralLiveStockCard.types';

export function useEphemeralLiveStock({
  product,
  breakdown,
  isLoading = false,
  onSelectProduct,
  onFetchStockBreakdown,
}: EphemeralLiveStockCardProps) {
  const [selectedProd, setSelectedProd] = useState<EphemeralLiveStockProduct | null>(product || null);
  const [internalBreakdown, setInternalBreakdown] = useState<EphemeralLiveStockBreakdown | null>(breakdown || null);
  const [internalLoading, setInternalLoading] = useState<boolean>(isLoading);

  useEffect(() => {
    if (product) {
      setSelectedProd(product);
      const vId = product.variant_id || (product as any).id;
      if (onFetchStockBreakdown && vId && (!breakdown || (breakdown.total_stock === 0 && Number(product.available_quantity || 0) > 0))) {
        setInternalLoading(true);
        onFetchStockBreakdown(String(vId))
          .then((bd) => {
            if (bd) setInternalBreakdown(bd);
          })
          .catch((err) => console.warn('Failed to load stock breakdown:', err))
          .finally(() => setInternalLoading(false));
      }
    }
  }, [product, onFetchStockBreakdown, breakdown]);

  useEffect(() => {
    if (breakdown !== undefined) {
      setInternalBreakdown(breakdown);
    }
  }, [breakdown]);

  useEffect(() => {
    setInternalLoading(isLoading);
  }, [isLoading]);

  const activeVariantId = selectedProd?.variant_id || (selectedProd as any)?.id;
  const { stock: liveStock, isLive, loading: isRefreshing, refresh } = useLiveInventory({
    variantId: activeVariantId,
    forceBackend: true,
  });

  const handleRefresh = useCallback(() => {
    if (isRefreshing || internalLoading) return;
    setInternalLoading(true);
    const run = async () => {
      try {
        if (onFetchStockBreakdown && activeVariantId) {
          const bd = await onFetchStockBreakdown(String(activeVariantId));
          if (bd) {
            setInternalBreakdown(bd);
          }
        }
        await refresh();
      } catch (err) {
        console.warn('Failed to refresh live stock:', err);
      } finally {
        setInternalLoading(false);
      }
    };
    void run();
  }, [isRefreshing, internalLoading, onFetchStockBreakdown, activeVariantId, refresh]);

  const handleProductSelect = useCallback((item: any) => {
    if (!item) return;
    const isProductWithVariants = Array.isArray(item.variants) && item.variants.length > 0;
    const chosen: EphemeralLiveStockProduct = {
      variant_id: item.variant_id || item.id,
      variant_name: item.variant_name || item.name,
      item_name: item.product_name || item.name,
      sku_code: item.sku || item.sku_code,
      unit: item.unit || item.base_unit || item.unit_name || item.uom || 'Units',
      base_unit: item.base_unit || item.unit || item.unit_name || item.uom || 'Units',
      unit_name: item.unit || item.base_unit || item.unit_name || item.uom || 'Units',
      available_quantity: item.available_quantity,
      is_variant: item.is_variant !== false,
      variants: item.variants || [],
    };
    setSelectedProd(chosen);
    setInternalLoading(true);

    if (onSelectProduct) {
      onSelectProduct(chosen);
    }

    if (!onFetchStockBreakdown) {
      setInternalLoading(false);
      return;
    }

    const loadBreakdown = async () => {
      try {
        if (isProductWithVariants && item.is_variant === false) {
          const variantBreakdowns: any[] = [];
          let aggStorage = 0;
          let aggGate = 0;
          let aggQC = 0;
          let aggReserved = 0;
          let aggDamaged = 0;
          let aggTotal = 0;

          await Promise.all(
            item.variants.map(async (v: any) => {
              const vId = String(v.id || v.variant_id);
              try {
                const bd = await onFetchStockBreakdown(vId);
                const s = bd?.storage ?? 0;
                const tot = bd?.total_stock ?? s;
                aggStorage += s;
                aggGate += bd?.gate_entry ?? 0;
                aggQC += bd?.qc_quarantine ?? 0;
                aggReserved += bd?.reserved ?? 0;
                aggDamaged += bd?.damaged ?? 0;
                aggTotal += tot;
                variantBreakdowns.push({
                  variant_id: vId,
                  variant_name: v.name || v.title || `Variant #${vId}`,
                  sku_code: v.sku || v.sku_code || '',
                  storage: s,
                  total_stock: tot,
                  unit: v.uom || item.uom || 'Units',
                });
              } catch (e) {
                console.warn(`Failed stock fetch for variant ${vId}:`, e);
              }
            })
          );

          setInternalBreakdown({
            storage: aggStorage,
            gate_entry: aggGate,
            qc_quarantine: aggQC,
            reserved: aggReserved,
            damaged: aggDamaged,
            total_stock: aggTotal,
            variant_breakdowns: variantBreakdowns,
          });
        } else {
          const vId = String(chosen.variant_id);
          const bd = await onFetchStockBreakdown(vId);
          if (bd) {
            setInternalBreakdown(bd);
          }
        }
      } catch (err) {
        console.warn('Failed to load stock breakdown:', err);
      } finally {
        setInternalLoading(false);
      }
    };
    void loadBreakdown();
  }, [onSelectProduct, onFetchStockBreakdown]);

  const handleClearSelectedProduct = useCallback(() => {
    setSelectedProd(null);
    setInternalBreakdown(null);
    setInternalLoading(false);
  }, []);

  const unit = selectedProd?.unit || (selectedProd as any)?.base_unit || selectedProd?.unit_name || (selectedProd as any)?.uom || 'Units';
  const itemName =
    selectedProd?.variant_name ||
    selectedProd?.item_name ||
    (selectedProd as any)?.name ||
    (selectedProd as any)?.product_name ||
    `Item #${activeVariantId || 'N/A'}`;
  const sku = selectedProd?.sku_code || (selectedProd as any)?.sku || 'N/A';

  const fallbackQty = Number(selectedProd?.available_quantity || (selectedProd as any)?.on_hand_quantity || 0);

  const storageQty =
    internalBreakdown?.storage !== undefined
      ? internalBreakdown.storage
      : liveStock?.passed_quantity !== undefined && liveStock.passed_quantity !== 0
      ? liveStock.passed_quantity
      : fallbackQty;

  const gateQty = internalBreakdown?.gate_entry ?? 0;
  const qcQty = internalBreakdown?.qc_quarantine ?? 0;
  const reservedQty = internalBreakdown?.reserved ?? 0;
  const damagedQty =
    internalBreakdown?.damaged !== undefined
      ? internalBreakdown.damaged
      : liveStock?.failed_quantity !== undefined && liveStock.failed_quantity !== 0
      ? liveStock.failed_quantity
      : Number((selectedProd as any)?.damaged_quantity || 0);

  const totalQty =
    internalBreakdown?.total_stock !== undefined
      ? internalBreakdown.total_stock
      : storageQty + gateQty + qcQty + reservedQty + damagedQty;

  return {
    selectedProd,
    internalBreakdown,
    internalLoading,
    isLive,
    isRefreshing,
    unit,
    itemName,
    sku,
    storageQty,
    gateQty,
    qcQty,
    reservedQty,
    damagedQty,
    totalQty,
    handleRefresh,
    handleProductSelect,
    handleClearSelectedProduct,
  };
}
