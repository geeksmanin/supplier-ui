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

export const SalesChallanFormPageMobile: React.FC<SalesChallanFormPageProps> = ({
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
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', paddingBottom: '90px', fontFamily: 'Inter, sans-serif' }}>
      {/* Mobile Top Header */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <button
            type="button"
            onClick={onBack}
            style={{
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
            }}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
              {isView ? `Challan #${formData.challan_number || id}` : isEdit ? `Edit Challan #${formData.challan_number || id}` : 'New Sales Challan'}
            </h1>
          </div>
        </div>

        {isEdit && (
          <span style={{
            padding: '0.15rem 0.5rem',
            borderRadius: '10px',
            fontSize: '0.7rem',
            fontWeight: 600,
            backgroundColor: statusBadge.bg,
            color: statusBadge.color,
            border: `1px solid ${statusBadge.border}`
          }}>
            {formData.status}
          </span>
        )}
      </div>

      {/* Main Form Fields Container */}
      <div style={{ padding: '1rem' }}>
        {!isEdit && !isView && hasDraft && (
          <div style={{ marginBottom: '1rem' }}>
            <DraftBanner
              draftTime={draftTime}
              onRestore={handleRestoreDraft}
              onDiscard={handleDismissDraft}
            />
          </div>
        )}

        {/* Section 1: Basic Information */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '1rem',
          marginBottom: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem'
        }}>
          <h2 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 650, color: '#1e293b' }}>
            📄 Basic & Dispatch Details
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                Challan Number *
              </label>
              <Input
                type="text"
                placeholder="e.g. CH-2026-001"
                value={formData.challan_number}
                onChange={(e) => updateField('challan_number', e.target.value)}
                disabled={isView || isEdit}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                Customer / Organisation *
              </label>
              <Select
                options={organisations.map(org => ({ label: org.name, value: String(org.id) }))}
                value={formData.customer_id}
                onChange={(val: any) => updateField('customer_id', val)}
                placeholder="Select customer..."
                disabled={isView}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                Source Location / Dispatch Warehouse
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
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                Sales Order Reference
              </label>
              <Select
                options={[
                  { label: 'None (Standalone Challan)', value: '' },
                  ...salesOrders.map(order => ({
                    label: `${order.order_number || 'Order #' + order.id}`,
                    value: String(order.id)
                  }))
                ]}
                value={formData.sales_order_id ? String(formData.sales_order_id) : ''}
                onChange={(val: any) => updateField('sales_order_id', val || '')}
                placeholder="Link to sales order (optional)..."
                disabled={isView}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                  Challan Date *
                </label>
                <Input
                  type="date"
                  value={formData.challan_date}
                  onChange={(e) => updateField('challan_date', e.target.value)}
                  disabled={isView}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                  Status
                </label>
                <Select
                  options={STATUS_OPTIONS}
                  value={formData.status}
                  onChange={(val: any) => updateField('status', val)}
                  disabled={isView}
                />
              </div>
            </div>
          </div>

          {/* Statutory Details (Mobile) */}
          {formData.customer_id && (
            <div style={{
              backgroundColor: '#f8fafc',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              padding: '0.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e293b' }}>
                  🏢 Statutory & GST Details
                </span>
                <span style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: '9999px',
                  backgroundColor: formData.customer_gstin ? '#dcfce7' : '#f1f5f9',
                  color: formData.customer_gstin ? '#15803d' : '#64748b'
                }}>
                  {formData.customer_reg_type || (formData.customer_gstin ? 'Regular' : 'Unregistered')}
                </span>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.2rem' }}>
                  GSTIN / Tax ID
                </label>
                {isView ? (
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>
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
                      padding: '0.4rem 0.6rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.8rem',
                      fontFamily: 'monospace',
                      boxSizing: 'border-box'
                    }}
                  />
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.2rem' }}>
                    PAN Number
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>
                      {formData.customer_pan || '-'}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={formData.customer_pan || ''}
                      onChange={(e) => updateField('customer_pan', e.target.value.toUpperCase())}
                      placeholder="e.g. AAAPJ1234A"
                      style={{
                        width: '100%',
                        padding: '0.4rem 0.6rem',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.8rem',
                        fontFamily: 'monospace',
                        boxSizing: 'border-box'
                      }}
                    />
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.2rem' }}>
                    Place of Supply
                  </label>
                  {isView ? (
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f172a' }}>
                      {formData.place_of_supply || '-'}
                    </div>
                  ) : (
                    <Select
                      value={formData.place_of_supply || ''}
                      onChange={(val) => updateField('place_of_supply', String(val))}
                      placeholder="Select State..."
                      options={[
                        { value: '', label: 'Select State...' },
                        ...INDIAN_STATES_GST_OPTIONS
                      ]}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Addresses (Mobile) */}
          {formData.customer_id && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '0.2rem' }}>
                  📦 Shipping / Delivery Address
                </label>
                {isView ? (
                  <div style={{ fontSize: '0.8rem', color: '#334155', backgroundColor: '#f8fafc', padding: '0.45rem', borderRadius: '6px' }}>
                    {formData.shipping_address || 'Not specified'}
                  </div>
                ) : (
                  <textarea
                    rows={2}
                    placeholder="Enter shipping address..."
                    value={formData.shipping_address || ''}
                    onChange={(e) => updateField('shipping_address', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.4rem 0.6rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.8rem',
                      boxSizing: 'border-box',
                      fontFamily: 'inherit'
                    }}
                  />
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '0.2rem' }}>
                  🧾 Billing Address
                </label>
                {isView ? (
                  <div style={{ fontSize: '0.8rem', color: '#334155', backgroundColor: '#f8fafc', padding: '0.45rem', borderRadius: '6px' }}>
                    {formData.billing_address || 'Not specified'}
                  </div>
                ) : (
                  <textarea
                    rows={2}
                    placeholder="Enter billing address..."
                    value={formData.billing_address || ''}
                    onChange={(e) => updateField('billing_address', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.4rem 0.6rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.8rem',
                      boxSizing: 'border-box',
                      fontFamily: 'inherit'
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
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '1rem',
          marginBottom: '1rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h2 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 650, color: '#1e293b' }}>
              📦 Item Lines ({formData.lines.length})
            </h2>
            {!isView && (
              <Button
                variant="secondary"
                onClick={handleAddLine}
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
              >
                + Add Item
              </Button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {formData.lines.length === 0 ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.8rem' }}>
                No items added yet. Click "+ Add Item" to add products.
              </div>
            ) : (
              formData.lines.map((line, idx) => (
                <div key={line.id || line.variant_id || (line as any).line_id || `challan_line_${idx}`} style={{
                  border: '1px solid #f1f5f9',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  backgroundColor: '#f8fafc'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2563eb' }}>
                      Item #{idx + 1}
                    </span>
                    {!isView && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLine(idx)}
                        style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', marginBottom: '0.2rem' }}>Product</label>
                      {isView ? (
                        <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{line.product_name_snapshot || line.product_id}</div>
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
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', marginBottom: '0.2rem' }}>Quantity</label>
                        {isView ? (
                          <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{line.quantity}</span>
                        ) : (
                          <Input
                            type="number"
                            value={line.quantity}
                            onChange={(e) => handleLineChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                            min={0.01}
                          />
                        )}
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', marginBottom: '0.2rem' }}>UOM</label>
                        {isView ? (
                          <span style={{ fontSize: '0.82rem' }}>{line.uom || 'PCS'}</span>
                        ) : (
                          <Select
                            options={UOM_OPTIONS}
                            value={line.uom || 'PCS'}
                            onChange={(val: any) => handleLineChange(idx, 'uom', val)}
                          />
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                      <input
                        type="checkbox"
                        checked={!!line.is_refillable}
                        onChange={(e) => handleLineChange(idx, 'is_refillable', e.target.checked)}
                        disabled={isView}
                        id={`refillable-${idx}`}
                        style={{ accentColor: '#2563eb' }}
                      />
                      <label htmlFor={`refillable-${idx}`} style={{ fontSize: '0.75rem', color: '#475569', cursor: 'pointer' }}>
                        Refillable Container Tracking
                      </label>
                    </div>

                    {line.is_refillable && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', marginBottom: '0.2rem' }}>Issued Qty</label>
                          <Input
                            type="number"
                            value={line.issued_container_qty ?? 0}
                            onChange={(e) => handleLineChange(idx, 'issued_container_qty', parseFloat(e.target.value) || 0)}
                            disabled={isView}
                            min={0}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', marginBottom: '0.2rem' }}>Returned Qty</label>
                          <Input
                            type="number"
                            value={line.returned_container_qty ?? 0}
                            onChange={(e) => handleLineChange(idx, 'returned_container_qty', parseFloat(e.target.value) || 0)}
                            disabled={isView}
                            min={0}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Section 3: Notes */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '1rem'
        }}>
          <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', fontWeight: 650, color: '#1e293b' }}>
            📝 Remarks & Dispatch Instructions
          </h2>
          <textarea
            rows={3}
            placeholder="Add dispatch instructions or remarks..."
            value={formData.notes || ''}
            onChange={(e) => updateField('notes', e.target.value)}
            disabled={isView}
            style={{
              width: '100%',
              padding: '0.5rem',
              fontSize: '0.82rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              fontFamily: 'inherit',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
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
        zIndex: 30,
        boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
      }}>
        {isView ? (
          <Button
            variant="primary"
            onClick={() => {
              const search = window.location.search;
              window.location.hash = `#/sales-challans/${id}/edit${search}`;
            }}
            style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
          >
            <Edit size={16} />
            Edit Challan
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={onBack}
              disabled={saving || loading}
              style={{ flex: 1 }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              disabled={saving || loading}
              style={{ flex: 2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
            >
              <Save size={16} />
              {saving ? 'Saving...' : isEdit ? 'Save' : 'Save Challan'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
