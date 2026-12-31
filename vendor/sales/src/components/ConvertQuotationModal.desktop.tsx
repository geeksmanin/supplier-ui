import React from 'react';
import { Button, Contacts3DIcon, Input } from '@geeksman/core-ui';
import { X, Calendar, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { ConvertQuotationModalSubProps } from './ConvertQuotationModal.types';
import { getQuotationStatusBadgeStyle, formatQuotationStatus } from '../utils/quotationStatus';
import { convertQuotationModalStyles as s } from './ConvertQuotationModal.styles';

export const ConvertQuotationModalDesktop: React.FC<ConvertQuotationModalSubProps> = ({
  isOpen,
  onClose,
  quotation,
  loading,
  submitting,
  lines,
  expectedDeliveryDate,
  setExpectedDeliveryDate,
  notes,
  setNotes,
  onToggleLine,
  onChangeConvertQty,
  onQuickFillMax,
  onConvert,
  totalSelectedItems,
  totalConvertAmount,
}) => {
  if (!isOpen || !quotation) return null;

  const statusStyle = getQuotationStatusBadgeStyle(quotation.status);

  return (
    <div
      style={s.desktopOverlay}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        style={s.desktopCard}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={s.desktopHeader}>
          <div style={s.headerLeft}>
            <div style={s.desktopHeaderIcon}>
              ⚡
            </div>
            <div>
              <div style={s.headerTitleRow}>
                <h2 style={s.headerTitle}>
                  Convert Quotation to Sales Order
                </h2>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    backgroundColor: statusStyle.bg,
                    color: statusStyle.color,
                    border: `1px solid ${statusStyle.border}`,
                  }}
                >
                  {formatQuotationStatus(quotation.status)}
                </span>
              </div>
              <div style={s.headerSubtitle}>
                <span>Doc: <strong>{quotation.quotation_number}</strong> (v{quotation.version})</span>
                <span>•</span>
                <span style={s.customerMeta}>
                  <Contacts3DIcon size={16} />
                  <span style={s.customerName}>
                    {quotation.customer_name_snapshot || `Customer #${quotation.customer_id}`}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={submitting}
            style={{
              border: 'none',
              background: 'none',
              color: '#94a3b8',
              cursor: submitting ? 'not-allowed' : 'pointer',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body Content */}
        <div style={s.desktopBody}>
          {loading ? (
            <div style={s.skeletonList}>
              {[1, 2, 3, 4].map((k) => (
                <div key={k} style={s.skeletonRow} />
              ))}
            </div>
          ) : lines.length === 0 ? (
            <div style={s.emptyBox}>
              <AlertCircle size={32} color="#94a3b8" style={{ margin: '0 auto 0.5rem' }} />
              <div style={s.emptyTitle}>No Convertible Line Items Found</div>
              <div style={s.emptySubtitle}>
                All quantities in this quotation have already been converted or no items exist.
              </div>
            </div>
          ) : (
            <>
              {/* Line Items Table */}
              <div>
                <div style={s.tableHeaderRow}>
                  <span style={s.tableSectionTitle}>
                    Select Line Items to Convert ({totalSelectedItems} selected)
                  </span>
                  <span style={s.tableSectionHint}>
                    You can convert partial quantities per item
                  </span>
                </div>

                <div style={s.tableWrap}>
                  <table style={s.table}>
                    <thead style={s.thead}>
                      <tr>
                        <th style={s.thCheckbox}>
                          <input
                            type="checkbox"
                            checked={lines.length > 0 && lines.every((l) => l.selected || (l.quantity - l.converted_quantity <= 0))}
                            onChange={(e) => {
                              const checkAll = e.target.checked;
                              lines.forEach((l) => {
                                if ((l.quantity - l.converted_quantity > 0) && l.selected !== checkAll) {
                                  onToggleLine(l.id);
                                }
                              });
                            }}
                            style={{ cursor: 'pointer' }}
                          />
                        </th>
                        <th style={s.thCell}>Item & SKU</th>
                        <th style={s.thCellCenter}>Quoted</th>
                        <th style={s.thCellCenter}>Converted</th>
                        <th style={s.thCellCenter}>Remaining</th>
                        <th style={s.thCellRight}>Rate</th>
                        <th style={{ ...s.thCellCenter, width: '160px' }}>Convert Qty</th>
                        <th style={s.thCellRight}>Line Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lines.map((l) => {
                        const remaining = Math.max(0, l.quantity - l.converted_quantity);
                        const isFullyConverted = remaining <= 0;

                        return (
                          <tr
                            key={l.id}
                            style={{
                              borderBottom: '1px solid #f1f5f9',
                              backgroundColor: isFullyConverted ? '#f8fafc' : l.selected ? '#ffffff' : '#fafafa',
                              opacity: isFullyConverted ? 0.6 : 1,
                            }}
                          >
                            <td style={s.tdCellCenter}>
                              <input
                                type="checkbox"
                                checked={l.selected}
                                disabled={isFullyConverted || submitting}
                                onChange={() => onToggleLine(l.id)}
                                style={{ cursor: isFullyConverted ? 'not-allowed' : 'pointer' }}
                              />
                            </td>
                            <td style={s.tdCell}>
                              <div style={s.itemName}>
                                {l.product_name_snapshot || 'Item'}
                              </div>
                              {l.sku && (
                                <div style={s.itemSku}>
                                  SKU: {l.sku}
                                </div>
                              )}
                            </td>
                            <td style={s.tdCellCenter}>
                              {l.quantity}
                            </td>
                            <td style={{ ...s.tdCellCenter, color: '#b45309', fontWeight: 500 }}>
                              {l.converted_quantity || 0}
                            </td>
                            <td style={s.tdCellCenter}>
                              {isFullyConverted ? (
                                <span style={s.fulfilledBadge}>
                                  Fulfilled
                                </span>
                              ) : (
                                <span style={s.remainingQty}>
                                  {remaining}
                                </span>
                              )}
                            </td>
                            <td style={s.tdCellRight}>
                              ₹ {Number(l.unit_price || 0).toFixed(2)}
                            </td>
                            <td style={s.tdCellCenter}>
                              {!isFullyConverted ? (
                                <div style={s.qtyControlWrap}>
                                  <input
                                    type="number"
                                    min="0.01"
                                    max={remaining}
                                    step="any"
                                    disabled={!l.selected || submitting}
                                    value={l.convertQuantity || ''}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0;
                                      onChangeConvertQty(l.id, val);
                                    }}
                                    style={{
                                      width: '75px',
                                      padding: '4px 6px',
                                      borderRadius: '6px',
                                      border: l.convertQuantity > remaining ? '1px solid #ef4444' : '1px solid #cbd5e1',
                                      textAlign: 'right',
                                      fontSize: '0.82rem',
                                      fontWeight: 600,
                                      backgroundColor: l.selected ? '#ffffff' : '#f1f5f9',
                                    }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => onQuickFillMax(l.id)}
                                    disabled={!l.selected || submitting}
                                    title="Fill remaining balance"
                                    style={s.maxBtn}
                                  >
                                    Max
                                  </button>
                                </div>
                              ) : (
                                <span style={{ color: '#94a3b8' }}>-</span>
                              )}
                            </td>
                            <td style={{ ...s.tdCellRight, fontWeight: 600, color: '#0f172a' }}>
                              ₹ {(l.selected && !isFullyConverted ? (l.convertQuantity * l.unit_price) : 0).toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Order Metadata Form Fields */}
              <div style={s.metadataGrid}>
                <div>
                  <label style={s.fieldLabel}>
                    <Calendar size={13} color="#475569" />
                    Expected Delivery Date
                  </label>
                  <Input
                    type="date"
                    value={expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                    disabled={submitting}
                  />
                </div>

                <div>
                  <label style={s.fieldLabel}>
                    <FileText size={13} color="#475569" />
                    Conversion Notes / Reference
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Converted partial quantities from Quotation"
                    disabled={submitting}
                    style={s.notesInput}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div style={s.desktopFooter}>
          <div>
            <span style={s.footerSubtotalLabel}>Estimated Order Subtotal:</span>
            <div style={s.footerSubtotalValue}>
              ₹ {totalConvertAmount.toFixed(2)}
            </div>
          </div>

          <div style={s.footerActions}>
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={onConvert}
              disabled={submitting || loading || totalSelectedItems === 0 || totalConvertAmount <= 0}
              style={s.convertBtn}
            >
              {submitting ? (
                <>
                  <div className="spinner" style={s.spinnerIcon} />
                  Converting...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Convert to Sales Order
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
