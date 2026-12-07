import React from 'react';
import {
  Button,
  Select,
  DraftBanner,
  INDIAN_STATES_GST_OPTIONS,
  SeriesSelectorPill,
} from '@geeksman/core-ui';
import { ExternalLink, ArrowLeft, MessageSquare } from 'lucide-react';
import { MaxxOrganisationSyncButton } from './MaxxSyncButton';
import { getCurrencySymbol } from '../utils/currency';
import { SalesOrderLineItemsSection } from './SalesOrderLineItemsSection';
import { SalesOrderLogisticsSection } from './SalesOrderLogisticsSection';
import { SalesOrderQuickModals } from './SalesOrderQuickModals';
import type { useSalesOrderForm } from '../hooks/useSalesOrderForm';
import './SalesOrderFormPage.css';

export interface SalesOrderFormPageDesktopProps {
  form: ReturnType<typeof useSalesOrderForm>;
  onSwitchToFast?: () => void;
}

const getStatusBadgeStyle = (statusVal: string) => {
  switch (statusVal) {
    case 'NEW':
    case 'DRAFT':
    case 'APPROVED':
    case 'CONFIRMED':
      return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' };
    case 'ON_HOLD':
    case 'PENDING_APPROVAL':
      return { bg: '#fffbeb', color: '#b45309', border: '#fde68a' };
    case 'PROCESSING':
      return { bg: '#faf5ff', color: '#7e22ce', border: '#e9d5ff' };
    case 'COMPLETED':
      return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' };
    case 'CANCELLED':
      return { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' };
    default:
      return { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };
  }
};

const getFulfillmentBadgeStyle = (statusVal: string) => {
  switch (statusVal) {
    case 'UNFULFILLED':
      return { bg: '#fef2f2', color: '#991b1b', border: '#fecaca' };
    case 'PACKING':
    case 'DELIVERING':
      return { bg: '#fffbeb', color: '#b45309', border: '#fde68a' };
    case 'PARTIALLY_DELIVERED':
      return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' };
    case 'DELIVERED':
      return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' };
    default:
      return { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };
  }
};

const getPaymentBadgeStyle = (statusVal: string) => {
  switch (statusVal) {
    case 'UNPAID':
      return { bg: '#fef2f2', color: '#991b1b', border: '#fecaca' };
    case 'PARTIALLY_PAID':
      return { bg: '#fffbeb', color: '#b45309', border: '#fde68a' };
    case 'PAID':
      return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' };
    default:
      return { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };
  }
};

export const SalesOrderFormPageDesktop: React.FC<SalesOrderFormPageDesktopProps> = ({ form, onSwitchToFast }) => {
  const {
    id,
    isEdit,
    isView,
    isVerifying,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    organisations,
    variants,
    currencies,
    autoGenerateOrderNumber,
    setAutoGenerateOrderNumber,
    salesOrderNumber,
    setSalesOrderNumber,
    documentSeries,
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
    status,
    setStatus,
    fulfillmentStatus,
    setFulfillmentStatus,
    paymentStatus,
    setPaymentStatus,
    currencyCode,
    setCurrencyCode,
    exchangeRate,
    setExchangeRate,
    lines,
    setIsDirty,
    setShowChatDrawer,
    handleCancel,
    handleSubmit,
    handleSave,
    handleAddRow,
    handleRemoveRow,
    handleSpreadsheetChange,
    handleSearchVariants,
    navigateToEdit,
    navigateToOrg,
    navigateToNewCustomer,
    navigateToVariant,
    onOrgSynced,
  } = form;

  const selectedOrg = organisations.find((o) => String(o.id) === customerId);
  const statusStyle = getStatusBadgeStyle(status);
  const fulfillStyle = getFulfillmentBadgeStyle(fulfillmentStatus);
  const payStyle = getPaymentBadgeStyle(paymentStatus);

  return (
    <div id="sales-order-form-page" className="so-form-page">
      <div className="so-form-header">
        <div className="so-header-left">
          <button type="button" onClick={handleCancel} className="so-back-btn" title="Back to Sales Orders List">
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="so-breadcrumb">
              <span className="so-breadcrumb-link" onClick={handleCancel}>Sales Orders</span>
              <span>/</span>
              <span className="so-breadcrumb-current">{isView ? 'View Order' : isEdit ? 'Edit Order' : 'New Order'}</span>
            </div>
            <h2 className="so-page-title">
              {isView ? `Sales Order: ${salesOrderNumber || `#${id}`}` : isEdit ? `Edit Sales Order: ${salesOrderNumber || `#${id}`}` : 'Create New Sales Order'}
            </h2>
          </div>
        </div>

        <div className="so-header-actions">
          {id && (
            <Button variant="secondary" onClick={() => setShowChatDrawer(true)} title="Chat & Attach Documents">
              <MessageSquare size={16} /> Discussion & Files
            </Button>
          )}
          {isView ? (
            <Button variant="primary" onClick={navigateToEdit}>Edit Order</Button>
          ) : (
            <>
              <Button variant="secondary" onClick={handleCancel}>Cancel</Button>
              {!isEdit && !isView && onSwitchToFast && (
                <Button variant="secondary" onClick={onSwitchToFast} title="Switch to fast keyboard-centric voucher layout">
                  ⚡ Fast Entry
                </Button>
              )}
              <Button id="sales-order-submit-btn" variant="primary" onClick={() => { void handleSave(); }} disabled={isVerifying}>
                {isVerifying ? 'Verifying with MaxxERP...' : isEdit ? 'Update Sales Order' : 'Save Sales Order (Ctrl+S)'}
              </Button>
            </>
          )}
        </div>
      </div>

      {!isEdit && !isView && hasDraft && (
        <div style={{ marginBottom: '1rem' }}>
          <DraftBanner draftTime={draftTime} onRestore={handleRestoreDraft} onDiscard={handleDismissDraft} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="so-form-stack">
        <div className="so-card">
          <div className="so-card-header">
            <h3 className="so-card-title"><span>📋</span> <span>Customer &amp; Order Essentials</span></h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {!isEdit && !isView && documentSeries?.seriesList?.length > 0 && (
                <SeriesSelectorPill compact seriesList={documentSeries.seriesList} selectedSeriesCode={documentSeries.selectedSeriesCode} onSelectSeries={(s) => documentSeries.selectSeriesById(s.id)} />
              )}
              {isEdit && <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Order #{id}</span>}
            </div>
          </div>

          <div className="so-field-row">
            <div className="so-field-col" style={{ width: '240px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="so-field-label">SO Number {!autoGenerateOrderNumber && <span style={{ color: '#ef4444' }}>*</span>}</label>
                {!isEdit && !isView && (
                  <label style={{ fontSize: '0.73rem', color: '#4f46e5', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '3px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={autoGenerateOrderNumber}
                      onChange={(e) => {
                        setAutoGenerateOrderNumber(e.target.checked);
                        if (e.target.checked) setSalesOrderNumber('');
                        setIsDirty(true);
                      }}
                    />
                    <span>Auto-generate</span>
                  </label>
                )}
              </div>
              {isView ? (
                <div className="so-view-text">{salesOrderNumber || '-'}</div>
              ) : (
                <input
                  type="text"
                  placeholder={autoGenerateOrderNumber ? 'Auto-generated upon save' : 'Enter SO Number...'}
                  value={salesOrderNumber}
                  onChange={(e) => { setSalesOrderNumber(e.target.value); setIsDirty(true); }}
                  disabled={autoGenerateOrderNumber || isEdit}
                  className="so-input"
                />
              )}
            </div>

            <div className="so-field-col-wide">
              <label className="so-field-label">Customer / Organisation <span style={{ color: '#ef4444' }}>*</span></label>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                {isView ? (
                  <div className="so-view-text" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    {customerId ? (
                      <span onClick={navigateToOrg} style={{ color: '#2563eb', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'underline' }}>
                        <span>{selectedOrg ? `${selectedOrg.name} (${selectedOrg.code || ''})` : customerNameSnapshot || `Customer #${customerId}`}</span>
                        <ExternalLink size={13} />
                      </span>
                    ) : (
                      <span>{selectedOrg?.name || customerNameSnapshot || '-'}</span>
                    )}
                  </div>
                ) : (
                  <>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Select
                        value={customerId}
                        onChange={(val) => {
                          if (val === 'CREATE_NEW_CUSTOMER') navigateToNewCustomer();
                          else { setCustomerId(String(val)); setIsDirty(true); }
                        }}
                        placeholder="Search & select Customer..."
                        options={[
                          { value: 'CREATE_NEW_CUSTOMER', label: '+ Create Customer...' },
                          ...(customerId && !organisations.some((o) => String(o.id) === String(customerId))
                            ? [{ value: String(customerId), label: customerNameSnapshot || `Customer #${customerId}` }]
                            : []),
                          ...organisations.map((o) => ({ value: String(o.id), label: `${o.name} (${o.code || ''})` })),
                        ]}
                      />
                    </div>
                    <MaxxOrganisationSyncButton buttonLabel="Sync Customer (Maxx)" onOrgSynced={onOrgSynced} />
                  </>
                )}
              </div>
            </div>

            <div className="so-field-col" style={{ width: '200px' }}>
              <label className="so-field-label">Currency</label>
              {isView ? (
                <div className="so-view-text">{currencyCode} ({getCurrencySymbol(currencyCode)}) @ {exchangeRate}</div>
              ) : (
                <div style={{ display: 'flex', gap: '6px' }}>
                  <div style={{ flex: 1 }}>
                    <Select
                      value={currencyCode}
                      onChange={(val) => {
                        setCurrencyCode(String(val));
                        const currObj = currencies.find((c) => c.code === val);
                        if (currObj?.exchange_rate) setExchangeRate(Number(currObj.exchange_rate));
                        setIsDirty(true);
                      }}
                      options={currencies.length > 0 ? currencies.map((c) => ({ value: c.code, label: `${c.code} (${getCurrencySymbol(c.code)})` })) : [
                        { value: 'INR', label: 'INR (₹)' }, { value: 'USD', label: 'USD ($)' },
                        { value: 'EUR', label: 'EUR (€)' }, { value: 'GBP', label: 'GBP (£)' },
                      ]}
                    />
                  </div>
                  <input type="number" min="0.0001" step="0.0001" placeholder="Rate" value={exchangeRate} onChange={(e) => { setExchangeRate(parseFloat(e.target.value) || 1.0); setIsDirty(true); }} className="so-input-rate" />
                </div>
              )}
            </div>

            <div className="so-field-col" style={{ width: '170px' }}>
              <label className="so-field-label">Order Status</label>
              {isView ? (
                <div style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: statusStyle.bg, color: statusStyle.color, border: `1px solid ${statusStyle.border}`, alignSelf: 'flex-start' }}>
                  {status.replace(/_/g, ' ')}
                </div>
              ) : (
                <Select
                  value={status}
                  onChange={(val) => { setStatus(String(val)); setIsDirty(true); }}
                  options={[
                    { value: 'NEW', label: 'New' }, { value: 'ON_HOLD', label: 'On Hold' },
                    { value: 'PROCESSING', label: 'Processing' }, { value: 'COMPLETED', label: 'Completed' },
                    { value: 'CANCELLED', label: 'Cancelled' }, { value: 'DRAFT', label: 'Draft' },
                    { value: 'PENDING_APPROVAL', label: 'Pending Approval' }, { value: 'APPROVED', label: 'Approved' },
                    { value: 'CONFIRMED', label: 'Confirmed' },
                  ]}
                />
              )}
            </div>

            <div className="so-field-col" style={{ width: '170px' }}>
              <label className="so-field-label">Fulfillment Status</label>
              {isView ? (
                <div style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: fulfillStyle.bg, color: fulfillStyle.color, border: `1px solid ${fulfillStyle.border}`, alignSelf: 'flex-start' }}>
                  {fulfillmentStatus.replace(/_/g, ' ')}
                </div>
              ) : (
                <Select
                  value={fulfillmentStatus}
                  onChange={(val) => { setFulfillmentStatus(String(val)); setIsDirty(true); }}
                  options={[
                    { value: 'UNFULFILLED', label: 'Unfulfilled' }, { value: 'PACKING', label: 'Packing' },
                    { value: 'DELIVERING', label: 'Delivering' }, { value: 'PARTIALLY_DELIVERED', label: 'Partially Delivered' },
                    { value: 'DELIVERED', label: 'Delivered' },
                  ]}
                />
              )}
            </div>

            <div className="so-field-col" style={{ width: '170px' }}>
              <label className="so-field-label">Payment Status</label>
              {isView ? (
                <div style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 8px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: payStyle.bg, color: payStyle.color, border: `1px solid ${payStyle.border}`, alignSelf: 'flex-start' }}>
                  {paymentStatus.replace(/_/g, ' ')}
                </div>
              ) : (
                <Select
                  value={paymentStatus}
                  onChange={(val) => { setPaymentStatus(String(val)); setIsDirty(true); }}
                  options={[
                    { value: 'UNPAID', label: 'Unpaid' }, { value: 'PARTIALLY_PAID', label: 'Partially Paid' },
                    { value: 'PAID', label: 'Paid' }, { value: 'REFUNDED', label: 'Refunded' },
                  ]}
                />
              )}
            </div>
          </div>

          {customerId && (
            <div className="so-gst-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.45rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e293b', textTransform: 'uppercase' }}>
                  🏢 Statutory & GST Tax Information
                </span>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: '9999px', backgroundColor: customerGstin ? '#dcfce7' : '#f1f5f9', color: customerGstin ? '#15803d' : '#64748b' }}>
                  {customerRegType || (customerGstin ? 'Regular GST' : 'Unregistered')}
                </span>
              </div>
              <div className="so-gst-grid">
                <div>
                  <label className="so-field-label">GSTIN / Tax ID</label>
                  {isView ? (
                    <div className="so-view-text">{customerGstin || 'Not provided'}</div>
                  ) : (
                    <input
                      type="text"
                      value={customerGstin}
                      placeholder="e.g. 33AAAPJ1234A1Z5"
                      className="so-input"
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase();
                        setCustomerGstin(val);
                        setIsDirty(true);
                        if (!customerPan && val.length >= 12) setCustomerPan(val.substring(2, 12));
                        if (val.length >= 2) {
                          const matched = INDIAN_STATES_GST_OPTIONS.find((opt) => opt.value.startsWith(val.substring(0, 2)))?.label;
                          if (matched) setPlaceOfSupply(matched);
                        }
                      }}
                    />
                  )}
                </div>
                <div>
                  <label className="so-field-label">PAN Number</label>
                  {isView ? (
                    <div className="so-view-text">{customerPan || 'Not provided'}</div>
                  ) : (
                    <input type="text" value={customerPan} onChange={(e) => { setCustomerPan(e.target.value.toUpperCase()); setIsDirty(true); }} placeholder="e.g. AAAPJ1234A" className="so-input" />
                  )}
                </div>
                <div>
                  <label className="so-field-label">Registration Type</label>
                  {isView ? (
                    <div className="so-view-text">{customerRegType || 'Regular'}</div>
                  ) : (
                    <Select
                      value={customerRegType}
                      onChange={(val) => { setCustomerRegType(String(val)); setIsDirty(true); }}
                      options={[
                        { value: 'Regular', label: 'Regular' }, { value: 'Composition', label: 'Composition' },
                        { value: 'Unregistered', label: 'Unregistered / Consumer' }, { value: 'Overseas', label: 'Overseas / SEZ' },
                      ]}
                    />
                  )}
                </div>
                <div>
                  <label className="so-field-label">Place of Supply</label>
                  {isView ? (
                    <div className="so-view-text">{placeOfSupply || 'Not specified'}</div>
                  ) : (
                    <Select
                      value={placeOfSupply}
                      onChange={(val) => { setPlaceOfSupply(String(val)); setIsDirty(true); }}
                      placeholder="Select State / POS..."
                      options={INDIAN_STATES_GST_OPTIONS.map((opt) => ({ value: opt.label, label: opt.label }))}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <SalesOrderLineItemsSection
          isView={isView}
          lines={lines}
          variants={variants}
          currencyCode={currencyCode}
          handleAddRow={handleAddRow}
          handleRemoveRow={handleRemoveRow}
          handleSpreadsheetChange={handleSpreadsheetChange}
          handleSearchVariants={handleSearchVariants}
          navigateToVariant={navigateToVariant}
        />

        <SalesOrderLogisticsSection form={form} />
        <SalesOrderQuickModals form={form} />
      </form>
    </div>
  );
};
