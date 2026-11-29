import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Select, DraftBanner, INDIAN_STATES_GST_OPTIONS, ImageThumbnailWithZoom, Contacts3DIcon } from '@geeksman/core-ui';
import { ArrowLeft, Plus, Trash2, ExternalLink } from 'lucide-react';
import { QuotationLineItem } from './QuotationFormPage';
import { getQuotationStatusBadgeStyle, formatQuotationStatus } from '../utils/quotationStatus';

export interface QuotationFormPageMobileProps {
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
  setIsDirty: (dirty: boolean) => void;
  onEditNavigate?: () => void;
  onOpenConvertModal?: () => void;
  canConvert?: boolean;
}

export const QuotationFormPageMobile: React.FC<QuotationFormPageMobileProps> = ({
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
  setIsDirty,
  onEditNavigate,
  onOpenConvertModal,
  canConvert
}) => {
  const navigate = useNavigate();
  const currencySymbol = '₹';
  const selectedOrg = organisations.find(o => String(o.id) === String(customerId));
  const customerName = selectedOrg?.name || customerNameSnapshot || (customerId ? `Customer #${customerId}` : '');

  if ((isEdit || isView) && loading) {
    return (
      <div style={{
        padding: '1rem',
        paddingBottom: '5.5rem',
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
        boxSizing: 'border-box',
        width: '100%',
        fontFamily: 'inherit'
      }}>
        {/* Mobile Header Skeleton */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#e2e8f0', animation: 'shimmerPulse 1.5s infinite' }} />
          <div style={{ flex: 1 }}>
            <div style={{ width: '140px', height: '16px', borderRadius: '4px', backgroundColor: '#e2e8f0', marginBottom: '4px', animation: 'shimmerPulse 1.5s infinite' }} />
            <div style={{ width: '80px', height: '12px', borderRadius: '4px', backgroundColor: '#f1f5f9', animation: 'shimmerPulse 1.5s infinite' }} />
          </div>
        </div>

        {/* Mobile Card Skeletons */}
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1rem',
            marginBottom: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            <div style={{ width: '120px', height: '14px', borderRadius: '4px', backgroundColor: '#e2e8f0', marginBottom: '1rem', animation: 'shimmerPulse 1.5s infinite' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ width: '100%', height: '38px', borderRadius: '8px', backgroundColor: '#f1f5f9', animation: 'shimmerPulse 1.5s infinite' }} />
              <div style={{ width: '100%', height: '38px', borderRadius: '8px', backgroundColor: '#f1f5f9', animation: 'shimmerPulse 1.5s infinite' }} />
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
      padding: '1rem',
      paddingBottom: '5.5rem', // Space for sticky bottom bar
      backgroundColor: '#f8fafc',
      minHeight: '100vh',
      boxSizing: 'border-box',
      width: '100%',
      fontFamily: 'inherit'
    }}>
      {/* Mobile Top Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        marginBottom: '1rem'
      }}>
        <button
          type="button"
          onClick={handleCancel}
          style={{
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            padding: '0.5rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#334155'
          }}
          title="Back to Quotations List"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>
            {isView ? 'View Quotation' : isEdit ? 'Edit Quotation' : 'New Quotation'}
          </div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
            {isView
              ? `Quotation #${id}`
              : isEdit
              ? `Edit #${id}`
              : 'New Quotation'}
          </h2>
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

      <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>

        {/* Section 1: Core Details Card */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
        }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
            Customer & Details
          </h3>

          {/* Quotation Number */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>
                Quotation Number {!autoGenerateQuotationNumber && <span style={{ color: '#ef4444' }}>*</span>}
              </label>
              {!isEdit && !isView && (
                <label style={{ fontSize: '0.72rem', color: '#4f46e5', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <input
                    type="checkbox"
                    id="auto-generate-quotation-number-mobile"
                    checked={autoGenerateQuotationNumber}
                    onChange={(e) => {
                      setAutoGenerateQuotationNumber(e.target.checked);
                      setIsDirty(true);
                    }}
                  />
                  <span>Auto</span>
                </label>
              )}
            </div>
            <Input
              placeholder={autoGenerateQuotationNumber ? 'Auto-generated sequence' : 'QT-2026-001'}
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
                    window.location.hash = `/contacts-organisations/${customerId}/360`;
                  }}
                  style={{
                    fontSize: '0.72rem',
                    color: '#2563eb',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    cursor: 'pointer',
                  }}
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
                  padding: '0.5rem 0.75rem',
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
                  { value: '', label: '-- Select Customer --' },
                  ...organisations.map(org => ({
                    value: String(org.id),
                    label: org.name
                  })),
                  ...(customerId && !organisations.some(o => String(o.id) === String(customerId)) ? [{
                    value: String(customerId),
                    label: `Customer #${customerId}`
                  }] : [])
                ]}
              />
            )}
          </div>

          {/* Statutory & Tax Details Card */}
          {customerId && (
            <div style={{
              backgroundColor: '#f8fafc',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              padding: '0.65rem 0.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Statutory & Tax Details
                </span>
                <span style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: '9999px',
                  backgroundColor: customerGstin ? '#dcfce7' : '#f1f5f9',
                  color: customerGstin ? '#15803d' : '#64748b',
                  border: `1px solid ${customerGstin ? '#bbf7d0' : '#cbd5e1'}`,
                }}>
                  {customerRegType || (customerGstin ? 'Regular GST' : 'Unregistered')}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.66rem', color: '#64748b', fontWeight: 600, marginBottom: '0.15rem' }}>
                    GSTIN / Tax ID
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>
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
                      placeholder="15-DIGIT GSTIN"
                      style={{
                        width: '100%',
                        padding: '0.4rem 0.5rem',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.75rem',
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
                  <label style={{ display: 'block', fontSize: '0.66rem', color: '#64748b', fontWeight: 600, marginBottom: '0.15rem' }}>
                    PAN Number
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>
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
                      placeholder="10-DIGIT PAN"
                      style={{
                        width: '100%',
                        padding: '0.4rem 0.5rem',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.75rem',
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
              </div>

              {placeOfSupply && (
                <div style={{ fontSize: '0.68rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>Place of Supply:</span>
                  <span style={{ fontWeight: 700, color: '#1e293b' }}>{placeOfSupply}</span>
                </div>
              )}
            </div>
          )}

          {/* Addresses Row */}
          {customerId && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600, marginBottom: '0.15rem' }}>
                  Billing Address
                </label>
                {isView ? (
                  <div style={{ fontSize: '0.75rem', color: '#334155' }}>{billingAddress || 'No billing address'}</div>
                ) : (
                  <textarea
                    rows={2}
                    value={billingAddress}
                    onChange={(e) => { setBillingAddress(e.target.value); setIsDirty(true); }}
                    placeholder="Billing address..."
                    style={{
                      width: '100%',
                      padding: '0.4rem 0.5rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.75rem',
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
                <label style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600, marginBottom: '0.15rem' }}>
                  Shipping Address
                </label>
                {isView ? (
                  <div style={{ fontSize: '0.75rem', color: '#334155' }}>{shippingAddress || 'No shipping address'}</div>
                ) : (
                  <textarea
                    rows={2}
                    value={shippingAddress}
                    onChange={(e) => { setShippingAddress(e.target.value); setIsDirty(true); }}
                    placeholder="Shipping address..."
                    style={{
                      width: '100%',
                      padding: '0.4rem 0.5rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.75rem',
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
          )}

          {/* Quotation Date */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>Quotation Date</label>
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
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>Expiry Date</label>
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
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>Status</label>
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
                  { value: 'SENT', label: 'Sent' },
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

        {/* SECTION 2: Line Items Cards */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
              Line Items ({lines.length})
            </h3>
            {!isView && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleAddRow}
                style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              >
                <Plus size={13} /> Add Item
              </Button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {lines.map((line, idx) => {
              const variantObj = variants.find(v => String(v.id) === String(line.variant_id));
              const snap = line.product_snapshot_json && typeof line.product_snapshot_json === 'object'
                ? line.product_snapshot_json
                : typeof line.product_snapshot_json === 'string'
                  ? (() => { try { return JSON.parse(line.product_snapshot_json); } catch { return {}; } })()
                  : {};
              const imageUrl = line.image_url || snap?.image_path || (Array.isArray(snap?.image_paths) && snap.image_paths[0]) || variantObj?.image_path || (Array.isArray(variantObj?.image_paths) && variantObj.image_paths[0]) || variantObj?.image_url || '';
              const displayName = line.product_name || variantObj?.name || snap?.name || snap?.product_name || (line.variant_id ? `Product #${line.variant_id}` : `Item #${idx + 1}`);
              const lineTotal = Number(line.quantity) * Number(line.unit_price);

              return (
                <div key={idx} style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  backgroundColor: '#f8fafc',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Item #{idx + 1}</span>
                    {!isView && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(idx)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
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
                        zoomSize={180}
                        rounded={8}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Select
                        value={line.variant_id}
                        onChange={(val) => handleVariantChange(idx, String(val))}
                        disabled={isView}
                        placeholder="Select Product..."
                        options={[
                          { value: '', label: '-- Choose Product --' },
                          ...variants.map(v => ({
                            value: String(v.id),
                            label: v.sku_code ? `${v.name} (${v.sku_code})` : v.name
                          })),
                          ...(line.variant_id && !variants.some(v => String(v.id) === String(line.variant_id)) ? [{
                            value: String(line.variant_id),
                            label: line.product_name ? `${line.product_name}${line.sku ? ` (${line.sku})` : ''}` : `Product #${line.variant_id}`
                          }] : [])
                        ]}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <div>
                      <label style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', marginBottom: '2px' }}>Quantity</label>
                      <Input
                        type="number"
                        min={1}
                        value={line.quantity}
                        onChange={(e) => handleQuantityChange(idx, Number(e.target.value))}
                        disabled={isView}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', marginBottom: '2px' }}>Price (₹)</label>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        value={line.unit_price}
                        onChange={(e) => handleUnitPriceChange(idx, Number(e.target.value))}
                        disabled={isView}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', paddingTop: '0.25rem', borderTop: '1px dashed #e2e8f0' }}>
                    <span>Line Total:</span>
                    <span>₹ {lineTotal.toFixed(2)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 3: Notes & Totals */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem'
        }}>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>Notes</label>
            <textarea
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setIsDirty(true);
              }}
              disabled={isView}
              rows={2}
              placeholder="Quotation notes..."
              style={{
                width: '100%',
                padding: '0.5rem',
                fontSize: '0.8rem',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '0.85rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            fontSize: '0.8rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
              <span>Subtotal:</span>
              <strong style={{ color: '#0f172a' }}>₹ {calculatedSubtotal.toFixed(2)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#64748b' }}>Discount (₹):</span>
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
                style={{ width: '90px', textAlign: 'right', padding: '0.2rem 0.4rem', height: '28px' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#64748b' }}>Tax (₹):</span>
              <Input
                type="number"
                min={0}
                value={taxAmount}
                onChange={(e) => {
                  setTaxAmount(Number(e.target.value));
                  setIsDirty(true);
                }}
                disabled={isView}
                style={{ width: '90px', textAlign: 'right', padding: '0.2rem 0.4rem', height: '28px' }}
              />
            </div>
            <div style={{
              borderTop: '1px dashed #cbd5e1',
              paddingTop: '0.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.95rem',
              fontWeight: 800,
              color: '#0f172a'
            }}>
              <span>Grand Total:</span>
              <span style={{ color: '#0284c7' }}>₹ {calculatedGrandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

      </form>

      {/* Sticky Bottom Action Bar for Mobile */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        gap: '0.5rem',
        zIndex: 100,
        boxShadow: '0 -4px 6px -1px rgba(0,0,0,0.05)'
      }}>
        {isView ? (
          <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
            {canConvert && onOpenConvertModal && (
              <Button
                variant="secondary"
                onClick={onOpenConvertModal}
                style={{
                  flex: 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  color: '#2563eb',
                  borderColor: '#bfdbfe',
                  backgroundColor: '#eff6ff',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}
              >
                ⚡ Convert
              </Button>
            )}
            <Button
              variant="primary"
              onClick={onEditNavigate}
              style={{ flex: 1 }}
            >
              Edit Quotation
            </Button>
          </div>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={handleCancel}
              style={{ flex: 1 }}
            >
              Cancel
            </Button>
            <Button
              id="quotation-submit-btn-mobile"
              variant="primary"
              onClick={handleSave}
              disabled={loading}
              style={{ flex: 2 }}
            >
              {loading ? 'Saving...' : isEdit ? 'Update Quotation' : 'Save Quotation'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
