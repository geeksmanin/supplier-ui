import React from 'react';
import { ArrowLeft, Save, Sliders, Truck, DollarSign, Hash, FileText } from 'lucide-react';
import { Button, Input, Select, DocumentSeriesManager } from '@geeksman/core-ui';
import { SalesSettingsProps } from './SalesSettings.types';

const CURRENCY_OPTIONS = [
  { label: 'INR (Indian Rupee - ₹)', value: 'INR' },
  { label: 'USD (US Dollar - $)', value: 'USD' },
  { label: 'EUR (Euro - €)', value: 'EUR' },
  { label: 'GBP (British Pound - £)', value: 'GBP' },
  { label: 'AED (UAE Dirham - د.إ)', value: 'AED' }
];

const PAYMENT_TERMS_OPTIONS = [
  { label: 'Immediate Payment', value: 'Immediate' },
  { label: 'Net 7 Days', value: 'Net 7' },
  { label: 'Net 15 Days', value: 'Net 15' },
  { label: 'Net 30 Days', value: 'Net 30' },
  { label: 'Net 45 Days', value: 'Net 45' },
  { label: 'Net 60 Days', value: 'Net 60' },
  { label: 'Due Upon Receipt', value: 'Due Upon Receipt' }
];

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'Inter, sans-serif' },
  header: {
    position: 'sticky' as const,
    top: 0,
    zIndex: 20,
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0.85rem 2rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
  },
  headerInner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1200px', margin: '0 auto' },
  flexRow: { display: 'flex', alignItems: 'center', gap: '1rem' },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    backgroundColor: '#ffffff',
    color: '#475569',
    cursor: 'pointer'
  },
  titleIconBox: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  pageTitle: { margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' },
  pageSubtitle: { margin: '0.15rem 0 0 0', fontSize: '0.8rem', color: '#64748b' },
  saveBtn: { display: 'inline-flex', alignItems: 'center', gap: '0.4rem', minWidth: '150px', justifyContent: 'center' },
  contentBody: { maxWidth: '1200px', margin: '0 auto', padding: '1.5rem 2rem' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.25rem 1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    marginBottom: '1.5rem'
  },
  sectionTitle: { margin: '0 0 0.5rem 0', fontSize: '1rem', fontWeight: 650, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.5rem' },
  sectionDesc: { margin: '0 0 1rem 0', fontSize: '0.8rem', color: '#64748b' },
  gridTwoCol: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' },
  gridPrefix: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' },
  fieldLabel: { display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '0.35rem' },
  hint: { fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem', display: 'block' },
  textarea: {
    width: '100%',
    boxSizing: 'border-box' as const,
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.875rem',
    fontFamily: 'inherit',
    color: '#0f172a',
    lineHeight: 1.5,
    outline: 'none',
    resize: 'vertical' as const
  }
};

export const SalesSettingsDesktop: React.FC<SalesSettingsProps> = ({
  formData,
  updateField,
  locations,
  loading,
  saving,
  handleSave,
  onBack
}) => {
  return (
    <div style={styles.container}>
      {/* Sticky Top Header */}
      <div style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.flexRow}>
            <button type="button" onClick={onBack} style={styles.backBtn} title="Back">
              <ArrowLeft size={18} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={styles.titleIconBox}>
                <Sliders size={20} />
              </div>
              <div>
                <h1 style={styles.pageTitle}>Sales Module Settings</h1>
                <p style={styles.pageSubtitle}>
                  Configure dispatch warehouse defaults, party stock ledger automation, document numbering, and terms
                </p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={onBack} disabled={saving || loading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              disabled={saving || loading}
              style={styles.saveBtn}
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Settings (Ctrl+S)'}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <div style={styles.contentBody}>
        {/* Section 1: Dispatch & Stock Ledger Settings */}
        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>
            <Truck size={18} color="#2563eb" /> Dispatch & Stock Ledger Defaults
          </h2>
          <p style={styles.sectionDesc}>
            Set the default warehouse source location used when creating Sales Challans and configuring customer party stock movements.
          </p>

          <div style={styles.gridTwoCol}>
            <div>
              <label style={styles.fieldLabel}>Default Source Location / Warehouse</label>
              <Select
                options={[
                  { label: 'None (Select Per Challan)', value: '' },
                  ...locations
                ]}
                value={formData.default_source_location_id || ''}
                onChange={(val: any) => updateField('default_source_location_id', val || '')}
                placeholder="Choose default dispatch warehouse..."
              />
              <span style={styles.hint}>Pre-selected automatically on new Sales Challan creation.</span>
            </div>

            <div>
              <label style={styles.fieldLabel}>Container Holding Account Code</label>
              <Input
                type="text"
                placeholder="e.g. CUSTOMER_CONTAINER_HOLDING_ACC"
                value={formData.container_holding_account}
                onChange={(e) => updateField('container_holding_account', e.target.value)}
              />
              <span style={styles.hint}>Account code for double-entry customer holding balances.</span>
            </div>

            <div>
              <label style={styles.fieldLabel}>Sales Invoice Stock-Out Trigger</label>
              <Select
                options={[
                  { label: 'On Invoice Creation (Immediate Stock Out)', value: 'ON_CREATE' },
                  { label: 'On Payment Settled (Default)', value: 'ON_PAYMENT' },
                ]}
                value={formData.stock_out_trigger || 'ON_PAYMENT'}
                onChange={(val: any) => updateField('stock_out_trigger', (val || 'ON_PAYMENT') as 'ON_PAYMENT' | 'ON_CREATE')}
              />
              <span style={styles.hint}>Controls default stock deduction timing when invoices are created unless overridden on the invoice.</span>
            </div>

            <div>
              <label style={styles.fieldLabel}>Voided Invoice Serial Restore Status</label>
              <Select
                options={[
                  { label: 'Available for Resale (AVAILABLE)', value: 'AVAILABLE' },
                  { label: 'Send to Inspection (INSPECTION)', value: 'INSPECTION' },
                ]}
                value={formData.voided_serial_restore_status || 'AVAILABLE'}
                onChange={(val: any) => updateField('voided_serial_restore_status', (val || 'AVAILABLE') as 'AVAILABLE' | 'INSPECTION')}
              />
            </div>

            <div>
              <label style={styles.fieldLabel}>SO Conversion Status (Tracked Items)</label>
              <Select
                options={[
                  { label: 'Draft (Requires Serial/Batch Selection)', value: 'DRAFT' },
                  { label: 'Unpaid (Ready for Billing)', value: 'UNPAID' },
                ]}
                value={formData.so_conversion_tracked_status || 'DRAFT'}
                onChange={(val: any) => updateField('so_conversion_tracked_status', (val || 'DRAFT') as 'DRAFT' | 'UNPAID')}
              />
            </div>

            <div style={{ gridColumn: '1 / -1', paddingTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.auto_post_stock_ledger}
                  onChange={(e) => updateField('auto_post_stock_ledger', e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: '#2563eb' }}
                />
                <div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>
                    Auto-Post Stock Ledger on Challans &amp; Invoices
                  </span>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                    Automatically post balanced double-entry vouchers to party and warehouse stock ledgers.
                  </p>
                </div>
              </label>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.auto_post_financial_ledger}
                  onChange={(e) => updateField('auto_post_financial_ledger', e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: '#2563eb' }}
                />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>
                  Auto-Post Commercial Financial Ledger Vouchers
                </span>
              </label>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.reverse_stock_on_cancel}
                  onChange={(e) => updateField('reverse_stock_on_cancel', e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: '#2563eb' }}
                />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>
                  Reverse Deducted Stock When Sales Invoice is Cancelled
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Section 2: Financial & Commercial Defaults */}
        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>
            <DollarSign size={18} color="#059669" /> Financial & Commercial Defaults
          </h2>
          <p style={styles.sectionDesc}>
            Default currency and standard payment terms applied to newly drafted Sales Orders, Quotations, and Invoices.
          </p>

          <div style={styles.gridTwoCol}>
            <div>
              <label style={styles.fieldLabel}>Default Transaction Currency</label>
              <Select
                options={CURRENCY_OPTIONS}
                value={formData.default_currency}
                onChange={(val: any) => updateField('default_currency', val || 'INR')}
              />
            </div>

            <div>
              <label style={styles.fieldLabel}>Default Payment Terms</label>
              <Select
                options={PAYMENT_TERMS_OPTIONS}
                value={formData.default_payment_terms}
                onChange={(val: any) => updateField('default_payment_terms', val || 'Immediate')}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Document Numbering Prefixes */}
        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>
            <Hash size={18} color="#7c3aed" /> Document Numbering Prefixes
          </h2>
          <p style={styles.sectionDesc}>
            Define customized prefixes for auto-generated identifiers across the entire Sales lifecycle.
          </p>

          <div style={styles.gridPrefix}>
            <div>
              <label style={styles.fieldLabel}>Sales Challan Prefix</label>
              <Input
                type="text"
                value={formData.challan_prefix}
                onChange={(e) => updateField('challan_prefix', e.target.value)}
                placeholder="e.g. CH-"
              />
            </div>

            <div>
              <label style={styles.fieldLabel}>Sales Order Prefix</label>
              <Input
                type="text"
                value={formData.order_prefix}
                onChange={(e) => updateField('order_prefix', e.target.value)}
                placeholder="e.g. SO-"
              />
            </div>

            <div>
              <label style={styles.fieldLabel}>Quotation Prefix</label>
              <Input
                type="text"
                value={formData.quotation_prefix}
                onChange={(e) => updateField('quotation_prefix', e.target.value)}
                placeholder="e.g. QT-"
              />
            </div>

            <div>
              <label style={styles.fieldLabel}>Enquiry Prefix</label>
              <Input
                type="text"
                value={formData.enquiry_prefix}
                onChange={(e) => updateField('enquiry_prefix', e.target.value)}
                placeholder="e.g. ENQ-"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Invoice Terms & Conditions Card */}
        <div style={styles.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: '#f5f3ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#0f172a' }}>
                Default Invoice Terms & Conditions
              </h3>
              <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                Standard terms, return policies, and warranty disclaimers printed on receipts and invoices (Thermal, A5, and A4)
              </p>
            </div>
          </div>

          <div>
            <label style={styles.fieldLabel}>Terms & Conditions (One point per line or numbered)</label>
            <textarea
              value={formData.terms_and_conditions || ''}
              onChange={(e) => updateField('terms_and_conditions', e.target.value)}
              placeholder="e.g.&#10;1) Goods once sold will not be taken back or exchanged.&#10;2) Warranty is covered only by the manufacturer authorized service center.&#10;3) Retain original invoice for claims."
              rows={6}
              style={styles.textarea}
            />
            <span style={styles.hint}>These terms will be automatically printed on all POS receipts and sales invoices (seller/company details are picked directly from the Branch).</span>
          </div>

          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontWeight: 500, color: '#0f172a', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={Boolean(formData.voucher_search_products_first)}
                onChange={(e) => updateField('voucher_search_products_first', e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#2563eb' }}
              />
              Show Products before Variants in Voucher Search
            </label>
            <span style={styles.hint}>When enabled, parent products appear at the top of search results in Sales vouchers instead of at the bottom.</span>
          </div>
        </div>

        {/* Section 5: Document Series Configuration (Sales & POS) */}
        <div style={styles.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Hash size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#0f172a' }}>
                Series-Wise Document Numbering (Sales &amp; POS)
              </h3>
              <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                Configure multi-series sequences (e.g. Series A, B, C, GST, CASH) and defaults per branch.
              </p>
            </div>
          </div>
          <DocumentSeriesManager domain="SALES" />
        </div>
      </div>
    </div>
  );
};
