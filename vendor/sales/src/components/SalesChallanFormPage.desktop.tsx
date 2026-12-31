import React from 'react';
import { ArrowLeft, Save, FileText, Edit } from 'lucide-react';
import { Button, Input, Select, DraftBanner, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { SalesChallanFormPageProps } from './SalesChallanFormPage.types';
import {
  CHALLAN_STATUS_OPTIONS as STATUS_OPTIONS,
  getChallanStatusBadgeStyle,
  challanStyles as s,
} from './SalesChallanFormPage.styles';
import { SalesChallanLinesSection } from './SalesChallanLinesSection';
import { SalesChallanAddressesBox } from './SalesChallanAddressesBox';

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
  const statusBadge = getChallanStatusBadgeStyle(formData.status);

  return (
    <div style={s.desktopPage}>
      {/* Sticky Header */}
      <div style={s.desktopHeader}>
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
                  <label style={s.label}>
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
                      style={s.monoInput}
                    />
                  )}
                </div>

                <div>
                  <label style={s.label}>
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
                      style={s.monoInput}
                    />
                  )}
                </div>

                <div>
                  <label style={s.label}>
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
            <SalesChallanAddressesBox
              isView={isView}
              formData={formData}
              orgAddresses={orgAddresses}
              updateField={updateField}
            />
          )}
        </div>

        <SalesChallanLinesSection
          variant="desktop"
          isView={isView}
          formData={formData}
          variants={variants}
          updateField={updateField}
          handleAddLine={handleAddLine}
          handleRemoveLine={handleRemoveLine}
          handleLineChange={handleLineChange}
        />
      </div>
    </div>
  );
};
