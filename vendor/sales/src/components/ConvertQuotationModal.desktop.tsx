import React from 'react';
import { Button, Contacts3DIcon, Input } from '@geeksman/core-ui';
import { X, Calendar, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { ConvertQuotationModalSubProps } from './ConvertQuotationModal.types';
import { getQuotationStatusBadgeStyle, formatQuotationStatus } from '../utils/quotationStatus';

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
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '860px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
          animation: 'fadeInScale 0.2s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 4px rgba(37, 99, 235, 0.1)',
              }}
            >
              ⚡
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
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
              <div
                style={{
                  fontSize: '0.82rem',
                  color: '#64748b',
                  marginTop: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span>Doc: <strong>{quotation.quotation_number}</strong> (v{quotation.version})</span>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Contacts3DIcon size={16} />
                  <span style={{ color: '#2563eb', fontWeight: 600 }}>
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
        <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
              <div className="spinner" style={{ margin: '0 auto 1rem', width: '28px', height: '28px', border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              <span>Loading quotation details and line items...</span>
            </div>
          ) : lines.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
              <AlertCircle size={32} color="#94a3b8" style={{ margin: '0 auto 0.5rem' }} />
              <div style={{ fontWeight: 600, color: '#334155' }}>No Convertible Line Items Found</div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px' }}>
                All quantities in this quotation have already been converted or no items exist.
              </div>
            </div>
          ) : (
            <>
              {/* Line Items Table */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>
                    Select Line Items to Convert ({totalSelectedItems} selected)
                  </span>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    You can convert partial quantities per item
                  </span>
                </div>

                <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <tr>
                        <th style={{ padding: '0.6rem 0.75rem', width: '40px', textAlign: 'center' }}>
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
                        <th style={{ padding: '0.6rem 0.75rem', color: '#475569', fontWeight: 600 }}>Item & SKU</th>
                        <th style={{ padding: '0.6rem 0.75rem', color: '#475569', fontWeight: 600, textAlign: 'center' }}>Quoted</th>
                        <th style={{ padding: '0.6rem 0.75rem', color: '#475569', fontWeight: 600, textAlign: 'center' }}>Converted</th>
                        <th style={{ padding: '0.6rem 0.75rem', color: '#475569', fontWeight: 600, textAlign: 'center' }}>Remaining</th>
                        <th style={{ padding: '0.6rem 0.75rem', color: '#475569', fontWeight: 600, textAlign: 'right' }}>Rate</th>
                        <th style={{ padding: '0.6rem 0.75rem', color: '#475569', fontWeight: 600, width: '160px', textAlign: 'center' }}>Convert Qty</th>
                        <th style={{ padding: '0.6rem 0.75rem', color: '#475569', fontWeight: 600, textAlign: 'right' }}>Line Total</th>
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
                            <td style={{ padding: '0.65rem 0.75rem', textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                checked={l.selected}
                                disabled={isFullyConverted || submitting}
                                onChange={() => onToggleLine(l.id)}
                                style={{ cursor: isFullyConverted ? 'not-allowed' : 'pointer' }}
                              />
                            </td>
                            <td style={{ padding: '0.65rem 0.75rem' }}>
                              <div style={{ fontWeight: 600, color: '#1e293b' }}>
                                {l.product_name_snapshot || 'Item'}
                              </div>
                              {l.sku && (
                                <div style={{ fontSize: '0.73rem', color: '#64748b' }}>
                                  SKU: {l.sku}
                                </div>
                              )}
                            </td>
                            <td style={{ padding: '0.65rem 0.75rem', textAlign: 'center', color: '#334155' }}>
                              {l.quantity}
                            </td>
                            <td style={{ padding: '0.65rem 0.75rem', textAlign: 'center', color: '#b45309', fontWeight: 500 }}>
                              {l.converted_quantity || 0}
                            </td>
                            <td style={{ padding: '0.65rem 0.75rem', textAlign: 'center' }}>
                              {isFullyConverted ? (
                                <span style={{ fontSize: '0.73rem', fontWeight: 600, color: '#15803d', backgroundColor: '#ecfdf5', padding: '2px 6px', borderRadius: '4px' }}>
                                  Fulfilled
                                </span>
                              ) : (
                                <span style={{ fontWeight: 600, color: '#1d4ed8' }}>
                                  {remaining}
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '0.65rem 0.75rem', textAlign: 'right', color: '#334155' }}>
                              ₹ {Number(l.unit_price || 0).toFixed(2)}
                            </td>
                            <td style={{ padding: '0.65rem 0.75rem', textAlign: 'center' }}>
                              {!isFullyConverted ? (
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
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
                                    style={{
                                      border: '1px solid #e2e8f0',
                                      borderRadius: '4px',
                                      backgroundColor: '#f8fafc',
                                      color: '#475569',
                                      fontSize: '0.68rem',
                                      padding: '3px 5px',
                                      cursor: 'pointer',
                                      fontWeight: 600,
                                    }}
                                  >
                                    Max
                                  </button>
                                </div>
                              ) : (
                                <span style={{ color: '#94a3b8' }}>-</span>
                              )}
                            </td>
                            <td style={{ padding: '0.65rem 0.75rem', textAlign: 'right', fontWeight: 600, color: '#0f172a' }}>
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
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 2fr',
                  gap: '1rem',
                  backgroundColor: '#f8fafc',
                  padding: '1rem',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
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
                  <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                    <FileText size={13} color="#475569" />
                    Conversion Notes / Reference
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Converted partial quantities from Quotation"
                    disabled={submitting}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.82rem',
                    }}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#ffffff',
          }}
        >
          <div>
            <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Estimated Order Subtotal:</span>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
              ₹ {totalConvertAmount.toFixed(2)}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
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
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 700,
                minWidth: '180px',
                justifyContent: 'center',
              }}
            >
              {submitting ? (
                <>
                  <div className="spinner" style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#ffffff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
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
