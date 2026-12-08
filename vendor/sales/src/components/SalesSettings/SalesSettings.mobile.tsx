import React from 'react';
import { ArrowLeft, Save, Sliders, Truck, DollarSign, Hash, FileText } from 'lucide-react';
import { Button, Input, Select, DocumentSeriesManager } from '@geeksman/core-ui';
import { SalesSettingsProps } from './SalesSettings.types';

const CURRENCY_OPTIONS = [
  { label: 'INR (₹)', value: 'INR' },
  { label: 'USD ($)', value: 'USD' },
  { label: 'EUR (€)', value: 'EUR' },
  { label: 'GBP (£)', value: 'GBP' }
];

const PAYMENT_TERMS_OPTIONS = [
  { label: 'Immediate Payment', value: 'Immediate' },
  { label: 'Net 15 Days', value: 'Net 15' },
  { label: 'Net 30 Days', value: 'Net 30' },
  { label: 'Net 60 Days', value: 'Net 60' },
  { label: 'Due Upon Receipt', value: 'Due Upon Receipt' }
];

const mobileStyles = {
  container: { minHeight: '100vh', backgroundColor: '#f8fafc', paddingBottom: '90px', fontFamily: 'Inter, sans-serif' },
  topHeader: {
    position: 'sticky' as const,
    top: 0,
    zIndex: 20,
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0.75rem 1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '0.65rem' },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    border: '1px solid #e2e8f0',
    backgroundColor: '#ffffff',
    color: '#475569',
    cursor: 'pointer'
  },
  titleIconBox: {
    width: '30px',
    height: '30px',
    borderRadius: '6px',
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  pageTitle: { margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' },
  body: { padding: '1rem', display: 'flex', flexDirection: 'column' as const, gap: '1rem' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    padding: '1rem',
    boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
  },
  cardTitle: { margin: 0, fontSize: '0.9rem', fontWeight: 650, color: '#1e293b' },
  cardHeader: { display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' },
  fieldLabel: { display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' },
  fieldHint: { fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.2rem', display: 'block' },
  gridTwoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' },
  textarea: {
    width: '100%',
    boxSizing: 'border-box' as const,
    padding: '0.6rem 0.75rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.8rem',
    fontFamily: 'inherit',
    color: '#0f172a',
    lineHeight: 1.4,
    outline: 'none',
    resize: 'vertical' as const
  },
  bottomBar: {
    position: 'fixed' as const,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTop: '1px solid #e2e8f0',
    padding: '0.75rem 1rem',
    display: 'flex',
    gap: '0.5rem',
    zIndex: 30,
    boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
  }
};

export const SalesSettingsMobile: React.FC<SalesSettingsProps> = ({
  formData,
  updateField,
  locations,
  loading,
  saving,
  handleSave,
  onBack
}) => {
  return (
    <div style={mobileStyles.container}>
      {/* Mobile Top Header */}
      <div style={mobileStyles.topHeader}>
        <div style={mobileStyles.headerLeft}>
          <button type="button" onClick={onBack} style={mobileStyles.backBtn}>
            <ArrowLeft size={16} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={mobileStyles.titleIconBox}>
              <Sliders size={16} />
            </div>
            <h1 style={mobileStyles.pageTitle}>Sales Settings</h1>
          </div>
        </div>
      </div>

      {/* Mobile Form Body */}
      <div style={mobileStyles.body}>
        {/* Section 1: Dispatch Warehouse */}
        <div style={mobileStyles.card}>
          <div style={mobileStyles.cardHeader}>
            <Truck size={16} color="#2563eb" />
            <h2 style={mobileStyles.cardTitle}>Dispatch & Stock Defaults</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={mobileStyles.fieldLabel}>Default Source Location</label>
              <Select
                options={[
                  { label: 'None (Select Per Challan)', value: '' },
                  ...locations
                ]}
                value={formData.default_source_location_id || ''}
                onChange={(val: any) => updateField('default_source_location_id', val || '')}
              />
              <span style={mobileStyles.fieldHint}>Pre-selected on new Sales Challans.</span>
            </div>

            <div>
              <label style={mobileStyles.fieldLabel}>Container Holding Account</label>
              <Input
                type="text"
                placeholder="e.g. CUSTOMER_CONTAINER_HOLDING_ACC"
                value={formData.container_holding_account}
                onChange={(e) => updateField('container_holding_account', e.target.value)}
              />
            </div>

            <div>
              <label style={mobileStyles.fieldLabel}>Invoice Stock-Out Trigger</label>
              <Select
                options={[
                  { label: 'On Invoice Creation (Immediate)', value: 'ON_CREATE' },
                  { label: 'On Payment Settled (Default)', value: 'ON_PAYMENT' },
                ]}
                value={formData.stock_out_trigger || 'ON_PAYMENT'}
                onChange={(val: any) => updateField('stock_out_trigger', (val || 'ON_PAYMENT') as 'ON_PAYMENT' | 'ON_CREATE')}
              />
            </div>

            <div>
              <label style={mobileStyles.fieldLabel}>Voided Serial Restore Status</label>
              <Select
                options={[
                  { label: 'Available (AVAILABLE)', value: 'AVAILABLE' },
                  { label: 'Inspection (INSPECTION)', value: 'INSPECTION' },
                ]}
                value={formData.voided_serial_restore_status || 'AVAILABLE'}
                onChange={(val: any) => updateField('voided_serial_restore_status', (val || 'AVAILABLE') as 'AVAILABLE' | 'INSPECTION')}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.auto_post_stock_ledger}
                  onChange={(e) => updateField('auto_post_stock_ledger', e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#2563eb' }}
                />
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1e293b' }}>
                  Auto-Post Stock Ledger on Challans &amp; Invoices
                </span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.reverse_stock_on_cancel}
                  onChange={(e) => updateField('reverse_stock_on_cancel', e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#2563eb' }}
                />
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1e293b' }}>
                  Reverse Stock on Invoice Cancel
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Section 2: Financial Defaults */}
        <div style={mobileStyles.card}>
          <div style={mobileStyles.cardHeader}>
            <DollarSign size={16} color="#059669" />
            <h2 style={mobileStyles.cardTitle}>Financial Defaults</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={mobileStyles.fieldLabel}>Currency</label>
              <Select
                options={CURRENCY_OPTIONS}
                value={formData.default_currency}
                onChange={(val: any) => updateField('default_currency', val || 'INR')}
              />
            </div>

            <div>
              <label style={mobileStyles.fieldLabel}>Payment Terms</label>
              <Select
                options={PAYMENT_TERMS_OPTIONS}
                value={formData.default_payment_terms}
                onChange={(val: any) => updateField('default_payment_terms', val || 'Immediate')}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Prefixes */}
        <div style={mobileStyles.card}>
          <div style={mobileStyles.cardHeader}>
            <Hash size={16} color="#7c3aed" />
            <h2 style={mobileStyles.cardTitle}>Numbering Prefixes</h2>
          </div>

          <div style={mobileStyles.gridTwoCol}>
            <div>
              <label style={mobileStyles.fieldLabel}>Challan</label>
              <Input
                type="text"
                value={formData.challan_prefix}
                onChange={(e) => updateField('challan_prefix', e.target.value)}
              />
            </div>
            <div>
              <label style={mobileStyles.fieldLabel}>Order</label>
              <Input
                type="text"
                value={formData.order_prefix}
                onChange={(e) => updateField('order_prefix', e.target.value)}
              />
            </div>
            <div>
              <label style={mobileStyles.fieldLabel}>Quotation</label>
              <Input
                type="text"
                value={formData.quotation_prefix}
                onChange={(e) => updateField('quotation_prefix', e.target.value)}
              />
            </div>
            <div>
              <label style={mobileStyles.fieldLabel}>Enquiry</label>
              <Input
                type="text"
                value={formData.enquiry_prefix}
                onChange={(e) => updateField('enquiry_prefix', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Section 4: Terms & Conditions */}
        <div style={mobileStyles.card}>
          <div style={mobileStyles.cardHeader}>
            <FileText size={16} color="#7c3aed" />
            <h2 style={mobileStyles.cardTitle}>Invoice Terms & Conditions</h2>
          </div>

          <label style={mobileStyles.fieldLabel}>Printed Terms & Conditions</label>
          <textarea
            value={formData.terms_and_conditions || ''}
            onChange={(e) => updateField('terms_and_conditions', e.target.value)}
            placeholder="e.g.&#10;1) Goods once sold will not be taken back.&#10;2) Warranty through manufacturer service centers."
            rows={5}
            style={mobileStyles.textarea}
          />
          <span style={mobileStyles.fieldHint}>Automatically printed on POS receipts and invoices (seller details are picked from the Branch).</span>

          <div style={{ marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px solid #e2e8f0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500, color: '#0f172a', fontSize: '0.875rem' }}>
              <input
                type="checkbox"
                checked={Boolean(formData.voucher_search_products_first)}
                onChange={(e) => updateField('voucher_search_products_first', e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#2563eb' }}
              />
              Show Products before Variants in Voucher Search
            </label>
            <span style={mobileStyles.fieldHint}>Parent products appear at the top of search results in Sales vouchers.</span>
          </div>
        </div>

        {/* Section 5: Series-Wise Numbering */}
        <div style={mobileStyles.card}>
          <div style={mobileStyles.cardHeader}>
            <Hash size={16} color="#2563eb" />
            <h2 style={mobileStyles.cardTitle}>Document Series (Sales &amp; POS)</h2>
          </div>
          <DocumentSeriesManager domain="SALES" />
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div style={mobileStyles.bottomBar}>
        <Button variant="secondary" onClick={onBack} disabled={saving || loading} style={{ flex: 1 }}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSave}
          disabled={saving || loading}
          style={{ flex: 2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
        >
          <Save size={16} />
          <span>Save Settings</span>
        </Button>
      </div>
    </div>
  );
};
