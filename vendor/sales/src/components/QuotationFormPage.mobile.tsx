import React from 'react';
import { Button, Input, Select, DraftBanner, Contacts3DIcon } from '@geeksman/core-ui';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { getQuotationStatusBadgeStyle, formatQuotationStatus } from '../utils/quotationStatus';
import type { QuotationFormPageProps } from './QuotationFormPage.types';
import { QuotationFormSkeleton } from './QuotationFormSkeleton';
import { QuotationFormStatutorySection } from './QuotationFormStatutorySection';
import { QuotationFormLineItemsSection } from './QuotationFormLineItemsSection';
import { QuotationFormSummarySection } from './QuotationFormSummarySection';

export const QuotationFormPageMobile: React.FC<QuotationFormPageProps> = (props) => {
  const {
    id, isEdit, isView, loading, organisations, variants,
    autoGenerateQuotationNumber, setAutoGenerateQuotationNumber,
    quotationNumber, setQuotationNumber, customerId, setCustomerId, customerNameSnapshot,
    customerGstin, setCustomerGstin, customerPan, setCustomerPan,
    customerRegType, setCustomerRegType, placeOfSupply, setPlaceOfSupply,
    billingAddress, setBillingAddress, shippingAddress, setShippingAddress,
    status, setStatus, version, quotationDate, setQuotationDate, expiryDate, setExpiryDate,
    discountAmount, setDiscountAmount, taxAmount, setTaxAmount, notes, setNotes, terms, setTerms,
    lines, handleAddRow, handleRemoveRow, handleVariantChange, handleQuantityChange, handleUnitPriceChange,
    calculatedSubtotal, calculatedGrandTotal, hasDraft, draftTime,
    handleRestoreDraft, handleDismissDraft, handleCancel, handleSave,
    setIsDirty, onEditNavigate, onViewVariant, onOpenConvertModal, canConvert,
  } = props;
  const currencySymbol = '₹';
  const selectedOrg = organisations.find(o => String(o.id) === String(customerId));
  const customerName = selectedOrg?.name || customerNameSnapshot || (customerId ? `Customer #${customerId}` : '');

  if ((isEdit || isView) && loading) {
    return <QuotationFormSkeleton variant="mobile" />;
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

          <QuotationFormStatutorySection
            variant="mobile"
            isView={isView}
            customerId={customerId}
            customerGstin={customerGstin}
            setCustomerGstin={setCustomerGstin}
            customerPan={customerPan}
            setCustomerPan={setCustomerPan}
            customerRegType={customerRegType}
            setCustomerRegType={setCustomerRegType}
            placeOfSupply={placeOfSupply}
            setPlaceOfSupply={setPlaceOfSupply}
            billingAddress={billingAddress}
            setBillingAddress={setBillingAddress}
            shippingAddress={shippingAddress}
            setShippingAddress={setShippingAddress}
            setIsDirty={setIsDirty}
          />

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

        <QuotationFormLineItemsSection
          variant="mobile"
          isView={isView}
          lines={lines}
          variants={variants}
          handleAddRow={handleAddRow}
          handleRemoveRow={handleRemoveRow}
          handleVariantChange={handleVariantChange}
          handleQuantityChange={handleQuantityChange}
          handleUnitPriceChange={handleUnitPriceChange}
          onViewVariant={onViewVariant}
        />

        <QuotationFormSummarySection
          variant="mobile"
          isView={isView}
          notes={notes}
          setNotes={setNotes}
          terms={terms}
          setTerms={setTerms}
          discountAmount={discountAmount}
          setDiscountAmount={setDiscountAmount}
          taxAmount={taxAmount}
          setTaxAmount={setTaxAmount}
          calculatedSubtotal={calculatedSubtotal}
          calculatedGrandTotal={calculatedGrandTotal}
          setIsDirty={setIsDirty}
        />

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
