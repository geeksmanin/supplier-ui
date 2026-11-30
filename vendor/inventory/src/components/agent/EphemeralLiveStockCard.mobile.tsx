import React, { useState, useEffect } from 'react';
import {
  Warehouse,
  X,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Lock,
  AlertOctagon,
  Plus,
  Minus,
  ArrowRightLeft,
  Clock,
  Sparkles,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useLiveInventory } from '../../hooks/useLiveInventory';
import { ProductSelector } from '@geeksman/catalogue';
import {
  EphemeralLiveStockProduct,
  EphemeralLiveStockBreakdown,
  EphemeralLiveStockCardProps,
} from './EphemeralLiveStockCard.types';
import { formatTime } from '../../utils/chatDateUtils';
import './StockAgent.css';

export const EphemeralLiveStockCardMobile: React.FC<EphemeralLiveStockCardProps> = ({
  product,
  breakdown,
  isLoading = false,
  timestamp,
  onDismiss,
  onStockIn,
  onStockOut,
  onStockTransfer,
  onSelectProduct,
  productsList,
  onSearchProducts,
  onFetchStockBreakdown,
}) => {
  const [selectedProd, setSelectedProd] = useState<EphemeralLiveStockProduct | null>(product || null);
  const [internalBreakdown, setInternalBreakdown] = useState<EphemeralLiveStockBreakdown | null>(breakdown || null);
  const [internalLoading, setInternalLoading] = useState<boolean>(isLoading);

  useEffect(() => {
    if (product) {
      setSelectedProd(product);
      // Auto-fetch authoritative stock breakdown if not already provided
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

  const handleRefresh = async () => {
    if (isRefreshing || internalLoading) return;
    setInternalLoading(true);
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

  const handleProductSelect = async (item: any) => {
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

    if (onFetchStockBreakdown) {
      try {
        if (isProductWithVariants && item.is_variant === false) {
          // Item 4: Fetch stock for ALL variants and aggregate breakdown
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
    } else {
      setInternalLoading(false);
    }
  };

  const handleClearSelectedProduct = () => {
    setSelectedProd(null);
    setInternalBreakdown(null);
    setInternalLoading(false);
  };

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

  const areas = [
    {
      id: 'storage',
      title: 'Available (Storage)',
      quantity: storageQty,
      icon: <CheckCircle2 size={14} className="live-stock-area-val" />,
    },
    {
      id: 'gate',
      title: 'Gate Entry (Dock)',
      quantity: gateQty,
      icon: <Truck size={14} className="live-stock-area-val" />,
    },
    {
      id: 'qc',
      title: 'QC Quarantine',
      quantity: qcQty,
      icon: <ShieldCheck size={14} className="live-stock-area-val" />,
    },
    {
      id: 'reserved',
      title: 'Reserved',
      quantity: reservedQty,
      icon: <Lock size={14} className="live-stock-area-val" />,
    },
    {
      id: 'damaged',
      title: 'Damaged / Scrap',
      quantity: damagedQty,
      icon: <AlertOctagon size={14} className="live-stock-area-val" />,
    },
  ];

  // 1. In-Place Product Selector View on Mobile
  if (!selectedProd) {
    return (
      <div className="ephemeral-live-stock-card-mobile">
        <div className="live-stock-header-strip">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1 }}>
            <Warehouse size={16} />
            <span className="live-stock-header-title">Live Stock Status</span>
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="live-stock-icon-btn"
              aria-label="Close live stock card"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="live-stock-search-wrap">
          <div className="live-stock-search-prompt">
            Search or scan a product to check real-time stock across all locations.
          </div>
          <ProductSelector
            value=""
            onChange={(_val, item) => handleProductSelect(item)}
            placeholder="Select product or scan barcode..."
            showScanner={true}
            showPreview={false}
            scannerProps={{ showTextInput: false }}
          />
        </div>

        {/* Total Available vs Physical Banner (Blank State) */}
        <div className="live-stock-kpi-banner" style={{ opacity: 0.7 }}>
          <div>
            <div className="live-stock-kpi-label-total">Total Stock</div>
            <div className="live-stock-kpi-val-total" style={{ color: 'var(--color-text-muted)' }}>
              -- <span style={{ fontSize: 11, fontWeight: 600 }}>Units</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="live-stock-kpi-label-avail">Sellable Available</div>
            <div className="live-stock-kpi-val-avail" style={{ color: 'var(--color-text-muted)' }}>
              -- <span style={{ fontSize: 11, fontWeight: 600 }}>Units</span>
            </div>
          </div>
        </div>

        {/* 5 Operational Locations Grid (Blank State) */}
        <div className="live-stock-areas-grid" style={{ opacity: 0.7 }}>
          {areas.map((area) => (
            <div
              key={area.id}
              className={`live-stock-area-row live-stock-area-${area.id}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {area.icon}
                <span className="live-stock-area-title">{area.title}</span>
              </div>
              <div className="live-stock-area-val" style={{ fontWeight: 600, color: 'var(--color-text-muted)' }}>
                -- Units
              </div>
            </div>
          ))}
        </div>

        {/* Live Sync Timestamp Footer */}
        <div className="live-stock-footer">
          <Sparkles size={11} color="#0F766E" />
          <span>Select an item above to view live storage breakdown</span>
        </div>
      </div>
    );
  }

  // 2. In-Place Product Live Stock Breakdown View on Mobile
  return (
    <div className="ephemeral-live-stock-card-mobile">
      {/* Header Strip */}
      <div className="live-stock-header-strip">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1 }}>
          <Warehouse size={16} />
          <span className="live-stock-header-title">Live Stock Status</span>
          <span
            className={`live-stock-sync-badge ${
              isLive ? 'live-stock-sync-badge-live' : 'live-stock-sync-badge-cached'
            }`}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: '50%',
                backgroundColor: isLive ? '#34D399' : '#CBD5E1',
                display: 'inline-block',
              }}
            />
            {isLive ? 'Live Sync' : 'Cached'}
          </span>
        </div>

        <div className="live-stock-header-actions">
          {/* Change Product Button */}
          <button
            type="button"
            onClick={handleClearSelectedProduct}
            className="live-stock-icon-btn"
            aria-label="Change product"
            title="Search another product"
          >
            <Search size={15} />
          </button>

          {/* Refresh Live Stock */}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || internalLoading}
            className="live-stock-icon-btn"
            aria-label="Refresh stock"
            title="Refresh stock from backend summary"
          >
            <RefreshCw
              size={15}
              style={{
                animation: isRefreshing || internalLoading ? 'spin 1s linear infinite' : 'none',
              }}
            />
          </button>

          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="live-stock-icon-btn"
              aria-label="Dismiss card"
              title="Dismiss from chat"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Product Information Bar */}
      <div className="live-stock-prod-info">
        <div className="live-stock-prod-title">{itemName}</div>
        <div className="live-stock-prod-meta">
          <span>
            SKU: <strong style={{ fontFamily: 'monospace' }}>{sku}</strong>
          </span>
          <span>•</span>
          <span>Unit: {unit}</span>
        </div>
      </div>

      {/* Loading Skeleton */}
      {internalLoading ? (
        <div style={{ padding: '8px 14px 12px 14px' }}>
          <div
            className="stock-skeleton-shimmer"
            style={{ width: '100%', height: 50, borderRadius: 8, marginBottom: 8 }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="stock-skeleton-shimmer"
                style={{ width: '100%', height: 32, borderRadius: 6 }}
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Total Available vs Physical Banner */}
          <div className="live-stock-kpi-banner">
            <div>
              <div className="live-stock-kpi-label-total">Total Stock</div>
              <div className="live-stock-kpi-val-total">
                {totalQty} <span style={{ fontSize: 11, fontWeight: 600 }}>{unit}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="live-stock-kpi-label-avail">Sellable Available</div>
              <div className="live-stock-kpi-val-avail">
                {storageQty} <span style={{ fontSize: 11, fontWeight: 600 }}>{unit}</span>
              </div>
            </div>
          </div>

          {/* 5 Operational Locations Grid */}
          <div className="live-stock-areas-grid">
            {areas.map((area) => (
              <div
                key={area.id}
                className={`live-stock-area-row live-stock-area-${area.id}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {area.icon}
                  <span className="live-stock-area-title">{area.title}</span>
                </div>
                <div className="live-stock-area-val" style={{ fontWeight: 700 }}>
                  {area.quantity} {unit}
                </div>
              </div>
            ))}
          </div>

          {/* Item 4: Variant Breakdown List when parent product is selected */}
          {internalBreakdown?.variant_breakdowns && internalBreakdown.variant_breakdowns.length > 0 && (
            <div style={{ marginTop: 10, padding: '10px 12px', backgroundColor: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>
                Variant Breakdown ({internalBreakdown.variant_breakdowns.length} Variants)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {internalBreakdown.variant_breakdowns.map((vb) => (
                  <div
                    key={vb.variant_id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 8px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: 6,
                      border: '1px solid #E2E8F0',
                      fontSize: 12,
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1, paddingRight: 8 }}>
                      <div style={{ fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {vb.variant_name}
                      </div>
                      {vb.sku_code && (
                        <div style={{ fontSize: 10, color: '#64748B', fontFamily: 'monospace' }}>
                          SKU: {vb.sku_code}
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <span style={{ fontWeight: 700, color: '#008069' }}>
                        {vb.storage} {vb.unit || unit}
                      </span>
                      {vb.total_stock !== vb.storage && (
                        <div style={{ fontSize: 10, color: '#64748B' }}>
                          Tot: {vb.total_stock}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Action Buttons (44px touch-friendly) */}
          {(onStockIn || onStockOut || onStockTransfer) && (
            <div className="live-stock-actions-bar">
              {onStockIn && (
                <button
                  type="button"
                  onClick={() => onStockIn(selectedProd)}
                  className="live-stock-action-btn-inward"
                  style={{ height: 40 }}
                >
                  <Plus size={14} /> Inward
                </button>
              )}

              {onStockOut && (
                <button
                  type="button"
                  onClick={() => onStockOut(selectedProd)}
                  className="live-stock-action-btn-outward"
                  style={{ height: 40 }}
                >
                  <Minus size={14} /> Outward
                </button>
              )}

              {onStockTransfer && (
                <button
                  type="button"
                  onClick={() => onStockTransfer(selectedProd)}
                  className="live-stock-action-btn-transfer"
                  style={{ height: 40 }}
                >
                  <ArrowRightLeft size={14} /> Transfer
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Live Sync Timestamp Footer */}
      <div className="live-stock-footer">
        <Sparkles size={11} color="#0F766E" />
        <span>Instant Ledger Audit</span>
        <span>•</span>
        <Clock size={10} />
        <span>
          {timestamp
            ? formatTime(timestamp)
            : 'Live'}
        </span>
      </div>
    </div>
  );
};
