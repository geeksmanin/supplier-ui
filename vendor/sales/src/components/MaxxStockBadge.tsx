import React from 'react';
import { useMaxxRatesAndStock } from '../hooks/useMaxxRatesAndStock';

export interface MaxxStockBadgeProps {
  productId?: number | string;
  accountId?: number | string;
  orderQty?: number;
  showRate?: boolean;
  style?: React.CSSProperties;
}

export const MaxxStockBadge: React.FC<MaxxStockBadgeProps> = ({
  productId,
  accountId,
  orderQty,
  showRate = false,
  style,
}) => {
  const { isMaxxEnabled, stock, pdto, loading } = useMaxxRatesAndStock(productId, accountId);

  if (!isMaxxEnabled || !productId) {
    return null;
  }

  if (loading && stock === null) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '0.72rem',
          fontWeight: 600,
          color: '#64748b',
          backgroundColor: '#f1f5f9',
          padding: '2px 6px',
          borderRadius: '4px',
          ...style,
        }}
      >
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: '#94a3b8',
            animation: 'pulse 1.5s infinite',
          }}
        />
        <span>Checking Maxx stock...</span>
      </span>
    );
  }

  if (stock === null) {
    return null;
  }

  const isShortage = orderQty !== undefined && orderQty > 0 && stock < orderQty;
  const isOut = stock <= 0;

  const bg = isOut ? '#fef2f2' : isShortage ? '#fffbeb' : '#f0fdf4';
  const color = isOut ? '#b91c1c' : isShortage ? '#b45309' : '#15803d';
  const dotColor = isOut ? '#ef4444' : isShortage ? '#f59e0b' : '#22c55e';

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.74rem',
        fontWeight: 600,
        backgroundColor: bg,
        color: color,
        border: `1px solid ${isOut ? '#fecaca' : isShortage ? '#fef3c7' : '#bbf7d0'}`,
        padding: '2px 8px',
        borderRadius: '5px',
        whiteSpace: 'nowrap',
        ...style,
      }}
      title={`Live MaxxERP Available Stock: ${stock}`}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: dotColor,
          flexShrink: 0,
        }}
      />
      <span>
        {isOut ? 'Maxx: Out of Stock' : `Maxx Stock: ${stock}`}
        {isShortage && ` (Req: ${orderQty})`}
      </span>
      {showRate && pdto && pdto.SalesRate > 0 && (
        <span style={{ color: '#4338ca', marginLeft: '4px', borderLeft: '1px solid #cbd5e1', paddingLeft: '6px' }}>
          Maxx Rate: ₹{pdto.SalesRate}
        </span>
      )}
    </div>
  );
};
