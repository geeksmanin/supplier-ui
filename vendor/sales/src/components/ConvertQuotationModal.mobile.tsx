import React from 'react';
import { Button, Contacts3DIcon, Input } from '@geeksman/core-ui';
import { X, Calendar, FileText, CheckCircle2, AlertCircle, Plus, Minus } from 'lucide-react';
import { ConvertQuotationModalSubProps } from './ConvertQuotationModal.types';
import { getQuotationStatusBadgeStyle, formatQuotationStatus } from '../utils/quotationStatus';

export const ConvertQuotationModalMobile: React.FC<ConvertQuotationModalSubProps> = ({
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
        backgroundColor: 'rgba(15, 23, 42, 0.7)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 -10px 25px rgba(0, 0, 0, 0.2)',
          overflow: 'hidden',
          animation: 'slideUp 0.25s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '8px', paddingBottom: '4px' }}>
          <div style={{ width: '36px', height: '4px', borderRadius: '9999px', backgroundColor: '#cbd5e1' }} />
        </div>

        {/* Mobile Header */}
        <div
          style={{
            padding: '0.75rem 1rem 0.9rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                Convert to Sales Order
              </span>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '9999px',
                  backgroundColor: statusStyle.bg,
                  color: statusStyle.color,
                  border: `1px solid ${statusStyle.border}`,
                }}
              >
                {formatQuotationStatus(quotation.status)}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
              <Contacts3DIcon size={14} />
              <span style={{ color: '#2563eb', fontWeight: 600 }}>
                {quotation.customer_name_snapshot || `Customer #${quotation.customer_id}`}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={submitting}
            style={{
              border: 'none',
              background: '#f1f5f9',
              color: '#64748b',
              cursor: submitting ? 'not-allowed' : 'pointer',
              padding: '6px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Items list */}
        <div
          style={{
            padding: '1rem',
            overflowY: 'auto',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          {loading ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#64748b' }}>
              <div className="spinner" style={{ margin: '0 auto 0.75rem', width: '24px', height: '24px', border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              <span style={{ fontSize: '0.82rem' }}>Loading quotation lines...</span>
            </div>
          ) : lines.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
              <AlertCircle size={28} color="#94a3b8" style={{ margin: '0 auto 0.5rem' }} />
              <div style={{ fontWeight: 600, color: '#334155', fontSize: '0.88rem' }}>No Convertible Items</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                All quantities are fulfilled or no lines available.
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                  Select Items ({totalSelectedItems} of {lines.length})
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Doc: {quotation.quotation_number}
                </span>
              </div>

              {/* Items Cards */}
              {lines.map((l) => {
                const remaining = Math.max(0, l.quantity - l.converted_quantity);
                const isFullyConverted = remaining <= 0;

                return (
                  <div
                    key={l.id}
                    style={{
                      backgroundColor: isFullyConverted ? '#f8fafc' : l.selected ? '#ffffff' : '#fafafa',
                      border: l.selected ? '1px solid #93c5fd' : '1px solid #e2e8f0',
                      borderRadius: '12px',
                      padding: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.6rem',
                      boxShadow: l.selected ? '0 2px 4px rgba(37, 99, 235, 0.06)' : 'none',
                      opacity: isFullyConverted ? 0.6 : 1,
                    }}
                  >
                    {/* Item Top Row */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                      <input
                        type="checkbox"
                        checked={l.selected}
                        disabled={isFullyConverted || submitting}
                        onChange={() => onToggleLine(l.id)}
                        style={{ marginTop: '3px', cursor: isFullyConverted ? 'not-allowed' : 'pointer' }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a', wordBreak: 'break-word' }}>
                          {l.product_name_snapshot || 'Item'}
                        </div>
                        {l.sku && (
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                            SKU: {l.sku}
                          </div>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>
                          ₹ {Number(l.unit_price || 0).toFixed(2)}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>each</div>
                      </div>
                    </div>

                    {/* Quantity Indicators */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: '#f8fafc',
                        padding: '6px 8px',
                        borderRadius: '8px',
                        fontSize: '0.74rem',
                      }}
                    >
                      <span>Quoted: <strong>{l.quantity}</strong></span>
                      <span>Converted: <strong style={{ color: '#b45309' }}>{l.converted_quantity || 0}</strong></span>
                      <span>
                        Remaining:{' '}
                        {isFullyConverted ? (
                          <span style={{ color: '#15803d', fontWeight: 700 }}>0 (Fulfilled)</span>
                        ) : (
                          <strong style={{ color: '#1d4ed8' }}>{remaining}</strong>
                        )}
                      </span>
                    </div>

                    {/* Quantity Stepper Controller */}
                    {!isFullyConverted && l.selected && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '2px' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155' }}>
                          Convert Qty:
                        </span>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={() => onChangeConvertQty(l.id, Math.max(1, (l.convertQuantity || 1) - 1))}
                            disabled={submitting || (l.convertQuantity <= 1)}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              background: '#f8fafc',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Minus size={13} />
                          </button>

                          <input
                            type="number"
                            min="0.01"
                            max={remaining}
                            step="any"
                            value={l.convertQuantity || ''}
                            onChange={(e) => onChangeConvertQty(l.id, parseFloat(e.target.value) || 0)}
                            style={{
                              width: '65px',
                              padding: '4px 6px',
                              borderRadius: '6px',
                              border: l.convertQuantity > remaining ? '1px solid #ef4444' : '1px solid #cbd5e1',
                              textAlign: 'center',
                              fontSize: '0.82rem',
                              fontWeight: 700,
                            }}
                          />

                          <button
                            type="button"
                            onClick={() => onChangeConvertQty(l.id, Math.min(remaining, (l.convertQuantity || 0) + 1))}
                            disabled={submitting || (l.convertQuantity >= remaining)}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              background: '#f8fafc',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Plus size={13} />
                          </button>

                          <button
                            type="button"
                            onClick={() => onQuickFillMax(l.id)}
                            disabled={submitting}
                            style={{
                              border: '1px solid #bfdbfe',
                              backgroundColor: '#eff6ff',
                              color: '#1d4ed8',
                              fontSize: '0.72rem',
                              padding: '4px 8px',
                              borderRadius: '6px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Max
                          </button>
                        </div>
                      </div>
                    )}

                    {l.selected && !isFullyConverted && (
                      <div style={{ textAlign: 'right', fontSize: '0.78rem', color: '#64748b' }}>
                        Item Total: <strong style={{ color: '#0f172a' }}>₹ {(l.convertQuantity * l.unit_price).toFixed(2)}</strong>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Order Metadata Form Fields */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  backgroundColor: '#f8fafc',
                  padding: '0.85rem',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  marginTop: '0.25rem',
                }}
              >
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '3px' }}>
                    <Calendar size={12} color="#475569" />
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
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '3px' }}>
                    <FileText size={12} color="#475569" />
                    Notes / Internal Reference
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Converted from Quotation"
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

        {/* Sticky Mobile Bottom Bar */}
        <div
          style={{
            padding: '0.85rem 1rem',
            borderTop: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div>
            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Est. Total:</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              ₹ {totalConvertAmount.toFixed(2)}
            </div>
          </div>

          <Button
            variant="primary"
            onClick={onConvert}
            disabled={submitting || loading || totalSelectedItems === 0 || totalConvertAmount <= 0}
            style={{
              flex: 1,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontWeight: 700,
              padding: '0.7rem 1rem',
            }}
          >
            {submitting ? (
              <>
                <div className="spinner" style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#ffffff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                Converting...
              </>
            ) : (
              <>
                <CheckCircle2 size={16} />
                Convert to Order
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
