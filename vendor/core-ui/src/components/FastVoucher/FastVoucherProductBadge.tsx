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
      data-testid={`fast-voucher-type-tag-${idx}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '3px',
        whiteSpace: 'nowrap',
        verticalAlign: 'middle',
        marginLeft: '6px',
        fontSize: '0.66rem',
        fontWeight: 700,
        lineHeight: 1.2,
        padding: '2px 7px',
        borderRadius: '6px',
        backgroundColor: '#e0e7ff',
        color: '#4338ca',
        border: '1px solid #c7d2fe',
      }}
    >
      🏷️ Main Product{variantCount > 0 ? ` (${variantCount})` : ''}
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
          whiteSpace: 'nowrap',
          verticalAlign: 'middle',
          marginLeft: '5px',
          padding: '2px 7px',
          fontSize: '0.66rem',
          fontWeight: 700,
          lineHeight: 1.2,
          borderRadius: '6px',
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
