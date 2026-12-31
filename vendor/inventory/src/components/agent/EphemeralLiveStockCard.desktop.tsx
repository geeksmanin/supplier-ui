import React from 'react';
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
import { ProductSelector } from '@geeksman/catalogue';
import { EphemeralLiveStockViewProps } from './EphemeralLiveStockCard.types';
import { formatTime } from '../../utils/chatDateUtils';
import './StockAgent.css';

export const EphemeralLiveStockCardDesktop: React.FC<EphemeralLiveStockViewProps> = ({
  timestamp,
  onDismiss,
  onStockIn,
  onStockOut,
  onStockTransfer,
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
}) => {

  const areas = [
    {
      id: 'storage',
      title: 'Available (Storage)',
      quantity: storageQty,
      icon: <CheckCircle2 size={15} className="live-stock-area-val" />,
    },
    {
      id: 'gate',
      title: 'Gate Entry (Dock)',
      quantity: gateQty,
      icon: <Truck size={15} className="live-stock-area-val" />,
    },
    {
      id: 'qc',
      title: 'QC Quarantine',
      quantity: qcQty,
      icon: <ShieldCheck size={15} className="live-stock-area-val" />,
    },
    {
      id: 'reserved',
      title: 'Reserved',
      quantity: reservedQty,
      icon: <Lock size={15} className="live-stock-area-val" />,
    },
    {
      id: 'damaged',
      title: 'Damaged / Scrap',
      quantity: damagedQty,
      icon: <AlertOctagon size={15} className="live-stock-area-val" />,
    },
  ];

  // 1. In-Place Product Selector View (When no product is selected yet)
  if (!selectedProd) {
    return (
      <div className="ephemeral-live-stock-card-desktop">
        <div className="live-stock-header-strip">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
            <Warehouse size={17} />
            <span className="live-stock-header-title">Live Stock Status</span>
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="live-stock-icon-btn"
              aria-label="Close live stock card"
              title="Close"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <div className="live-stock-search-wrap">
          <div className="live-stock-search-prompt">
            Select or search a catalogue variant to inspect instant live physical inventory across operational locations.
          </div>
          <ProductSelector
            value=""
            onChange={(_val, item) => handleProductSelect(item)}
            placeholder="Search product variant, SKU or scan barcode..."
            showScanner={true}
            showPreview={false}
            scannerProps={{ showTextInput: false }}
          />
        </div>

        {/* Total Available vs Physical Banner (Blank State) */}
        <div className="live-stock-kpi-banner" style={{ opacity: 0.7 }}>
          <div>
            <div className="live-stock-kpi-label-total">Total Stock</div>
            <div className="live-stock-kpi-val-total" style={{ color: '#94A3B8' }}>
              -- <span style={{ fontSize: 12, fontWeight: 600 }}>Units</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="live-stock-kpi-label-avail">Sellable Available</div>
            <div className="live-stock-kpi-val-avail" style={{ color: '#94A3B8' }}>
              -- <span style={{ fontSize: 12, fontWeight: 600 }}>Units</span>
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {area.icon}
                <span className="live-stock-area-title">{area.title}</span>
              </div>
              <div className="live-stock-area-val" style={{ fontWeight: 600, color: '#94A3B8' }}>
                -- Units
              </div>
            </div>
          ))}
        </div>

        {/* Live Sync Timestamp Footer */}
        <div className="live-stock-footer">
          <Sparkles size={12} color="#0F766E" />
          <span>Select an item above to view live storage breakdown</span>
        </div>
      </div>
    );
  }

  // 2. In-Place Product Live Stock Breakdown View
  return (
    <div className="ephemeral-live-stock-card-desktop">
      {/* Header Strip */}
      <div className="live-stock-header-strip">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
          <Warehouse size={17} />
          <span className="live-stock-header-title">Live Stock Status</span>
          <span
            className={`live-stock-sync-badge ${
              isLive ? 'live-stock-sync-badge-live' : 'live-stock-sync-badge-cached'
            }`}
          >
            <span
              style={{
                width: 6,
                height: 6,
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
              <X size={17} />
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

      {/* Loading Skeleton inside the card */}
      {internalLoading ? (
        <div style={{ padding: '8px 16px 14px 16px' }}>
          <div
            className="stock-skeleton-shimmer"
            style={{ width: '100%', height: 56, borderRadius: 10, marginBottom: 10 }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="stock-skeleton-shimmer"
                style={{ width: '100%', height: 34, borderRadius: 8 }}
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
                {totalQty} <span style={{ fontSize: 12, fontWeight: 600 }}>{unit}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="live-stock-kpi-label-avail">Sellable Available</div>
              <div className="live-stock-kpi-val-avail">
                {storageQty} <span style={{ fontSize: 12, fontWeight: 600 }}>{unit}</span>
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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

          {/* Quick Action Buttons */}
          {(onStockIn || onStockOut || onStockTransfer) && (
            <div className="live-stock-actions-bar">
              {onStockIn && (
                <button
                  type="button"
                  onClick={() => onStockIn(selectedProd)}
                  className="live-stock-action-btn-inward"
                >
                  <Plus size={14} /> Inward
                </button>
              )}

              {onStockOut && (
                <button
                  type="button"
                  onClick={() => onStockOut(selectedProd)}
                  className="live-stock-action-btn-outward"
                >
                  <Minus size={14} /> Outward
                </button>
              )}

              {onStockTransfer && (
                <button
                  type="button"
                  onClick={() => onStockTransfer(selectedProd)}
                  className="live-stock-action-btn-transfer"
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
        <Sparkles size={12} color="#0F766E" />
        <span>Instant Ledger Audit</span>
        <span>•</span>
        <Clock size={11} />
        <span>
          {timestamp
            ? formatTime(timestamp)
            : 'Live'}
        </span>
      </div>
    </div>
  );
};
