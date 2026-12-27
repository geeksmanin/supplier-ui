import React from 'react';
import { ProductVariantMatrixViewProps } from './ProductVariantMatrixModal.types';
import { QuickVariantCreateModal } from './QuickVariantCreateModal';

export const ProductVariantMatrixModalMobile: React.FC<ProductVariantMatrixViewProps> = ({
  isOpen,
  onClose,
  product,
  matrix,
}) => {
  const {
    rows,
    searchFilter,
    setSearchFilter,
    quickFillQty,
    setQuickFillQty,
    handleApplyQuickFill,
    filteredRows,
    selectedRows,
    totalSelectedUnits,
    totalEstimatedAmount,
    handleToggleRow,
    handleQuantityChange,
    handleAddAndClose,
    isQuickAddOpen,
    setIsQuickAddOpen,
    handleVariantCreated,
  } = matrix;

  if (!isOpen || !product) return null;

  return (
    <div
      className="matrix-mobile-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="matrix-mobile-sheet">
        <div className="matrix-mobile-header">
          <div>
            <h3 className="matrix-mobile-title">{product?.name || 'Product'}</h3>
            <span className="matrix-mobile-variant-count">{rows.length} Variants Available</span>
          </div>
          <button type="button" onClick={onClose} className="matrix-mobile-close-btn">
            ✕
          </button>
        </div>

        <div className="matrix-mobile-search-bar">
          <input
            type="text"
            placeholder="Search variant name or SKU..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="matrix-mobile-search-input"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 1rem 0.5rem 1rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>⚡ Qty:</span>
          <input
            type="number"
            min="1"
            value={quickFillQty}
            onChange={(e) => setQuickFillQty(parseInt(e.target.value, 10) || 0)}
            style={{ width: '60px', padding: '4px 6px', fontSize: '0.8rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleApplyQuickFill();
            }}
            style={{
              flex: 1,
              padding: '5px 10px',
              backgroundColor: '#eff6ff',
              color: '#2563eb',
              border: '1px solid #bfdbfe',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Apply to {selectedRows.length > 0 ? `Selected (${selectedRows.length})` : 'All'}
          </button>
          <button
            type="button"
            data-testid="matrix-add-variant-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsQuickAddOpen(true);
            }}
            style={{
              padding: '5px 10px',
              backgroundColor: '#eef2ff',
              color: '#4338ca',
              border: '1px solid #c7d2fe',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            + Add Variant
          </button>
        </div>

        <div className="matrix-mobile-body">
          {filteredRows.length === 0 ? (
            <div className="matrix-mobile-empty">
              {rows.length === 0 ? 'Loading variants...' : 'No matching variants'}
            </div>
          ) : (
            filteredRows.map((row) => (
              <div
                key={row.id}
                className={`matrix-mobile-card ${row.selected ? 'selected' : ''}`}
                onClick={() => handleToggleRow(row.id)}
              >
                <div className="matrix-mobile-card-info">
                  <div className="matrix-mobile-card-title">{row.name}</div>
                  <div className="matrix-mobile-card-sub">
                    <span>₹{row.unit_price.toFixed(2)}</span>
                    {row.sku_code && <span className="matrix-mobile-sku">SKU: {row.sku_code}</span>}
                  </div>
                </div>

                <div
                  className="matrix-mobile-stepper"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(row.id, Math.max(0, (row.quantity || 0) - 1))}
                    className="matrix-mobile-step-btn"
                  >
                    -
                  </button>
                  <span className="matrix-mobile-qty-display">{row.quantity || 0}</span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(row.id, (row.quantity || 0) + 1)}
                    className="matrix-mobile-step-btn"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="matrix-mobile-footer">
          <div>
            <div className="matrix-mobile-footer-total">₹{totalEstimatedAmount.toFixed(2)}</div>
            <div className="matrix-mobile-footer-units">{totalSelectedUnits} units selected</div>
          </div>

          <button
            type="button"
            disabled={selectedRows.length === 0}
            onClick={handleAddAndClose}
            className="matrix-mobile-submit-btn"
          >
            Add to Order
          </button>
        </div>
      </div>

      {isQuickAddOpen && (
        <QuickVariantCreateModal
          key={`quick-add-${product?.id || product?.product_id || 'variant'}`}
          isOpen={isQuickAddOpen}
          product={product}
          existingVariants={rows}
          onClose={() => setIsQuickAddOpen(false)}
          onSuccess={handleVariantCreated}
        />
      )}
    </div>
  );
};
