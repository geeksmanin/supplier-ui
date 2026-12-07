import React from 'react';
import { Plus } from 'lucide-react';
import { VoucherCatalogConfig } from './FastVoucherEntryLayout.types';

interface FastVoucherProductBadgeProps {
  res: any;
  idx: number;
  variantCount: number;
  catalogConfig?: VoucherCatalogConfig;
  onOpenCreateVariant?: (product: any) => void;
}

export const FastVoucherProductBadge: React.FC<FastVoucherProductBadgeProps> = ({
  res,
  idx,
  variantCount,
  catalogConfig,
  onOpenCreateVariant,
}) => (
  <>
    <span
      style={{
        fontSize: '0.65rem',
        fontWeight: 800,
        padding: '2px 6px',
        borderRadius: '9999px',
        backgroundColor: '#e0e7ff',
        color: '#4338ca',
        border: '1px solid #c7d2fe',
      }}
    >
      🏷️ Main Product {variantCount > 0 ? `(${variantCount} variants)` : ''}
    </span>
    {catalogConfig?.renderCreateVariant && onOpenCreateVariant && (
      <button
        type="button"
        data-testid={`fast-voucher-create-variant-btn-${idx}`}
        onClick={(e) => {
          e.stopPropagation();
          onOpenCreateVariant(res);
        }}
        title="Create new variant for this product"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
          padding: '2px 7px',
          fontSize: '0.68rem',
          fontWeight: 700,
          borderRadius: '9999px',
          border: '1px solid #818cf8',
          backgroundColor: '#eef2ff',
          color: '#4338ca',
          cursor: 'pointer',
        }}
      >
        <Plus size={11} />
        Variant
      </button>
    )}
  </>
);
