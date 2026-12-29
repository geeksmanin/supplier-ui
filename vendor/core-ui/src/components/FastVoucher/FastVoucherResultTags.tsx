import React from 'react';
import { VoucherCatalogConfig } from './FastVoucherEntryLayout.types';
import { FastVoucherProductBadge } from './FastVoucherProductBadge';

interface FastVoucherResultTagsProps {
  res: any;
  idx: number;
  isProduct: boolean;
  isBatch: boolean;
  variantCount: number;
  catalogConfig?: VoucherCatalogConfig;
  liveStockMap: Record<string, number>;
  onOpenCreateVariant?: (product: any) => void;
}

const INLINE_COMPACT_TAG_BASE: React.CSSProperties = {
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
};

export const FastVoucherResultTags: React.FC<FastVoucherResultTagsProps> = ({
  res,
  idx,
  isProduct,
  isBatch,
  variantCount,
  catalogConfig,
  liveStockMap,
  onOpenCreateVariant,
}) => {
  const vId = String(res.id || res.variant_id || '');
  const hasStock =
    liveStockMap[vId] !== undefined ||
    res.available_quantity !== undefined ||
    res.stock !== undefined ||
    res.current_stock !== undefined;
  const stockQty =
    liveStockMap[vId] !== undefined
      ? liveStockMap[vId]
      : Number(res.available_quantity ?? res.stock ?? res.current_stock ?? 0);

  return (
    <span data-testid={`fast-voucher-result-tags-${idx}`} style={{ display: 'inline' }}>
      {isProduct ? (
        <FastVoucherProductBadge
          res={res}
          idx={idx}
          variantCount={variantCount}
          catalogConfig={catalogConfig}
          onOpenCreateVariant={onOpenCreateVariant}
        />
      ) : isBatch ? (
        <span
          data-testid={`fast-voucher-type-tag-${idx}`}
          style={{
            ...INLINE_COMPACT_TAG_BASE,
            backgroundColor: '#e0e7ff',
            color: '#3730a3',
            border: '1px solid #c7d2fe',
          }}
        >
          Batch: {res.batch_display_name || res.batch_code}
        </span>
      ) : (
        <span
          data-testid={`fast-voucher-type-tag-${idx}`}
          style={{
            ...INLINE_COMPACT_TAG_BASE,
            backgroundColor: '#f1f5f9',
            color: '#475569',
            border: '1px solid #e2e8f0',
          }}
        >
          Variant
        </span>
      )}
      {catalogConfig?.showStock !== false && !isProduct && (
        <span
          data-testid={`fast-voucher-stock-tag-${idx}`}
          style={{
            ...INLINE_COMPACT_TAG_BASE,
            backgroundColor: stockQty > 0 ? '#dcfce7' : hasStock ? '#fee2e2' : '#f1f5f9',
            color: stockQty > 0 ? '#166534' : hasStock ? '#991b1b' : '#64748b',
            border:
              stockQty > 0 ? '1px solid #bbf7d0' : hasStock ? '1px solid #fecaca' : '1px solid #e2e8f0',
            transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
          }}
        >
          {hasStock ? (stockQty > 0 ? `🟢 Stock: ${stockQty}` : `🔴 Out of Stock`) : `⏳ Stock: ...`}
        </span>
      )}
    </span>
  );
};
