import React from 'react';
import { ProductVariantMatrixViewProps } from './ProductVariantMatrixModal.types';
import { AttributeFilterMultiSelect } from './AttributeFilterMultiSelect';
import { QuickVariantCreateModal } from './QuickVariantCreateModal';

export const ProductVariantMatrixModalDesktop: React.FC<ProductVariantMatrixViewProps> = ({
  isOpen,
  onClose,
  product,
  matrix,
}) => {
  const {
    rows,
    attributeFilters,
    activeAttrFilters,
    setActiveAttrFilters,
    searchFilter,
    setSearchFilter,
    quickFillQty,
    setQuickFillQty,
    filteredRows,
    isDragging,
    dragValue,
    selectedRows,
    totalSelectedUnits,
    totalEstimatedAmount,
    getOptionsForAttribute,
    handleToggleRow,
    handleSelectAllFiltered,
    handleQuantityChange,
    handleRateChange,
    handleApplyQuickFill,
    handleDoubleFillDown,
    handleAddAndClose,
    isRowInDragRange,
    isAllFilteredSelected,
    setDragStartIndex,
    setDragCurrentIndex,
    setDragValue,
    isQuickAddOpen,
    setIsQuickAddOpen,
    handleVariantCreated,
  } = matrix;

  if (!isOpen || !product) return null;

  return (
    <div
      className="matrix-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="matrix-modal-container">
        {/* 1. Modal Header */}
        <div className="matrix-modal-header">
          <div>
            <div className="matrix-header-title-wrap">
              <span className="matrix-header-badge-icon">🏷️</span>
              <h2 className="matrix-header-title">{product?.name || 'Product'}</h2>
              <span className="matrix-header-variant-count">{rows.length} Variants</span>
            </div>
            <div className="matrix-header-meta">
              {product?.brand_name && (
                <span>
                  Brand: <strong className="matrix-meta-val">{product.brand_name}</strong>
                </span>
              )}
              {product?.category_name && (
                <span>
                  Category: <strong className="matrix-meta-val">{product.category_name}</strong>
                </span>
              )}
              {product?.sku_code && (
                <span>
                  Base SKU: <code className="matrix-meta-sku">{product.sku_code}</code>
                </span>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            type="button"
            className="matrix-header-close-btn"
            title="Close dialog (Esc)"
          >
            ✕
          </button>
        </div>

        {/* 2. Action Toolbar */}
        <div className="matrix-action-bar">
          <div className="matrix-action-bar-top">
            <div className="matrix-search-box">
              <input
                type="text"
                placeholder="Filter variants by name, SKU, attribute..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="matrix-search-input"
              />
              <span className="matrix-search-icon">🔍</span>
            </div>

            <div className="matrix-quick-fill-box">
              <span className="matrix-quick-fill-label">⚡ Fill Qty:</span>
              <input
                type="number"
                min="1"
                value={quickFillQty}
                onChange={(e) => setQuickFillQty(parseInt(e.target.value, 10) || 0)}
                className="matrix-quick-fill-input"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleApplyQuickFill();
                }}
                className="matrix-btn-fill"
              >
                Apply to {selectedRows.length > 0 ? `Selected (${selectedRows.length})` : 'All'}
              </button>
              <span className="matrix-quick-fill-hint">(or drag corner handle down like Excel)</span>
              <button
                type="button"
                data-testid="matrix-add-variant-btn"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsQuickAddOpen(true);
                }}
                className="matrix-btn-add-variant"
              >
                + Add Variant
              </button>
            </div>
          </div>

          {attributeFilters.length > 0 && (
            <div className="matrix-filter-row">
              <span className="matrix-filter-heading">Filter Attributes:</span>
              {attributeFilters.map((af) => {
                const selectedVals = activeAttrFilters[af.name] || [];
                const options = getOptionsForAttribute(af.name, af.allValues);
                return (
                  <div key={af.name} className="matrix-filter-item">
                    <span className="matrix-filter-item-label">{af.name}:</span>
                    <AttributeFilterMultiSelect
                      name={af.name}
                      options={options}
                      selectedValues={selectedVals}
                      onChange={(newSelected) => {
                        setActiveAttrFilters((prev) => {
                          const next = { ...prev };
                          if (newSelected.length === 0) delete next[af.name];
                          else next[af.name] = newSelected;
                          return next;
                        });
                      }}
                    />
                  </div>
                );
              })}

              {Object.keys(activeAttrFilters).length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveAttrFilters({})}
                  className="matrix-clear-all-filters-btn"
                  title="Clear all active attribute filters"
                >
                  ✕ Clear All Filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* 3. Table */}
        <div className="matrix-table-wrap">
          <div role="table" className="matrix-table">
            <div role="rowgroup" className="matrix-thead">
              <div role="row" className="matrix-thead-row">
                <div role="columnheader" className="matrix-th-check">
                  <input
                    type="checkbox"
                    checked={isAllFilteredSelected}
                    onChange={(e) => handleSelectAllFiltered(e.target.checked)}
                    className="matrix-input-check"
                  />
                </div>
                <div role="columnheader" className="matrix-th-num">#</div>
                <div role="columnheader" className="matrix-th-name">Variant Name</div>
                <div role="columnheader" className="matrix-th-sku">SKU Code</div>
                <div role="columnheader" className="matrix-th-attrs">Attributes</div>
                <div role="columnheader" className="matrix-th-rate">Unit Rate (₹)</div>
                <div role="columnheader" className="matrix-th-qty">Quantity</div>
                <div role="columnheader" className="matrix-th-total">Total (₹)</div>
              </div>
            </div>
            <div role="rowgroup" className="matrix-tbody">
              {filteredRows.length === 0 ? (
                <div role="row">
                  <div role="cell" className="matrix-td-empty">
                    {rows.length === 0 ? 'Loading product variants or no variants configured for this product.' : 'No variants match the current search or filters.'}
                  </div>
                </div>
              ) : (
                filteredRows.map((row, idx) => {
                  const inDrag = isRowInDragRange(idx);
                  const lineTotal = Number(row.quantity || 0) * Number(row.unit_price || 0);

                  return (
                    <div
                      role="row"
                      key={row.id}
                      onMouseEnter={() => {
                        if (isDragging) setDragCurrentIndex(idx);
                      }}
                      className={`matrix-tr ${row.selected ? 'selected' : ''} ${inDrag ? 'in-drag' : ''}`}
                    >
                      <div role="cell" className="matrix-td-check">
                        <input
                          type="checkbox"
                          checked={row.selected}
                          onChange={() => handleToggleRow(row.id)}
                          className="matrix-input-check"
                        />
                      </div>
                      <div role="cell" className="matrix-td-num">
                        {idx + 1}
                      </div>
                      <div role="cell" className="matrix-td-name">
                        {row.name}
                      </div>
                      <div role="cell" className="matrix-td-sku">
                        <code className="matrix-sku-pill">{row.sku_code || '—'}</code>
                      </div>
                      <div role="cell" className="matrix-td-attrs">
                        <div className="matrix-attrs-wrap">
                          {row.attributes.length > 0 ? (
                            row.attributes.map((a, i) => (
                              <span key={i} className="matrix-attr-pill">
                                {a.name}: {a.value}
                              </span>
                            ))
                          ) : (
                            <span className="matrix-attr-default">Default</span>
                          )}
                        </div>
                      </div>
                      <div role="cell" className="matrix-td-rate">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={row.unit_price}
                          onChange={(e) => handleRateChange(row.id, parseFloat(e.target.value) || 0)}
                          className="matrix-rate-input"
                        />
                      </div>
                      <div role="cell" className="matrix-td-qty">
                        <div className="matrix-qty-box">
                          <input
                            type="number"
                            min="0"
                            value={inDrag ? dragValue : row.quantity || ''}
                            placeholder="0"
                            onChange={(e) => handleQuantityChange(row.id, parseInt(e.target.value, 10) || 0)}
                            className={`matrix-qty-input ${inDrag ? 'in-drag' : ''} ${row.selected ? 'selected' : ''}`}
                          />
                          <div
                            onMouseDown={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const currentVal = row.quantity > 0 ? row.quantity : 1;
                              setDragStartIndex(idx);
                              setDragCurrentIndex(idx);
                              setDragValue(currentVal);
                            }}
                            onDoubleClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDoubleFillDown(idx, row.quantity);
                            }}
                            title="Drag down to copy quantity across rows (Double-click to fill to end)"
                            className="matrix-drag-handle"
                          />
                        </div>
                      </div>
                      <div role="cell" className="matrix-td-total">
                        ₹{lineTotal.toFixed(2)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* 4. Footer */}
        <div className="matrix-modal-footer">
          <div className="matrix-footer-metrics">
            <div>
              <span className="matrix-metric-label">Selected Variants</span>
              <strong className="matrix-metric-val">
                {selectedRows.length} <span className="matrix-metric-muted">/ {rows.length}</span>
              </strong>
            </div>

            <div className="matrix-metric-item">
              <span className="matrix-metric-label">Total Quantity</span>
              <strong className="matrix-metric-val matrix-metric-green">
                {totalSelectedUnits} <span className="matrix-metric-muted">units</span>
              </strong>
            </div>

            <div className="matrix-metric-item">
              <span className="matrix-metric-label">Estimated Value</span>
              <strong className="matrix-metric-val matrix-metric-blue">
                ₹{totalEstimatedAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </strong>
            </div>
          </div>

          <div className="matrix-footer-actions">
            <button
              type="button"
              onClick={onClose}
              className="matrix-btn-cancel"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={selectedRows.length === 0}
              onClick={handleAddAndClose}
              className="matrix-btn-add"
            >
              Add {selectedRows.length > 0 ? `${selectedRows.length} Variants` : 'Items'} to Order ↵
            </button>
          </div>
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
