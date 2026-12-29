import React, { useMemo } from 'react';
import { Button, Input, Select, DraftBanner, FastPayment, INDIAN_STATES_GST_OPTIONS, SeriesSelectorPill } from '@geeksman/core-ui';
import { ArrowLeft, Building2, Receipt, Save, Copy } from 'lucide-react';
import { SalesInvoiceFormPageProps } from './SalesInvoiceFormPage.types';
import { SalesInvoiceSettlementAndPostings } from './invoices/SalesInvoiceSettlementAndPostings';
import { SalesInvoiceMobileLinesSection } from './invoices/SalesInvoiceMobileSections';
import './invoices/SalesInvoiceStyles.css';

export const SalesInvoiceFormPageMobile: React.FC<SalesInvoiceFormPageProps> = ({
  isEdit,
  isView,
  id,
  formData,
  updateField,
  organisations,
  setOrganisations,
  variants,
  setVariants,
  salesOrders,
  saving,
  loading,
  handleSave,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
  handleAddLine,
  handleOpenAddModal,
  handleOpenEditModal,
  handleRemoveLine,
  handleLineChange,
  handleSelectSalesOrder,
  onBack,
  onEditNavigate,
  branchBankAccounts = [],
  branchBanksLoading = false,
  customerBankAccounts = [],
  customerBanksLoading = false,
  onFastPaymentChange,
  onPaymentRecorded,
  documentSeries,
}) => {
  const snapshotCustomerName = useMemo(() => {
    if (formData.customer_name_snapshot) return formData.customer_name_snapshot;
    if (formData.customer_snapshot_json) {
      try {
        const snap = typeof formData.customer_snapshot_json === 'string'
          ? JSON.parse(formData.customer_snapshot_json)
          : formData.customer_snapshot_json;
        if (snap?.name) return snap.name;
      } catch {}
    }
    return '';
  }, [formData.customer_name_snapshot, formData.customer_snapshot_json]);

  const customerOptions = useMemo(() => {
    const list = [...organisations];
    if (formData.customer_id && !list.some((o) => String(o.id) === String(formData.customer_id))) {
      list.unshift({ id: formData.customer_id, name: snapshotCustomerName || `Customer #${formData.customer_id}` });
    }
    return list.map((org: any) => {
      const code = org.code || org.organisation_code || org.internal_code || org.tax_number || '';
      return {
        value: String(org.id),
        label: code ? `${org.name || org.legal_name || 'Customer'} (${code})` : org.name || org.legal_name || `Customer #${org.id}`,
        meta: org,
      };
    });
  }, [organisations, formData.customer_id, snapshotCustomerName]);

  const orderOptions = [
    { label: '-- None (Direct Invoice) --', value: '' },
    ...salesOrders.map((so: any) => ({
      label: `${so.order_number || `Order #${so.id}`}${so.customer_name_snapshot ? ` (${so.customer_name_snapshot})` : ''}`,
      value: String(so.id),
    })),
  ];

  const badgeStyle =
    formData.status === 'PAID'
      ? { bg: '#dcfce7', text: '#15803d', border: '#bbf7d0' }
      : formData.status === 'PARTIALLY_PAID'
        ? { bg: '#fef3c7', text: '#b45309', border: '#fde68a' }
        : { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' };

  const customerName = organisations.find((o) => String(o.id) === String(formData.customer_id))?.name;

  return (
    <div className="si-m-page">
      {/* 1. Header */}
      <div className="si-m-topbar">
        <button type="button" onClick={onBack} className="si-m-back">
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
            {isView ? `Invoice #${formData.invoice_number || id}` : isEdit ? `Edit #${formData.invoice_number || id}` : 'Sales Invoice'}
          </span>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: '9999px',
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.text,
              border: `1px solid ${badgeStyle.border}`,
            }}
          >
            {formData.status}
          </span>
        </div>
      </div>

      {!isEdit && hasDraft && (
        <DraftBanner draftTime={draftTime} onRestore={handleRestoreDraft} onDiscard={handleDismissDraft} />
      )}

      {/* Section 1: Invoice & Order Reference */}
      <div className="si-m-card">
        <div className="si-m-section-head">
          <Receipt size={15} color="#2563eb" />
          <span>1. Invoice &amp; Order Reference</span>
        </div>

        {!isView && !isEdit && documentSeries && documentSeries.seriesList.length > 0 && (
          <div style={{ marginBottom: '0.5rem' }}>
            <SeriesSelectorPill
              seriesList={documentSeries.seriesList}
              selectedSeriesCode={documentSeries.selectedSeriesCode}
              onSelectSeries={(s) => {
                documentSeries.selectSeriesById(s.id);
                updateField('series_id', s.id);
                updateField('series_code', s.series_code);
              }}
            />
          </div>
        )}

        <div>
          <label className="si-m-label">Invoice Number</label>
          <Input
            type="text"
            placeholder={
              formData.auto_generate_invoice_number
                ? documentSeries?.nextPreview
                  ? `Auto (${documentSeries.nextPreview})`
                  : 'Auto-generated on save'
                : 'e.g. INV-2026-001'
            }
            value={formData.invoice_number}
            disabled={isView || formData.auto_generate_invoice_number}
            onChange={(e) => updateField('invoice_number', e.target.value)}
          />
        </div>

        <div>
          <label className="si-m-label">Link Sales Order</label>
          <Select
            options={orderOptions}
            value={formData.sales_order_id ? String(formData.sales_order_id) : ''}
            disabled={isView}
            onChange={(val) => handleSelectSalesOrder(String(val))}
            placeholder="Select Sales Order..."
          />
        </div>

        <div>
          <label className="si-m-label">Status</label>
          <Select
            options={[
              { label: 'Draft', value: 'DRAFT' },
              { label: 'Unpaid', value: 'UNPAID' },
              { label: 'Partially Paid', value: 'PARTIALLY_PAID' },
              { label: 'Paid', value: 'PAID' },
              { label: 'Overdue', value: 'OVERDUE' },
              { label: 'Cancelled', value: 'CANCELLED' },
            ]}
            value={formData.status}
            disabled={isView}
            onChange={(val) => updateField('status', String(val))}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <div>
            <label className="si-m-label">Invoice Date</label>
            <Input
              type="date"
              value={formData.invoice_date}
              disabled={isView}
              onChange={(e) => updateField('invoice_date', e.target.value)}
            />
          </div>
          <div>
            <label className="si-m-label">Due Date</label>
            <Input
              type="date"
              value={formData.due_date || ''}
              disabled={isView}
              onChange={(e) => updateField('due_date', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Customer */}
      <div className="si-m-card">
        <div className="si-m-section-head">
          <Building2 size={15} color="#2563eb" />
          <span>2. Customer &amp; Statutory Information</span>
        </div>

        <div>
          <label className="si-m-label">Customer Organisation *</label>
          {!formData.customer_id && snapshotCustomerName && (
            <div
              data-testid="pos-customer-name-snapshot"
              style={{
                marginBottom: '0.4rem',
                padding: '0.4rem 0.65rem',
                backgroundColor: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#1e40af',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>{snapshotCustomerName}</span>
              <span style={{ fontSize: '0.68rem', fontWeight: 500, color: '#3b82f6' }}>POS Customer</span>
            </div>
          )}
          <Select
            options={customerOptions}
            value={formData.customer_id}
            disabled={isView}
            onChange={(val) => updateField('customer_id', String(val))}
            placeholder="Search Customer..."
            async={{
              url: '/contacts/organisations',
              searchParam: 'search',
              debounceMs: 300,
              transform: (res: any) => {
                const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
                if (setOrganisations) {
                  setOrganisations((prev) => {
                    const next = [...prev];
                    list.forEach((org: any) => {
                      if (!next.some((o) => String(o.id) === String(org.id))) next.push(org);
                    });
                    return next;
                  });
                }
                return list.map((org: any) => ({
                  value: String(org.id),
                  label: org.name || org.legal_name || `Customer #${org.id}`,
                  meta: org,
                }));
              },
            }}
          />
        </div>

        {formData.customer_id && (
          <div className="si-m-subcard">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
              <Input
                type="text"
                placeholder="GSTIN"
                value={formData.customer_gstin || ''}
                disabled={isView}
                onChange={(e) => updateField('customer_gstin', e.target.value.toUpperCase())}
              />
              <Input
                type="text"
                placeholder="PAN"
                value={formData.customer_pan || ''}
                disabled={isView}
                onChange={(e) => updateField('customer_pan', e.target.value.toUpperCase())}
              />
            </div>

            <Select
              options={INDIAN_STATES_GST_OPTIONS}
              value={formData.place_of_supply || ''}
              disabled={isView}
              onChange={(val) => updateField('place_of_supply', String(val))}
              placeholder="Select Place of Supply..."
            />

            <textarea
              rows={2}
              className="si-textarea"
              disabled={isView}
              placeholder="Billing address..."
              value={formData.billing_address || ''}
              onChange={(e) => updateField('billing_address', e.target.value)}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="si-m-label">Shipping Address</span>
              {!isView && (
                <button
                  type="button"
                  onClick={() => formData.billing_address && updateField('shipping_address', formData.billing_address)}
                  style={{ border: 'none', background: 'none', color: '#1d4ed8', fontSize: '0.7rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                >
                  <Copy size={10} />
                  <span>Same as Billing</span>
                </button>
              )}
            </div>
            <textarea
              rows={2}
              className="si-textarea"
              disabled={isView}
              placeholder="Shipping address..."
              value={formData.shipping_address || ''}
              onChange={(e) => updateField('shipping_address', e.target.value)}
            />
          </div>
        )}
      </div>

      {/* Section 3: Line Items */}
      <SalesInvoiceMobileLinesSection
        isView={isView}
        isEdit={isEdit}
        formData={formData}
        updateField={updateField}
        variants={variants}
        setVariants={setVariants}
        handleAddLine={handleAddLine}
        handleOpenAddModal={handleOpenAddModal}
        handleOpenEditModal={handleOpenEditModal}
        handleRemoveLine={handleRemoveLine}
        handleLineChange={handleLineChange}
      />

      {/* Section 4: Summary */}
      <div className="si-m-card">
        <div className="si-m-section-head">4. Summary</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569' }}>
          <span>Subtotal:</span>
          <span style={{ fontWeight: 600 }}>₹{Number(formData.subtotal || 0).toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: '#475569' }}>
          <span>Discount:</span>
          <div style={{ width: '100px' }}>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={formData.discount_amount === 0 ? '' : formData.discount_amount}
              disabled={isView}
              onChange={(e) => updateField('discount_amount', e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569' }}>
          <span>Tax Amount:</span>
          <span style={{ fontWeight: 600 }}>₹{Number(formData.tax_amount || 0).toFixed(2)}</span>
        </div>
        {!isEdit && !isView && (
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', fontWeight: 600, color: '#334155' }}>
            <input
              type="checkbox"
              checked={formData.auto_post_stock ?? true}
              onChange={(e) => updateField('auto_post_stock', e.target.checked)}
            />
            <span>Deduct Stock &amp; Post Vouchers on Save</span>
          </label>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '2px solid #e2e8f0', fontSize: '1rem', fontWeight: 800, color: '#1d4ed8' }}>
          <span>Grand Total:</span>
          <span>₹{Number(formData.total_amount || 0).toFixed(2)}</span>
        </div>
      </div>

      {!isEdit && !isView && (formData.auto_post_stock ?? true) && onFastPaymentChange && (
        <FastPayment
          variant="card"
          direction="INFLOW"
          title="Immediate Payment / Settlement"
          partyType="CUSTOMER"
          partyName={customerName || undefined}
          allowedModes={['CREDIT', 'CASH', 'BANK', 'UPI', 'CARD', 'CHEQUE', 'SPLIT']}
          allowCredit={true}
          allowPartial={true}
          defaultMode="CREDIT"
          totalDue={formData.total_amount}
          branchBankAccounts={branchBankAccounts}
          partyBankAccounts={customerBankAccounts}
          branchBanksLoading={branchBanksLoading}
          partyBanksLoading={customerBanksLoading}
          onChange={onFastPaymentChange}
        />
      )}

      {isView && id && (
        <SalesInvoiceSettlementAndPostings
          key={String(id)}
          invoiceId={id}
          status={formData.status}
          totalAmount={formData.total_amount}
          customerId={formData.customer_id}
          customerName={customerName || undefined}
          onPaymentRecorded={onPaymentRecorded}
        />
      )}

      {/* Sticky Bottom Action Bar */}
      <div className="si-m-bottombar">
        <div>
          <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Total Due</div>
          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
            ₹{Number(formData.total_amount || 0).toFixed(2)}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={onBack} disabled={loading || saving}>
            Cancel
          </Button>
          {isView ? (
            onEditNavigate && (
              <Button variant="primary" onClick={onEditNavigate}>
                Edit
              </Button>
            )
          ) : (
            <Button variant="primary" onClick={() => handleSave()} disabled={loading || saving}>
              <Save size={14} />
              <span>{saving ? 'Saving...' : 'Save'}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
