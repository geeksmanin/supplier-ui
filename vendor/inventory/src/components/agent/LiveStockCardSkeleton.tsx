import React from 'react';
import { Warehouse, X, RefreshCw, Clock } from 'lucide-react';
import { EphemeralLiveStockProduct } from './EphemeralLiveStockCard';

interface LiveStockCardSkeletonProps {
  product?: EphemeralLiveStockProduct | null;
  onDismiss?: () => void;
  areas: Array<{ id: string; title: string; bg: string; icon: React.ReactNode }>;
}

const cardStyle: React.CSSProperties = {
  maxWidth: 420,
  width: '100%',
  backgroundColor: '#FFFFFF',
  borderRadius: 12,
  border: '1px solid #D1D7DB',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  overflow: 'hidden',
  margin: '6px 0',
  alignSelf: 'center',
  boxSizing: 'border-box',
  animation: 'fadeInScale 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
};

const headerStripStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '8px 12px',
  backgroundColor: '#0F766E',
  color: '#FFFFFF',
};

const badgeStyle: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 600,
  backgroundColor: 'rgba(255, 255, 255, 0.2)',
  color: '#FFFFFF',
  padding: '2px 7px',
  borderRadius: 6,
  letterSpacing: '0.02em',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
};

const closeBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'rgba(255, 255, 255, 0.85)',
  cursor: 'pointer',
  padding: 4,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 4,
};

const productBarStyle: React.CSSProperties = {
  padding: '10px 12px 8px 12px',
  borderBottom: '1px solid #F0F2F5',
  backgroundColor: '#FAFAFA',
};

const summaryStripStyle: React.CSSProperties = {
  padding: '10px 12px',
  backgroundColor: '#F0FDF4',
  borderBottom: '1px solid #DCFCE7',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};

const footerStyle: React.CSSProperties = {
  padding: '4px 12px 6px 12px',
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  gap: 4,
  fontSize: 9.5,
  color: '#9CA3AF',
};

export const LiveStockCardSkeleton: React.FC<LiveStockCardSkeletonProps> = ({
  product,
  onDismiss,
  areas,
}) => {
  const unit = (product as any)?.unit || (product as any)?.base_unit || product?.unit_name || 'Units';
  const itemName = product?.variant_name || product?.item_name || (product?.variant_id ? `Item #${product.variant_id}` : 'Loading item...');
  const sku = product?.sku_code || 'N/A';

  return (
    <div
      className="ephemeral-live-stock-card ephemeral-live-stock-loading"
      data-testid="live-stock-card-loading"
      style={cardStyle}
    >
      {/* Header Strip */}
      <div style={headerStripStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1 }}>
          <Warehouse size={16} />
          <span style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>
            Live Stock Breakdown
          </span>
          <span style={badgeStyle}>
            <RefreshCw size={11} style={{ animation: 'spin 1.2s linear infinite' }} />
            Checking Ledgers...
          </span>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close live stock card"
            data-testid="live-stock-close-btn"
            style={closeBtnStyle}
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Product Info Bar */}
      <div style={productBarStyle}>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#111B21', lineHeight: 1.3 }}>
          {itemName}
        </div>
        <div style={{ fontSize: 11, color: '#667781', marginTop: 3 }}>
          SKU: {sku} • {unit}
        </div>
      </div>

      {/* Loading Summary KPI Strip */}
      <div style={summaryStripStyle}>
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 600, color: '#0F766E', textTransform: 'uppercase' }}>
            Total Stock
          </div>
          <div
            className="stock-skeleton-shimmer"
            style={{ width: 72, height: 20, borderRadius: 4, marginTop: 4 }}
          />
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, color: '#059669', textTransform: 'uppercase' }}>
            Sellable Available
          </div>
          <div
            className="stock-skeleton-shimmer"
            style={{ width: 72, height: 20, borderRadius: 4, marginTop: 4, marginLeft: 'auto' }}
          />
        </div>
      </div>

      {/* 5 Operational Locations Skeleton Rows */}
      <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 5 }}>
        {areas.map((area) => (
          <div
            key={area.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 8px',
              backgroundColor: area.bg,
              borderRadius: 6,
              fontSize: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {area.icon}
              <span style={{ fontWeight: 600, color: '#374151' }}>{area.title}</span>
            </div>
            <div
              className="stock-skeleton-shimmer"
              style={{ width: 44, height: 16, borderRadius: 4 }}
            />
          </div>
        ))}
      </div>

      {/* Footer Timestamp */}
      <div style={footerStyle}>
        <Clock size={10} />
        <span>Just now</span>
      </div>
    </div>
  );
};
