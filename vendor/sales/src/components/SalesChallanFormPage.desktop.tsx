import React from 'react';
import { ArrowLeft, Save, FileText, Plus, Trash2, Edit } from 'lucide-react';
import { Button, Input, Select, DraftBanner, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { SalesChallanFormPageProps } from './SalesChallanFormPage.types';

const STATUS_OPTIONS = [
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Dispatched', value: 'DISPATCHED' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' }
];

const UOM_OPTIONS = [
  { label: 'PCS (Pieces)', value: 'PCS' },
  { label: 'NOS (Numbers)', value: 'NOS' },
  { label: 'BOX (Boxes)', value: 'BOX' },
  { label: 'KG (Kilograms)', value: 'KG' },
  { label: 'LTR (Litres)', value: 'LTR' },
  { label: 'MTR (Metres)', value: 'MTR' },
  { label: 'SET (Sets)', value: 'SET' }
];

export const SalesChallanFormPageDesktop: React.FC<SalesChallanFormPageProps> = ({
  isEdit,
  isView,
  id,
  formData,
  updateField,
  organisations,
  orgAddresses = [],
  variants,
  locations = [],
  salesOrders,
  saving,
  loading,
  handleSave,
  handleClearForm,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
  handleAddLine,
  handleRemoveLine,
  handleLineChange,
  handleSelectSalesOrder,
  onBack
}) => {
  const getStatusBadgeStyle = (statusVal: string) => {
    switch (statusVal) {
      case 'DRAFT':
        return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' };
      case 'DISPATCHED':
        return { bg: '#fffbeb', color: '#b45309', border: '#fde68a' };
      case 'DELIVERED':
        return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' };
      case 'CANCELLED':
        return { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' };
      default:
        return { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };
    }
  };

  const statusBadge = getStatusBadgeStyle(formData.status);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
      {/* Sticky Header */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '0.85rem 2rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
                color: '#475569',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              title="Back"
            >
              <ArrowLeft size={18} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <FileText size={20} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
                    {isView ? `Sales Challan #${formData.challan_number || id}` : isEdit ? `Edit Sales Challan #${formData.challan_number || id}` : 'Create Sales Challan'}
                  </h1>
                  {isEdit && (
                    <span style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: statusBadge.bg,
                      color: statusBadge.color,
                      border: `1px solid ${statusBadge.border}`
                    }}>
                      {formData.status}
                    </span>
                  )}
                </div>
                <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                  {isView ? 'View dispatch challan details and returned container tracking' : isEdit ? 'Update challan information and dispatch quantities' : 'Record a new goods dispatch delivery challan'}
                </p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {isView ? (
              <Button
                variant="primary"
                onClick={() => {
                  const search = window.location.search;
                  window.location.hash = `#/sales-challans/${id}/edit${search}`;
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Edit size={16} />
                Edit Challan
              </Button>
            ) : (
              <>
                {!isEdit && (
                  <Button
                    variant="secondary"
                    onClick={handleClearForm}
                    disabled={saving || loading}
                    style={{ color: '#dc2626', borderColor: '#fca5a5' }}
                  >
                    Clear Form
                  </Button>
                )}
                <Button
                  variant="secondary"
                  onClick={onBack}
                  disabled={saving || loading}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSave}
                  disabled={saving || loading}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', minWidth: '140px', justifyContent: 'center' }}
                >
                  <Save size={16} />
                  {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Challan (Ctrl+S)'}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '1.5rem 2rem' }}>
        {/* Draft Notification Banner */}
        {!isEdit && !isView && hasDraft && (
          <div style={{ marginBottom: '1.25rem' }}>
            <DraftBanner
              draftTime={draftTime}
              onRestore={handleRestoreDraft}
              onDiscard={handleDismissDraft}
            />
          </div>
        )}

        {/* Section 1: Basic & Dispatch Information */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1.25rem 1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          marginBottom: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem'
        }}>
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 650, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>📄</span> Basic & Dispatch Details
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1.25rem',
            alignItems: 'start'
          }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', height: '1.4rem' }}>
                Challan Number <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Input
                type="text"
                placeholder="e.g. CH-2026-001"
                value={formData.challan_number}
                onChange={(e) => updateField('challan_number', e.target.value)}
                disabled={isView || isEdit}
                style={{ height: '38px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', height: '1.4rem' }}>
                Customer / Organisation <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Select
                options={organisations.map(org => ({ label: org.name, value: String(org.id) }))}
                value={formData.customer_id}
                onChange={(val: any) => updateField('customer_id', val)}
                placeholder="Select customer..."
                disabled={isView}
                style={{ height: '38px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', height: '1.4rem' }}>
                Source Location (Warehouse)
              </label>
              <Select
                options={[
                  { label: 'None (Standalone / External)', value: '' },
                  ...locations
                ]}
                value={formData.source_location_id || ''}
                onChange={(val: any) => updateField('source_location_id', val || '')}
                placeholder="Select dispatch warehouse..."
                disabled={isView}
                style={{ height: '38px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', height: '1.4rem' }}>
                Sales Order Reference
              </label>
              <Select
                options={[
                  { label: 'None (Standalone Challan)', value: '' },
                  ...salesOrders.map(order => ({
                    label: `${order.order_number || 'Order #' + order.id} (${order.customer_name_snapshot || 'Customer'})`,
                    value: String(order.id)
                  }))
                ]}
                value={formData.sales_order_id ? String(formData.sales_order_id) : ''}
                onChange={(val: any) => handleSelectSalesOrder(val)}
                placeholder="Link to sales order (optional)..."
                disabled={isView}
                style={{ height: '38px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', height: '1.4rem' }}>
                Challan Date <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Input
                type="date"
                value={formData.challan_date}
                onChange={(e) => updateField('challan_date', e.target.value)}
                disabled={isView}
                style={{ height: '38px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '0.4rem', height: '1.4rem' }}>
                Challan Status
              </label>
              <Select
                options={STATUS_OPTIONS}
                value={formData.status}
                onChange={(val: any) => updateField('status', val)}
                disabled={isView}
                style={{ height: '38px' }}
              />
            </div>
          </div>

          {/* Statutory & GST Tax Details Card */}
          {formData.customer_id && (
            <div style={{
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
                  {formData.place_of_supply && (
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      backgroundColor: '#eff6ff',
                      color: '#2563eb',
                      border: '1px solid #bfdbfe'
                    }}>
                      Place of Supply: {formData.place_of_supply}
                    </span>
                  )}
                </div>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  backgroundColor: formData.customer_gstin ? '#dcfce7' : '#f1f5f9',
                  color: formData.customer_gstin ? '#15803d' : '#64748b',
                  border: `1px solid ${formData.customer_gstin ? '#bbf7d0' : '#cbd5e1'}`,
                }}>
                  {formData.customer_reg_type || (formData.customer_gstin ? 'Regular GST' : 'Unregistered')}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.75rem', alignItems: 'flex-end' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>
                    GSTIN / Tax ID
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>
                      {formData.customer_gstin || 'Not provided'}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={formData.customer_gstin || ''}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase();
                        updateField('customer_gstin', val);
                        if (!formData.customer_pan && val.length >= 12) {
                          updateField('customer_pan', val.substring(2, 12));
                        }
                        if (val.length >= 2) {
                          const stateCode = val.substring(0, 2);
                          const matched = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCode))?.label;
                          if (matched) updateField('place_of_supply', matched);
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
                      {formData.customer_pan || 'Not provided'}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={formData.customer_pan || ''}
                      onChange={(e) => updateField('customer_pan', e.target.value.toUpperCase())}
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
                      {formData.customer_reg_type || 'Regular'}
                    </div>
                  ) : (
                    <Select
                      value={formData.customer_reg_type || 'Regular'}
                      onChange={(val) => updateField('customer_reg_type', String(val))}
                      options={[
                        { value: 'Regular', label: 'Regular' },
                        { value: 'Composition', label: 'Composition' },
                        { value: 'Unregistered', label: 'Unregistered' },
                        { value: 'Overseas', label: 'Overseas / SEZ' },
                      ]}
                    />
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Place of Supply (State)
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
                      {formData.place_of_supply || 'Not specified'}
                    </div>
                  ) : (
                    <Select
                      value={formData.place_of_supply || ''}
                      onChange={(val) => updateField('place_of_supply', String(val))}
                      placeholder="Select State / UT..."
                      options={[
                        { value: '', label: 'Select State / UT...' },
                        ...INDIAN_STATES_GST_OPTIONS
                      ]}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Addresses Row */}
          {formData.customer_id && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              border: '1px solid #f1f5f9',
              padding: '0.85rem',
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>
                    📦 Shipping / Delivery Address
                  </label>
                  {!isView && orgAddresses.length > 0 && (
                    <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                      {orgAddresses.length} address(es) saved
                    </span>
                  )}
                </div>
                {isView ? (
                  <div style={{ fontSize: '0.82rem', color: '#334155', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '6px', minHeight: '42px' }}>
                    {formData.shipping_address || 'No shipping address specified'}
                  </div>
                ) : (
                  <textarea
                    rows={2}
                    placeholder="Enter shipping / delivery address..."
                    value={formData.shipping_address || ''}
                    onChange={(e) => updateField('shipping_address', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.45rem 0.65rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.8rem',
                      boxSizing: 'border-box',
                      fontFamily: 'inherit',
                      outline: 'none'
                    }}
                  />
                )}
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>
                    🧾 Billing Address
                  </label>
                </div>
                {isView ? (
                  <div style={{ fontSize: '0.82rem', color: '#334155', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '6px', minHeight: '42px' }}>
                    {formData.billing_address || 'No billing address specified'}
                  </div>
                ) : (
                  <textarea
                    rows={2}
                    placeholder="Enter billing address..."
                    value={formData.billing_address || ''}
                    onChange={(e) => updateField('billing_address', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.45rem 0.65rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.8rem',
                      boxSizing: 'border-box',
                      fontFamily: 'inherit',
                      outline: 'none'
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Items & Dispatch Lines */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1.25rem 1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          marginBottom: '1.5rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 650, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>📦</span> Items & Dispatch Lines ({formData.lines.length})
            </h2>
            {!isView && (
              <Button
                variant="secondary"
                onClick={handleAddLine}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}
              >
                <Plus size={15} />
                + Add Line Item
              </Button>
            )}
          </div>

          <div style={{ border: '1px solid #f1f5f9', borderRadius: '8px', minHeight: '360px', paddingBottom: '6rem', overflow: 'visible' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                  <th style={{ padding: '0.65rem 0.75rem', width: '50px' }}>#</th>
                  <th style={{ padding: '0.65rem 0.75rem', minWidth: '280px' }}>Product / Variant <span style={{ color: '#ef4444' }}>*</span></th>
                  <th style={{ padding: '0.65rem 0.75rem', width: '120px' }}>Quantity <span style={{ color: '#ef4444' }}>*</span></th>
                  <th style={{ padding: '0.65rem 0.75rem', width: '140px' }}>UOM</th>
                  <th style={{ padding: '0.65rem 0.75rem', width: '120px' }}>Refillable?</th>
                  <th style={{ padding: '0.65rem 0.75rem', width: '140px' }}>Issued Qty</th>
                  <th style={{ padding: '0.65rem 0.75rem', width: '140px' }}>Returned Containers</th>
                  {!isView && <th style={{ padding: '0.65rem 0.75rem', width: '60px', textAlign: 'center' }}>Action</th>}
                </tr>
              </thead>
              <tbody>
                {formData.lines.length === 0 ? (
                  <tr>
                    <td colSpan={isView ? 7 : 8} style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                      No items added yet. Click "+ Add Line Item" above or select a Sales Order Reference to auto-fill products.
                    </td>
                  </tr>
                ) : (
                  formData.lines.map((line, idx) => (
                    <tr key={line.id || line.variant_id || (line as any).line_id || `challan_line_${idx}`} style={{ borderBottom: '1px solid #f1f5f9', position: 'relative' }}>
                      <td style={{ padding: '0.65rem 0.75rem', fontWeight: 600, color: '#64748b' }}>
                        {idx + 1}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem', position: 'relative' }}>
                        {isView ? (
                          <div style={{ fontWeight: 600, color: '#1e293b' }}>
                            {line.product_name_snapshot || (variants.find(v => String(v.id) === String(line.variant_id))?.name) || line.product_id}
                          </div>
                        ) : (
                          <Select
                            options={variants.map(v => ({
                              label: `${v.product_name || v.name || 'Product'} (${v.sku || v.id})`,
                              value: String(v.id)
                            }))}
                            value={line.variant_id ? String(line.variant_id) : ''}
                            onChange={(val: any) => {
                              const found = variants.find(v => String(v.id) === String(val));
                              handleLineChange(idx, 'variant_id', val);
                              handleLineChange(idx, 'product_id', found?.product_id ? String(found.product_id) : val);
                              handleLineChange(idx, 'product_name_snapshot', found?.product_name || found?.name || '');
                            }}
                            placeholder="Select product..."
                          />
                        )}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem' }}>
                        {isView ? (
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>{line.quantity}</span>
                        ) : (
                          <Input
                            type="number"
                            value={line.quantity}
                            onChange={(e) => handleLineChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                            min={0.01}
                            step="any"
                            style={{ width: '100%', height: '36px' }}
                          />
                        )}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem' }}>
                        {isView ? (
                          <span>{line.uom || 'PCS'}</span>
                        ) : (
                          <Select
                            options={UOM_OPTIONS}
                            value={line.uom || 'PCS'}
                            onChange={(val: any) => handleLineChange(idx, 'uom', val)}
                          />
                        )}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem' }}>
                        {isView ? (
                          <span style={{
                            padding: '0.2rem 0.5rem',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            backgroundColor: line.is_refillable ? '#eff6ff' : '#f1f5f9',
                            color: line.is_refillable ? '#1d4ed8' : '#64748b'
                          }}>
                            {line.is_refillable ? 'Yes' : 'No'}
                          </span>
                        ) : (
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={!!line.is_refillable}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                handleLineChange(idx, 'is_refillable', checked);
                                if (!checked) {
                                  // Default issued qty to delivery quantity; returned containers don't apply
                                  handleLineChange(idx, 'issued_container_qty', line.quantity || 0);
                                  handleLineChange(idx, 'returned_container_qty', 0);
                                }
                              }}
                              style={{ width: '16px', height: '16px', accentColor: '#2563eb' }}
                            />
                            <span style={{ fontSize: '0.78rem', color: '#475569' }}>Refillable</span>
                          </label>
                        )}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem' }}>
                        {isView ? (
                          <span>{line.issued_container_qty ?? line.quantity ?? 0}</span>
                        ) : (
                          <Input
                            type="number"
                            value={line.issued_container_qty ?? line.quantity ?? 0}
                            onChange={(e) => handleLineChange(idx, 'issued_container_qty', parseFloat(e.target.value) || 0)}
                            min={0}
                            step="any"
                            style={{ width: '100%', height: '36px' }}
                          />
                        )}
                      </td>
                      <td style={{ padding: '0.65rem 0.75rem' }}>
                        {isView ? (
                          <span>{line.is_refillable ? (line.returned_container_qty || 0) : '—'}</span>
                        ) : line.is_refillable ? (
                          <Input
                            type="number"
                            value={line.returned_container_qty ?? 0}
                            onChange={(e) => handleLineChange(idx, 'returned_container_qty', parseFloat(e.target.value) || 0)}
                            min={0}
                            style={{ width: '100%', height: '36px' }}
                          />
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontStyle: 'italic' }}>— (N/A)</span>
                        )}
                      </td>
                      {!isView && (
                        <td style={{ padding: '0.65rem 0.75rem', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(idx)}
                            style={{
                              border: 'none',
                              backgroundColor: 'transparent',
                              color: '#ef4444',
                              cursor: 'pointer',
                              padding: '0.25rem',
                              borderRadius: '4px'
                            }}
                            title="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: Notes & Remarks */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1.25rem 1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
        }}>
          <h2 style={{ margin: '0 0 0.85rem 0', fontSize: '1rem', fontWeight: 650, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>📝</span> Remarks & Dispatch Instructions
          </h2>
          <div>
            <textarea
              rows={3}
              placeholder="Add dispatch instructions, transporter vehicle details, or gate pass remarks..."
              value={formData.notes || ''}
              onChange={(e) => updateField('notes', e.target.value)}
              disabled={isView}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                fontSize: '0.85rem',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontFamily: 'inherit',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.15s ease'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
