import React from 'react';
import { Button, Select, DraftBanner, SeriesSelectorPill } from '@geeksman/core-ui';
import { Plus, Trash2 } from 'lucide-react';
import type { useSalesOrderMobileForm } from '../hooks/useSalesOrderMobileForm';
import './SalesOrderFormPage.css';

export interface SalesOrderFormPageMobileViewProps {
  form: ReturnType<typeof useSalesOrderMobileForm>;
  onClose?: () => void;
}

export const SalesOrderFormPageMobileView: React.FC<SalesOrderFormPageMobileViewProps> = ({
  form: m,
  onClose,
}) => (
  <div className="so-mobile-root">
    <div className="so-mobile-scroll">
      {!m.isEdit && m.hasDraft && (
        <DraftBanner
          draftTime={m.draftTime}
          onRestore={m.handleRestoreDraft}
          onDiscard={m.handleDismissDraft}
        />
      )}

      <div className="so-mobile-card">
        <div className="so-mobile-card-title">Customer &amp; Details</div>

        {!m.isEdit && m.documentSeries && m.documentSeries.seriesList.length > 0 && (
          <div>
            <label className="so-mobile-label">Numbering Series</label>
            <SeriesSelectorPill
              seriesList={m.documentSeries.seriesList}
              selectedSeriesId={m.documentSeries.selectedSeriesId}
              selectedSeriesCode={m.documentSeries.selectedSeriesCode}
              nextPreview={m.documentSeries.nextPreview}
              onSelectSeries={(s) => m.documentSeries.selectSeriesById(s.id)}
              compact
            />
          </div>
        )}

        <div>
          <label className="so-mobile-label">
            Customer / Organisation <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <Select
            value={m.customerId}
            onChange={(val) => m.handleCustomerChange(val as string)}
            options={m.customerOptions}
            placeholder="Select Customer..."
            {...m.customerSelectProps}
          />
        </div>

        <div>
          <label className="so-mobile-label">Order Date</label>
          <input
            type="date"
            className="so-mobile-date-input"
            value={m.orderDate}
            onChange={(e) => m.setOrderDate(e.target.value)}
          />
        </div>

        {m.customerId && (
          <div className="so-mobile-tax-box">
            <div className="so-mobile-card-header-row">
              <span className="so-mobile-tax-kicker">Statutory &amp; Tax Details</span>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: '9999px',
                  backgroundColor: m.customerGstin ? '#dcfce7' : '#f1f5f9',
                  color: m.customerGstin ? '#15803d' : '#64748b',
                  border: `1px solid ${m.customerGstin ? '#bbf7d0' : '#cbd5e1'}`,
                }}
              >
                {m.customerRegType || (m.customerGstin ? 'Regular GST' : 'Unregistered')}
              </span>
            </div>

            <div className="so-mobile-tax-grid">
              <div>
                <label className="so-mobile-sub-label">GSTIN / Tax Number</label>
                <input
                  type="text"
                  className="so-mobile-mono-input"
                  value={m.customerGstin}
                  onChange={(e) => m.handleGstinChange(e.target.value)}
                  placeholder="ENTER 15-DIGIT GSTIN"
                />
              </div>
              <div>
                <label className="so-mobile-sub-label">PAN Number</label>
                <input
                  type="text"
                  className="so-mobile-mono-input"
                  value={m.customerPan}
                  onChange={(e) => m.setCustomerPan(e.target.value.toUpperCase())}
                  placeholder="ENTER 10-DIGIT PAN"
                />
              </div>
            </div>

            {m.placeOfSupply && (
              <div className="so-mobile-pos-row">
                <span>Place of Supply:</span>
                <span style={{ fontWeight: 700, color: '#1e293b' }}>{m.placeOfSupply}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="so-mobile-card">
        <div className="so-mobile-card-title">Addresses</div>

        <div>
          <label className="so-mobile-label">Billing Address</label>
          <textarea
            rows={2}
            className="so-mobile-textarea"
            value={m.billingAddress}
            onChange={(e) => m.setBillingAddress(e.target.value)}
            placeholder="Enter billing address..."
          />
        </div>

        <div>
          <label className="so-mobile-label">Shipping / Delivery Address</label>
          <textarea
            rows={2}
            className="so-mobile-textarea"
            value={m.shippingAddress}
            onChange={(e) => m.setShippingAddress(e.target.value)}
            placeholder="Enter shipping address..."
          />
        </div>
      </div>

      <div className="so-mobile-card">
        <div className="so-mobile-card-header-row">
          <div className="so-mobile-card-title">Products ({m.lines.length})</div>
          <button type="button" className="so-mobile-add-btn" onClick={m.handleAddLine}>
            <Plus size={12} />
            <span>Add Item</span>
          </button>
        </div>

        <div className="so-mobile-lines-list">
          {m.lines.map((line, idx) => (
            <div
              key={line.id || line.variant_id || (line as any).line_id || `so_line_${line.line_no}`}
              className="so-mobile-line-card"
            >
              <div className="so-mobile-line-top">
                <span className="so-mobile-line-idx">#{idx + 1} Item</span>
                {m.lines.length > 1 && (
                  <button
                    type="button"
                    className="so-mobile-line-rm"
                    onClick={() => m.handleRemoveLine(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div>
                <Select
                  value={line.variant_id}
                  onChange={(val) => m.handleLineVariantChange(idx, val as string)}
                  options={m.variantOptions}
                  placeholder="Select Product Variant..."
                  {...m.variantSelectProps}
                />
              </div>

              <div className="so-mobile-line-grid">
                <div style={{ minWidth: 0 }}>
                  <label className="so-mobile-sub-label">Qty</label>
                  <div className="so-mobile-qty-wrap">
                    <button
                      type="button"
                      className="so-mobile-qty-btn-left"
                      onClick={() => m.handleLineQtyChange(idx, line.quantity - 1)}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      className="so-mobile-qty-input"
                      value={line.quantity}
                      onChange={(e) => m.handleLineQtyChange(idx, parseInt(e.target.value, 10) || 1)}
                    />
                    <button
                      type="button"
                      className="so-mobile-qty-btn-right"
                      onClick={() => m.handleLineQtyChange(idx, line.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div style={{ minWidth: 0 }}>
                  <label className="so-mobile-sub-label">Rate ({m.currencySymbol})</label>
                  <input
                    type="number"
                    className="so-mobile-rate-input"
                    value={line.unit_price || ''}
                    placeholder="0.00"
                    onChange={(e) => m.handleLinePriceChange(idx, parseFloat(e.target.value) || 0)}
                  />
                </div>

                <div style={{ minWidth: 0 }}>
                  <label className="so-mobile-sub-label">Total</label>
                  <div className="so-mobile-line-total">
                    {m.currencySymbol} {Number(line.line_total || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="so-mobile-card">
        <div className="so-mobile-card-title">Financial Breakdown</div>

        <div className="so-mobile-summary-row">
          <span>Subtotal:</span>
          <span>{m.currencySymbol} {m.subtotal.toFixed(2)}</span>
        </div>

        <div className="so-mobile-summary-row">
          <span>Estimated Tax (18%):</span>
          <span>{m.currencySymbol} {m.taxTotal.toFixed(2)}</span>
        </div>

        <div className="so-mobile-charges-grid">
          <div style={{ minWidth: 0 }}>
            <label className="so-mobile-sub-label">Discount ({m.currencySymbol})</label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              className="so-mobile-charge-input"
              value={m.discountAmount === 0 ? '' : m.discountAmount}
              onFocus={(e) => {
                if (Number(e.target.value) === 0) e.target.value = '';
                e.target.select();
              }}
              onChange={(e) => {
                const val = e.target.value;
                m.setDiscountAmount(val === '' ? 0 : Math.max(0, parseFloat(val) || 0));
              }}
            />
          </div>
          <div style={{ minWidth: 0 }}>
            <label className="so-mobile-sub-label">Shipping ({m.currencySymbol})</label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              className="so-mobile-charge-input"
              value={m.shippingAmount || ''}
              onChange={(e) => m.setShippingAmount(parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>

        <div className="so-mobile-grand-total">
          <span>Total Payable:</span>
          <span>{m.currencySymbol} {m.grandTotal.toFixed(2)}</span>
        </div>
      </div>

      <div className="so-mobile-card">
        <label className="so-mobile-label">Notes &amp; Remarks</label>
        <textarea
          rows={2}
          className="so-mobile-textarea"
          value={m.notes}
          onChange={(e) => m.setNotes(e.target.value)}
          placeholder="Special instructions or delivery notes..."
        />
      </div>
    </div>

    <div className="so-mobile-footer">
      {onClose && (
        <Button type="button" variant="secondary" onClick={onClose} style={{ flex: 1 }}>
          Cancel
        </Button>
      )}
      <Button
        type="button"
        variant="primary"
        onClick={m.handleSubmit}
        disabled={m.saving || m.loadingMeta}
        style={{ flex: 1.5 }}
      >
        {m.saving ? 'Creating Order...' : 'Create Order'}
      </Button>
    </div>
  </div>
);
