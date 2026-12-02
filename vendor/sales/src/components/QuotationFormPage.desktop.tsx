import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Select, DraftBanner, INDIAN_STATES_GST_OPTIONS, ImageThumbnailWithZoom, Contacts3DIcon } from '@geeksman/core-ui';
import { ArrowLeft, Plus, Trash2, ExternalLink } from 'lucide-react';
import { QuotationLineItem } from './QuotationFormPage';
import { getQuotationStatusBadgeStyle, formatQuotationStatus } from '../utils/quotationStatus';

export interface QuotationFormPageDesktopProps {
  id?: string;
  isEdit: boolean;
  isView: boolean;
  loading: boolean;
  organisations: any[];
  variants: any[];
  autoGenerateQuotationNumber: boolean;
  setAutoGenerateQuotationNumber: (val: boolean) => void;
  quotationNumber: string;
  setQuotationNumber: (val: string) => void;
  customerId: string;
  setCustomerId: (val: string) => void;
  customerNameSnapshot?: string;
  customerGstin: string;
  setCustomerGstin: (val: string) => void;
  customerPan: string;
  setCustomerPan: (val: string) => void;
  customerRegType: string;
  setCustomerRegType: (val: string) => void;
  placeOfSupply: string;
  setPlaceOfSupply: (val: string) => void;
  billingAddress: string;
  setBillingAddress: (val: string) => void;
  shippingAddress: string;
  setShippingAddress: (val: string) => void;
  status: string;
  setStatus: (val: string) => void;
  version: number;
  quotationDate: string;
  setQuotationDate: (val: string) => void;
  expiryDate: string;
  setExpiryDate: (val: string) => void;
  discountAmount: number;
  setDiscountAmount: (val: number) => void;
  taxAmount: number;
  setTaxAmount: (val: number) => void;
  notes: string;
  setNotes: (val: string) => void;
  terms: string;
  setTerms: (val: string) => void;
  lines: QuotationLineItem[];
  handleAddRow: () => void;
  handleRemoveRow: (index: number) => void;
  handleVariantChange: (index: number, variantIdVal: string) => void;
  handleQuantityChange: (index: number, val: number) => void;
  handleUnitPriceChange: (index: number, val: number) => void;
  calculatedSubtotal: number;
  calculatedGrandTotal: number;
  hasDraft: boolean;
  draftTime?: string | null;
  handleRestoreDraft: () => void;
  handleDismissDraft: () => void;
  handleCancel: () => void;
  handleSave: () => void;
  handleClearForm?: () => void;
  setIsDirty: (val: boolean) => void;
  onEditNavigate: () => void;
  onOpenConvertModal?: () => void;
  canConvert?: boolean;
}

export const QuotationFormPageDesktop: React.FC<QuotationFormPageDesktopProps> = ({
  id,
  isEdit,
  isView,
  loading,
  organisations,
  variants,
  autoGenerateQuotationNumber,
  setAutoGenerateQuotationNumber,
  quotationNumber,
  setQuotationNumber,
  customerId,
  setCustomerId,
  customerNameSnapshot,
  customerGstin,
  setCustomerGstin,
  customerPan,
  setCustomerPan,
  customerRegType,
  setCustomerRegType,
  placeOfSupply,
  setPlaceOfSupply,
  billingAddress,
  setBillingAddress,
  shippingAddress,
  setShippingAddress,
  status,
  setStatus,
  version,
  quotationDate,
  setQuotationDate,
  expiryDate,
  setExpiryDate,
  discountAmount,
  setDiscountAmount,
  taxAmount,
  setTaxAmount,
  notes,
  setNotes,
  terms,
  setTerms,
  lines,
  handleAddRow,
  handleRemoveRow,
  handleVariantChange,
  handleQuantityChange,
  handleUnitPriceChange,
  calculatedSubtotal,
  calculatedGrandTotal,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
  handleCancel,
  handleSave,
  handleClearForm,
  setIsDirty,
  onEditNavigate,
  onOpenConvertModal,
  canConvert
}) => {
  const navigate = useNavigate();
  const selectedOrg = organisations.find(o => String(o.id) === String(customerId));
  const customerName = selectedOrg?.name || customerNameSnapshot || (customerId ? `Customer #${customerId}` : '');

  if ((isEdit || isView) && loading) {
    return (
      <div style={{
        padding: '1.5rem 2rem',
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
        boxSizing: 'border-box',
        width: '100%',
        fontFamily: 'inherit'
      }}>
        {/* Shimmer header */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1rem 1.5rem',
          marginBottom: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#e2e8f0', animation: 'shimmerPulse 1.5s infinite' }} />
            <div>
              <div style={{ width: '180px', height: '14px', borderRadius: '4px', backgroundColor: '#e2e8f0', marginBottom: '6px', animation: 'shimmerPulse 1.5s infinite' }} />
              <div style={{ width: '120px', height: '12px', borderRadius: '4px', backgroundColor: '#f1f5f9', animation: 'shimmerPulse 1.5s infinite' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <div style={{ width: '100px', height: '36px', borderRadius: '8px', backgroundColor: '#e2e8f0', animation: 'shimmerPulse 1.5s infinite' }} />
            <div style={{ width: '140px', height: '36px', borderRadius: '8px', backgroundColor: '#e2e8f0', animation: 'shimmerPulse 1.5s infinite' }} />
          </div>
        </div>

        {/* Shimmer Cards */}
        {[1, 2, 3].map(cardIdx => (
          <div key={cardIdx} style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
            marginBottom: '1.25rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            <div style={{ width: '200px', height: '16px', borderRadius: '4px', backgroundColor: '#e2e8f0', marginBottom: '1.25rem', animation: 'shimmerPulse 1.5s infinite' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
              {[1, 2, 3].map(itemIdx => (
                <div key={itemIdx}>
                  <div style={{ width: '80px', height: '12px', borderRadius: '4px', backgroundColor: '#f1f5f9', marginBottom: '8px', animation: 'shimmerPulse 1.5s infinite' }} />
                  <div style={{ width: '100%', height: '38px', borderRadius: '8px', backgroundColor: '#e2e8f0', animation: 'shimmerPulse 1.5s infinite' }} />
                </div>
              ))}
            </div>
          </div>
        ))}
        <style>{`
          @keyframes shimmerPulse {
            0% { opacity: 0.6; }
            50% { opacity: 0.25; }
            100% { opacity: 0.6; }
          }
        `}</style>
      </div>
    );
  }
  return (
    <div style={{
      padding: '1.5rem 2rem',
      backgroundColor: '#f8fafc',
      minHeight: '100vh',
      boxSizing: 'border-box',
      width: '100%',
      fontFamily: 'inherit'
    }}>
      {/* Sticky Desktop Header */}
      <div style={{
        position: 'sticky',
        top: 0,
        backgroundColor: '#ffffff',
        zIndex: 50,
        margin: '-1.5rem -2rem 1.25rem -2rem',
        padding: '0.85rem 2rem',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 4px -1px rgba(0, 0, 0, 0.03)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={handleCancel}
            style={{
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '0.45rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#334155'
            }}
            title="Back to Quotations List"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
              <span style={{ cursor: 'pointer' }} onClick={handleCancel}>Quotations</span>
              <span>/</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>
                {isView ? 'View Quotation' : isEdit ? 'Edit Quotation' : 'New Quotation'}
              </span>
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0.1rem 0 0 0', color: '#0f172a' }}>
              {isView
                ? `Quotation: ${quotationNumber || `#${id}`}`
                : isEdit
                ? `Edit Quotation: ${quotationNumber || `#${id}`}`
                : 'Create New Sales Quotation'}
            </h2>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {isView ? (
            <>
              {canConvert && onOpenConvertModal && (
                <Button
                  variant="secondary"
                  onClick={onOpenConvertModal}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: '#2563eb',
                    borderColor: '#bfdbfe',
                    backgroundColor: '#eff6ff',
                    fontWeight: 700,
                  }}
                >
                  ⚡ Convert to Sales Order
                </Button>
              )}
              <Button
                variant="primary"
                onClick={onEditNavigate}
              >
                Edit Quotation
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={handleCancel}>Cancel</Button>
              <Button
                id="quotation-submit-btn"
                variant="primary"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? 'Saving...' : isEdit ? 'Update Quotation' : 'Save Quotation (Ctrl+S)'}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Unsaved Draft Banner */}
      {!isEdit && !isView && hasDraft && (
        <div style={{ marginBottom: '1rem' }}>
          <DraftBanner
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDiscard={handleDismissDraft}
          />
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left', width: '100%' }}>

        {/* SECTION 1: Customer & Quotation Essentials Card */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1.25rem 1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.6rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>📋</span>
              <span>Customer & Quotation Essentials</span>
            </h3>
            {isEdit && (
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                Quotation #{id} • Version {version}
              </span>
            )}
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '1rem',
            alignItems: 'flex-start'
          }}>
            {/* Quotation Number */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>
                  Quotation Number {!autoGenerateQuotationNumber && <span style={{ color: '#ef4444' }}>*</span>}
                </label>
                {!isEdit && !isView && (
                  <label style={{ fontSize: '0.73rem', color: '#4f46e5', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '3px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      id="auto-generate-quotation-number"
                      checked={autoGenerateQuotationNumber}
                      onChange={(e) => {
                        setAutoGenerateQuotationNumber(e.target.checked);
                        setIsDirty(true);
                      }}
                      style={{ margin: 0 }}
                    />
                    <span>Auto</span>
                  </label>
                )}
              </div>
              <Input
                placeholder={autoGenerateQuotationNumber ? 'Auto-generated sequence' : 'e.g. QT-2026-001'}
                value={autoGenerateQuotationNumber ? '' : quotationNumber}
                onChange={(e) => {
                  setQuotationNumber(e.target.value);
                  setIsDirty(true);
                }}
                disabled={autoGenerateQuotationNumber || isView}
              />
            </div>

            {/* Customer Organisation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>
                  Customer <span style={{ color: '#ef4444' }}>*</span>
                </label>
                {customerId && (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(`/#/contacts-organisations/${customerId}/360`, '_blank');
                    }}
                    style={{
                      fontSize: '0.73rem',
                      color: '#2563eb',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      cursor: 'pointer',
                    }}
                    title="Open Organisation Profile in new tab"
                  >
                    <Contacts3DIcon size={13} />
                    <span>View 360</span>
                    <ExternalLink size={11} />
                  </span>
                )}
              </div>
              {isView ? (
                <div
                  onClick={() => {
                    if (customerId) {
                      window.location.hash = `/contacts-organisations/${customerId}/360`;
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '0.45rem 0.75rem',
                    backgroundColor: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '6px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: customerId ? '#1d4ed8' : '#64748b',
                    cursor: customerId ? 'pointer' : 'default',
                    minHeight: '38px',
                    boxSizing: 'border-box'
                  }}
                  title={customerId ? "Click to jump to Organisation Profile" : undefined}
                >
                  <Contacts3DIcon size={18} />
                  <span style={{ flex: 1, textDecoration: customerId ? 'underline' : 'none' }}>
                    {customerName || (customerId ? `Customer #${customerId}` : 'No Customer')}
                  </span>
                  {customerId && <ExternalLink size={14} style={{ opacity: 0.8 }} />}
                </div>
              ) : (
                <Select
                  value={customerId}
                  onChange={(val) => {
                    setCustomerId(String(val));
                    setIsDirty(true);
                  }}
                  placeholder="Select Customer..."
                  options={[
                    { value: '', label: '-- Select Customer Organisation --' },
                    ...(customerId && !organisations.some(o => String(o.id) === String(customerId))
                      ? [{
                          value: String(customerId),
                          label: `Customer #${customerId}`
                        }]
                      : []),
                    ...organisations.map(org => {
                      const code = org.code || org.organisation_code || org.internal_code || '';
                      return {
                        value: String(org.id),
                        label: code ? `${org.name} (#${code})` : org.name
                      };
                    })
                  ]}
                />
              )}
            </div>

            {/* Quotation Date */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>
                Quotation Date
              </label>
              <Input
                type="date"
                value={quotationDate}
                onChange={(e) => {
                  setQuotationDate(e.target.value);
                  setIsDirty(true);
                }}
                disabled={isView}
              />
            </div>

            {/* Expiry Date */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>
                Expiry Date
              </label>
              <Input
                type="date"
                value={expiryDate}
                onChange={(e) => {
                  setExpiryDate(e.target.value);
                  setIsDirty(true);
                }}
                disabled={isView}
              />
            </div>

            {/* Status */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>
                Quotation Status
              </label>
              {isView ? (
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.45rem 0.75rem',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  backgroundColor: getQuotationStatusBadgeStyle(status).bg,
                  color: getQuotationStatusBadgeStyle(status).color,
                  border: `1px solid ${getQuotationStatusBadgeStyle(status).border}`,
                  minHeight: '38px',
                  boxSizing: 'border-box'
                }}>
                  {formatQuotationStatus(status)}
                </div>
              ) : (
                <Select
                  value={status}
                  onChange={(val) => {
                    setStatus(String(val));
                    setIsDirty(true);
                  }}
                  options={[
                    { value: 'NEW', label: 'New' },
                    { value: 'PARTIALLY_PROCESSED', label: 'Partially Processed' },
                    { value: 'PROCESSED', label: 'Processed' },
                    { value: 'DRAFT', label: 'Draft' },
                    { value: 'SENT', label: 'Sent to Customer' },
                    { value: 'REVISED', label: 'Revised' },
                    { value: 'ACCEPTED', label: 'Accepted' },
                    { value: 'DECLINED', label: 'Declined' },
                    { value: 'EXPIRED', label: 'Expired' },
                    { value: 'CANCELLED', label: 'Cancelled' },
                  ]}
                />
              )}
            </div>
          </div>

          {/* Statutory & GST Tax Details (Desktop & Mobile Parity) */}
          {customerId && (
            <div style={{
              marginTop: '0.25rem',
              backgroundColor: '#f8fafc',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              padding: '0.85rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.45rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    🏢 Statutory & GST Tax Information
                  </span>
                  {placeOfSupply && (
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      backgroundColor: '#eff6ff',
                      color: '#2563eb',
                      border: '1px solid #bfdbfe'
                    }}>
                      Place of Supply: {placeOfSupply}
                    </span>
                  )}
                </div>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  backgroundColor: customerGstin ? '#dcfce7' : '#f1f5f9',
                  color: customerGstin ? '#15803d' : '#64748b',
                  border: `1px solid ${customerGstin ? '#bbf7d0' : '#cbd5e1'}`,
                }}>
                  {customerRegType || (customerGstin ? 'Regular GST' : 'Unregistered')}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.75rem', alignItems: 'flex-end' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>
                    GSTIN / Tax ID
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>
                      {customerGstin || 'Not provided'}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={customerGstin}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase();
                        setCustomerGstin(val);
                        setIsDirty(true);
                        if (!customerPan && val.length >= 12) {
                          setCustomerPan(val.substring(2, 12));
                        }
                        if (val.length >= 2) {
                          const stateCode = val.substring(0, 2);
                          const matched = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCode))?.label;
                          if (matched) setPlaceOfSupply(matched);
                        }
                      }}
                      placeholder="e.g. 33AAAPJ1234A1Z5"
                      style={{
                        width: '100%',
                        padding: '0.42rem 0.65rem',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.82rem',
                        fontFamily: 'monospace',
                        fontWeight: 600,
                        color: '#1e293b',
                        boxSizing: 'border-box',
                        outline: 'none',
                        backgroundColor: '#ffffff',
                      }}
                    />
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>
                    PAN Number
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>
                      {customerPan || 'Not provided'}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={customerPan}
                      onChange={(e) => {
                        setCustomerPan(e.target.value.toUpperCase());
                        setIsDirty(true);
                      }}
                      placeholder="e.g. AAAPJ1234A"
                      style={{
                        width: '100%',
                        padding: '0.42rem 0.65rem',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.82rem',
                        fontFamily: 'monospace',
                        fontWeight: 600,
                        color: '#1e293b',
                        boxSizing: 'border-box',
                        outline: 'none',
                        backgroundColor: '#ffffff',
                      }}
                    />
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Registration Type
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
                      {customerRegType || 'Regular'}
                    </div>
                  ) : (
                    <Select
                      value={customerRegType}
                      onChange={(val) => {
                        setCustomerRegType(String(val));
                        setIsDirty(true);
                      }}
                      options={[
                        { value: 'Regular', label: 'Regular' },
                        { value: 'Composition', label: 'Composition' },
                        { value: 'Unregistered', label: 'Unregistered / Consumer' },
                        { value: 'Overseas', label: 'Overseas / SEZ' }
                      ]}
                    />
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Place of Supply
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
                      {placeOfSupply || 'Not specified'}
                    </div>
                  ) : (
                    <Select
                      value={placeOfSupply}
                      onChange={(val) => {
                        setPlaceOfSupply(String(val));
                        setIsDirty(true);
                      }}
                      placeholder="Select State / POS..."
                      options={INDIAN_STATES_GST_OPTIONS.map(opt => ({
                        value: opt.label,
                        label: opt.label
                      }))}
                    />
                  )}
                </div>
              </div>

              {/* Addresses Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Billing Address
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.82rem', color: '#334155' }}>{billingAddress || 'No billing address'}</div>
                  ) : (
                    <textarea
                      rows={2}
                      value={billingAddress}
                      onChange={(e) => { setBillingAddress(e.target.value); setIsDirty(true); }}
                      placeholder="Customer billing address..."
                      style={{
                        width: '100%',
                        padding: '0.42rem 0.65rem',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.8rem',
                        color: '#1e293b',
                        boxSizing: 'border-box',
                        outline: 'none',
                        resize: 'vertical',
                        backgroundColor: '#ffffff'
                      }}
                    />
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Shipping / Delivery Address
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.82rem', color: '#334155' }}>{shippingAddress || 'No shipping address'}</div>
                  ) : (
                    <textarea
                      rows={2}
                      value={shippingAddress}
                      onChange={(e) => { setShippingAddress(e.target.value); setIsDirty(true); }}
                      placeholder="Customer shipping / site address..."
                      style={{
                        width: '100%',
                        padding: '0.42rem 0.65rem',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.8rem',
                        color: '#1e293b',
                        boxSizing: 'border-box',
                        outline: 'none',
                        resize: 'vertical',
                        backgroundColor: '#ffffff'
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 2: Line Items Card */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1.25rem 1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.6rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>📦</span>
              <span>Items & Pricing</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>({lines.length} items)</span>
            </h3>
            {!isView && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleAddRow}
                style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
              >
                <Plus size={14} /> Add Line Item
              </Button>
            )}
          </div>

          <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 700 }}>
                  <th style={{ padding: '0.65rem 0.85rem', width: '40px' }}>#</th>
                  <th style={{ padding: '0.65rem 0.85rem', minWidth: '240px' }}>Product / Item</th>
                  <th style={{ padding: '0.65rem 0.85rem', width: '110px' }}>Quantity</th>
                  <th style={{ padding: '0.65rem 0.85rem', width: '130px' }}>Unit Price (₹)</th>
                  <th style={{ padding: '0.65rem 0.85rem', width: '130px', textAlign: 'right' }}>Total (₹)</th>
                  {!isView && <th style={{ padding: '0.65rem 0.85rem', width: '60px', textAlign: 'center' }}></th>}
                </tr>
              </thead>
              <tbody>
                {lines.map((line, idx) => {
                  const lineTotal = Number(line.quantity) * Number(line.unit_price);
                  const variantObj = variants.find(v => String(v.id) === String(line.variant_id));
                  const snap = line.product_snapshot_json && typeof line.product_snapshot_json === 'object'
                    ? line.product_snapshot_json
                    : typeof line.product_snapshot_json === 'string'
                      ? (() => { try { return JSON.parse(line.product_snapshot_json); } catch { return {}; } })()
                      : {};
                  const imageUrl = line.image_url || snap?.image_path || (Array.isArray(snap?.image_paths) && snap.image_paths[0]) || variantObj?.image_path || (Array.isArray(variantObj?.image_paths) && variantObj.image_paths[0]) || variantObj?.image_url || '';
                  const displayName = line.product_name || variantObj?.name || snap?.name || snap?.product_name || (line.variant_id ? `Product #${line.variant_id}` : `Line #${idx + 1}`);

                  return (
                    <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.65rem 0.85rem', color: '#94a3b8', fontWeight: 600 }}>{idx + 1}</td>
                      <td style={{ padding: '0.65rem 0.85rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div
                            onClick={(e) => {
                              if (line.variant_id) {
                                e.stopPropagation();
                                navigate(`/variants/${line.variant_id}`);
                              }
                            }}
                            title={line.variant_id ? `View Variant #${line.variant_id}` : undefined}
                            style={{ cursor: line.variant_id ? 'pointer' : 'default', flexShrink: 0 }}
                          >
                            <ImageThumbnailWithZoom
                              src={imageUrl}
                              alt={displayName}
                              size={38}
                              zoomSize={220}
                              rounded={8}
                            />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <Select
                              value={line.variant_id}
                              onChange={(val) => handleVariantChange(idx, String(val))}
                              disabled={isView}
                              placeholder="Select Product / Variant..."
                              options={[
                                { value: '', label: '-- Choose Product --' },
                                ...(line.variant_id && !variants.some(v => String(v.id) === String(line.variant_id))
                                  ? [{
                                      value: String(line.variant_id),
                                      label: line.product_name
                                        ? (line.sku ? `${line.product_name} (${line.sku})` : line.product_name)
                                        : `Product #${line.variant_id}`
                                    }]
                                  : []),
                                ...variants.map(v => ({
                                  value: String(v.id),
                                  label: v.sku_code ? `${v.name} (${v.sku_code})` : v.name
                                }))
                              ]}
                            />
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '0.65rem 0.85rem' }}>
                        <Input
                          type="number"
                          min={1}
                          value={line.quantity}
                          onChange={(e) => handleQuantityChange(idx, Number(e.target.value))}
                          disabled={isView}
                        />
                      </td>
                      <td style={{ padding: '0.65rem 0.85rem' }}>
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={line.unit_price}
                          onChange={(e) => handleUnitPriceChange(idx, Number(e.target.value))}
                          disabled={isView}
                        />
                      </td>
                      <td style={{ padding: '0.65rem 0.85rem', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                        ₹ {lineTotal.toFixed(2)}
                      </td>
                      {!isView && (
                        <td style={{ padding: '0.65rem 0.85rem', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(idx)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: '#ef4444',
                              cursor: 'pointer',
                              padding: '4px',
                              borderRadius: '4px'
                            }}
                            title="Remove Line Item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 3: Summary Totals & Adjustments Card */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1.25rem 1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          display: 'grid',
          gridTemplateColumns: '1fr 340px',
          gap: '1.5rem',
          alignItems: 'start'
        }}>
          {/* Notes & Terms on Left */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <h4 style={{ margin: 0, fontSize: '0.88rem', fontWeight: 700, color: '#334155' }}>
              Notes & Commercial Terms
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Customer Notes / Remarks</label>
              <textarea
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  setIsDirty(true);
                }}
                disabled={isView}
                rows={3}
                placeholder="Add quotation notes, delivery expectations, or terms..."
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  fontSize: '0.82rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Terms & Conditions</label>
              <textarea
                value={terms}
                onChange={(e) => {
                  setTerms(e.target.value);
                  setIsDirty(true);
                }}
                disabled={isView}
                rows={2}
                placeholder="Payment terms, validity clauses..."
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  fontSize: '0.82rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>
          </div>

          {/* Totals Breakdown on Right */}
          <div style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '1rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569' }}>
              <span>Subtotal:</span>
              <strong style={{ color: '#0f172a' }}>₹ {calculatedSubtotal.toFixed(2)}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', color: '#475569' }}>
              <span>Discount (₹):</span>
              <Input
                type="number"
                min={0}
                placeholder="0"
                value={discountAmount === 0 ? '' : discountAmount}
                onFocus={(e) => {
                  if (Number(e.target.value) === 0) {
                    e.target.value = '';
                  }
                  e.target.select();
                }}
                onClick={(e) => {
                  const target = e.target as HTMLInputElement;
                  if (Number(target.value) === 0) {
                    target.value = '';
                  }
                  target.select();
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  setDiscountAmount(val === '' ? 0 : Math.max(0, Number(val) || 0));
                  setIsDirty(true);
                }}
                disabled={isView}
                style={{ width: '110px', textAlign: 'right', padding: '0.3rem 0.5rem', height: '30px' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', color: '#475569' }}>
              <span>Tax (₹):</span>
              <Input
                type="number"
                min={0}
                value={taxAmount}
                onChange={(e) => {
                  setTaxAmount(Number(e.target.value));
                  setIsDirty(true);
                }}
                disabled={isView}
                style={{ width: '110px', textAlign: 'right', padding: '0.3rem 0.5rem', height: '30px' }}
              />
            </div>

            <div style={{
              borderTop: '2px dashed #cbd5e1',
              paddingTop: '0.75rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '1.05rem',
              fontWeight: 800,
              color: '#0f172a'
            }}>
              <span>Grand Total:</span>
              <span style={{ color: '#0284c7' }}>₹ {calculatedGrandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

      </form>
    </div>
  );
};
