import React, { useRef, useEffect } from 'react';
import { X, Plus, PackagePlus } from 'lucide-react';
import { VoucherCatalogConfig } from './FastVoucherEntryLayout.types';
import { FastVoucherSearchResultThumb } from './FastVoucherSearchResultThumb';
import { FastVoucherResultTags } from './FastVoucherResultTags';

interface FastVoucherCatalogSearchDropdownProps {
  searchResults: any[];
  selectedResultIndex: number;
  setSelectedResultIndex: (idx: number) => void;
  handleSelectProduct: (product: any) => void;
  catalogConfig?: VoucherCatalogConfig;
  liveStockMap: Record<string, number>;
  onClose?: () => void;
  searchQuery?: string;
  onNavigateToCreateProduct?: (query?: string) => void;
  onOpenCreateVariant?: (product: any) => void;
}

export const FastVoucherCatalogSearchDropdown: React.FC<FastVoucherCatalogSearchDropdownProps> = ({
  searchResults,
  selectedResultIndex,
  setSelectedResultIndex,
  handleSelectProduct,
  catalogConfig,
  liveStockMap,
  onClose,
  searchQuery,
  onNavigateToCreateProduct,
  onOpenCreateVariant,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll dropdown when keyboard arrow keys navigate past visible viewport (e.g. > 4 items)
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    if (selectedResultIndex === 0) {
      container.scrollTop = 0;
      return;
    }

    const scrollSelectedIntoView = () => {
      if (!containerRef.current) return;
      const selectedEl = containerRef.current.querySelector<HTMLElement>(
        `[data-testid="search-result-${selectedResultIndex}"]`
      );
      if (!selectedEl) return;

      const elTop = selectedEl.offsetTop;
      const elHeight = selectedEl.offsetHeight || 50;
      const elBottom = elTop + elHeight;
      const headerOffset = 44; // Height of the sticky header

      const currentScrollTop = container.scrollTop;
      const visibleTop = currentScrollTop + headerOffset;
      const visibleBottom = currentScrollTop + container.clientHeight;

      if (elTop < visibleTop) {
        container.scrollTop = Math.max(0, elTop - headerOffset - 4);
      } else if (elBottom > visibleBottom) {
        container.scrollTop = elBottom - container.clientHeight + 8;
      }
    };

    const animFrame = requestAnimationFrame(scrollSelectedIntoView);
    return () => cancelAnimationFrame(animFrame);
  }, [selectedResultIndex]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        marginTop: '4px',
        backgroundColor: '#ffffff',
        border: '1px solid #cbd5e1',
        borderRadius: '10px',
        boxShadow: '0 12px 30px rgba(0, 0, 0, 0.14)',
        zIndex: 45,
        maxHeight: '340px',
        overflowY: 'auto',
        padding: '6px',
      }}
    >
      {/* Sticky Header with Close / Esc Action and New Product CTA */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 10px',
          borderBottom: '1px solid #e2e8f0',
          backgroundColor: '#f8fafc',
          borderRadius: '6px 6px 0 0',
          marginBottom: '4px',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>
            {searchResults.length > 0 ? `Search Results (${searchResults.length})` : 'Search Catalogue'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {catalogConfig?.allowProductCreation !== false && onNavigateToCreateProduct && (
            <button
              type="button"
              data-testid="fast-voucher-create-product-btn"
              onClick={(e) => {
                e.stopPropagation();
                onNavigateToCreateProduct(searchQuery);
              }}
              title="Create new product in catalogue (F3)"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 8px',
                borderRadius: '5px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                fontSize: '0.7rem',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(37, 99, 235, 0.2)',
                transition: 'background-color 0.15s ease',
              }}
            >
              <Plus size={12} strokeWidth={2.5} />
              <span>New Product</span>
              <span
                style={{
                  fontSize: '0.62rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.25)',
                  padding: '1px 4px',
                  borderRadius: '3px',
                  fontWeight: 800,
                }}
              >
                F3
              </span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              title="Dismiss search results (Esc)"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                padding: '2px 6px',
                borderRadius: '4px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
                color: '#64748b',
                fontSize: '0.7rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <X size={12} />
              <span>Close (Esc)</span>
            </button>
          )}
        </div>
      </div>
      {searchResults.length === 0 ? (
        <div
          data-testid="fast-voucher-no-products-found"
          style={{
            padding: '24px 16px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              backgroundColor: '#f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748b',
            }}
          >
            <PackagePlus size={20} />
          </div>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>
            {searchQuery?.trim() ? (
              <>No items found matching &quot;<span style={{ color: '#0f172a' }}>{searchQuery.trim()}</span>&quot;</>
            ) : (
              'Type to search or scan items'
            )}
          </div>
          {catalogConfig?.allowProductCreation !== false && onNavigateToCreateProduct && (
            <button
              type="button"
              data-testid="fast-voucher-empty-create-btn"
              onClick={(e) => {
                e.stopPropagation();
                onNavigateToCreateProduct(searchQuery);
              }}
              style={{
                marginTop: '4px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '6px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                fontSize: '0.78rem',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(37, 99, 235, 0.25)',
              }}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>
                Create Product {searchQuery?.trim() ? `"${searchQuery.trim()}"` : ''}
              </span>
              <span
                style={{
                  fontSize: '0.65rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.25)',
                  padding: '1px 5px',
                  borderRadius: '3px',
                  fontWeight: 800,
                }}
              >
                F3 / ↵
              </span>
            </button>
          )}
        </div>
      ) : (
        searchResults.map((res, idx) => {
        const isProduct = res._itemType === 'product';
        const isBatch = res._itemType === 'batch';
        const pName = isProduct ? res.name : (res.product?.name || res.product_name || res.name || 'Product');
        const sku = res.sku_code || res.sku || '';
        const price = Number(
          res.sale_price || res.salePrice || res.price || res.selling_price || res.unit_cost || res.mrp || 0
        );
        const isSelected = idx === selectedResultIndex;
        const variantCount = Array.isArray(res.variants) ? res.variants.length : 0;

        return (
          <div
            key={`${res._itemType || 'item'}-${res.id || idx}-${res.batch_code || ''}`}
            data-testid={`search-result-${idx}`}
            className="fast-voucher-search-result-row"
            onClick={(e) => {
              e.stopPropagation();
              handleSelectProduct(res);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '11px 14px',
              margin: '4px 2px',
              borderRadius: '8px',
              cursor: 'pointer',
              backgroundColor: isSelected ? (isProduct ? '#eef2ff' : '#eff6ff') : '#ffffff',
              border: isSelected ? (isProduct ? '2px solid #4f46e5' : '2px solid #2563eb') : '1px solid #e2e8f0',
              boxShadow: isSelected
                ? '0 0 0 2px rgba(37, 99, 235, 0.25), 0 4px 14px rgba(37, 99, 235, 0.18)'
                : '0 1px 2px rgba(0, 0, 0, 0.02)',
              transform: isSelected ? 'scale(1.002)' : 'none',
              transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
            }}
            onMouseEnter={() => setSelectedResultIndex(idx)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
              <div
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '6px',
                  backgroundColor: isSelected ? (isProduct ? '#4f46e5' : '#2563eb') : '#f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isSelected ? '#ffffff' : '#64748b',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
                  flexShrink: 0,
                }}
              >
                {idx + 1}
              </div>
              <FastVoucherSearchResultThumb item={res} alt={pName} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ lineHeight: 1.38 }}>
                  <span
                    data-testid={`fast-voucher-result-title-${idx}`}
                    style={{
                      fontWeight: 700,
                      fontSize: '0.86rem',
                      color: isSelected ? (isProduct ? '#3730a3' : '#1e40af') : '#1e293b',
                      verticalAlign: 'middle',
                    }}
                  >
                    {pName}
                  </span>
                  <FastVoucherResultTags
                    res={res}
                    idx={idx}
                    isProduct={isProduct}
                    isBatch={isBatch}
                    variantCount={variantCount}
                    catalogConfig={catalogConfig}
                    liveStockMap={liveStockMap}
                    onOpenCreateVariant={onOpenCreateVariant}
                  />
                </div>
                <div style={{ fontSize: '0.71rem', color: '#64748b', fontFamily: 'monospace', marginTop: '3px' }}>
                  {isProduct ? (
                    <>
                      {res.brand_name ? `${res.brand_name} • ` : ''}
                      {res.category_name ? `${res.category_name} • ` : ''}
                      Matrix ↳
                    </>
                  ) : (
                    <>
                      SKU: {sku || '-'} {res.tax_percent ? `• Tax: ${res.tax_percent}%` : ''}
                    </>
                  )}
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '12px' }}>
              {isProduct ? (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    backgroundColor: '#4f46e5',
                    color: '#ffffff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '5px 9px',
                    borderRadius: '6px',
                    boxShadow: '0 1px 3px rgba(79, 70, 229, 0.3)',
                  }}
                >
                  <span>Matrix Multi-Select ↳</span>
                </div>
              ) : (
                <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#2563eb' }}>
                  ₹{Number(price).toFixed(2)}
                </div>
              )}
              {isSelected && (
                <div
                  style={{
                    fontSize: '0.68rem',
                    color: isProduct ? '#4338ca' : '#1d4ed8',
                    fontWeight: 700,
                    marginTop: '2px',
                  }}
                >
                  Press Enter ↵
                </div>
              )}
            </div>
          </div>
        );
      })
    )}
    </div>
  );
};

