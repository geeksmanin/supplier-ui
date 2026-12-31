import React from 'react';
import { Button, Input, Select, DraftBanner, Contacts3DIcon } from '@geeksman/core-ui';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { getQuotationStatusBadgeStyle, formatQuotationStatus } from '../utils/quotationStatus';
import type { QuotationFormPageProps } from './QuotationFormPage.types';
import { QuotationFormSkeleton } from './QuotationFormSkeleton';
import { QuotationFormStatutorySection } from './QuotationFormStatutorySection';
import { QuotationFormLineItemsSection } from './QuotationFormLineItemsSection';
import { QuotationFormSummarySection } from './QuotationFormSummarySection';

export const QuotationFormPageDesktop: React.FC<QuotationFormPageProps> = (props) => {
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
    handleRestoreDraft, handleDismissDraft, handleCancel, handleSave, handleClearForm,
    setIsDirty, onEditNavigate, onViewVariant, onOpenConvertModal, canConvert,
  } = props;
  const selectedOrg = organisations.find(o => String(o.id) === String(customerId));
  const customerName = selectedOrg?.name || customerNameSnapshot || (customerId ? `Customer #${customerId}` : '');

  if ((isEdit || isView) && loading) {
    return <QuotationFormSkeleton variant="desktop" />;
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

          <QuotationFormStatutorySection
            variant="desktop"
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
        </div>

        <QuotationFormLineItemsSection
          variant="desktop"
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
          variant="desktop"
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
    </div>
  );
};
