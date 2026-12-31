import React from 'react';
import { Button, ConfirmModal, Input, Select } from '@geeksman/core-ui';
import type { ItemFormViewProps } from '../hooks/useItemForm';

const cardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  padding: '1.5rem',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.875rem',
  fontWeight: 600,
  color: '#334155',
  marginBottom: '0.375rem',
  textAlign: 'left',
};

export const ItemFormPageDesktop: React.FC<ItemFormViewProps> = ({
  formData,
  filteredVariants,
  searchQuery,
  showDropdown,
  showDiscardConfirm,
  onSearchChange,
  onDropdownVisibilityChange,
  onChange,
  onSelectVariant,
  onCancel,
  onConfirmDiscard,
  onCancelDiscard,
  onSubmit,
}) => {
  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '6rem' }}>
      <div
        style={{
          position: 'sticky',
          top: 0,
          backgroundColor: '#ffffff',
          zIndex: 50,
          margin: '-2rem -2rem 2rem -2rem',
          padding: '1rem 2rem',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)',
        }}
      >
        <div>
          <div style={{ fontSize: '0.8rem', color: '#6b7280', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
            <span style={{ cursor: 'pointer' }} onClick={onCancel}>Inventory</span>
            <span>/</span>
            <span>Items</span>
            <span>/</span>
            <span style={{ fontWeight: 600, color: '#111827' }}>Register Item</span>
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0.25rem 0 0 0', color: '#0f172a' }}>
            Register Inventory Item
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" onClick={onSubmit}>Register</Button>
        </div>
      </div>

      <form onSubmit={onSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div style={cardStyle}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem', marginBottom: '1.25rem', color: '#1e293b', textAlign: 'left' }}>
            Catalogue Variant Linkage
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'relative' }}>
            <div>
              <label style={labelStyle}>Select Variant / Product <span style={{ color: '#ef4444' }}>*</span></label>
              <div style={{ position: 'relative' }}>
                <Input
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onFocus={() => onDropdownVisibilityChange(true)}
                  placeholder="Type name or SKU to search variants..."
                />
                {showDropdown && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                      zIndex: 100,
                      maxHeight: '220px',
                      overflowY: 'auto',
                      marginTop: '4px',
                    }}
                  >
                    {filteredVariants.length === 0 ? (
                      <div style={{ padding: '0.75rem', fontSize: '0.85rem', color: '#64748b', textAlign: 'center' }}>
                        No matching variants found.
                      </div>
                    ) : (
                      filteredVariants.map((v) => {
                        const attrsStr = Object.entries(v.attributes).map(([key, val]) => `${key}: ${val}`).join(', ');
                        return (
                          <div
                            key={v.id}
                            onClick={() => onSelectVariant(v)}
                            style={{
                              padding: '0.65rem 0.85rem',
                              cursor: 'pointer',
                              borderBottom: '1px solid #f1f5f9',
                              textAlign: 'left',
                              fontSize: '0.85rem',
                              transition: 'background-color 0.15s ease',
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                          >
                            <div style={{ fontWeight: 600, color: '#0f172a' }}>{v.productName}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', marginTop: '0.15rem' }}>
                              <span>{attrsStr || 'Simple Product'}</span>
                              <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{v.skuCode || 'No SKU'}</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label style={labelStyle}>Source System</label>
              <Input
                value={formData.external_source}
                onChange={(e) => onChange({ external_source: e.target.value })}
                placeholder="e.g. catalogue"
                required
                disabled
              />
            </div>
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem', marginBottom: '1.25rem', color: '#1e293b', textAlign: 'left' }}>
            Tracking & Identification Details
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={labelStyle}>SKU Code</label>
              <Input
                value={formData.sku_code}
                onChange={(e) => onChange({ sku_code: e.target.value })}
                placeholder="e.g. SKU-BOX-101"
              />
            </div>

            <div>
              <label style={labelStyle}>Barcode</label>
              <Input
                value={formData.barcode}
                onChange={(e) => onChange({ barcode: e.target.value })}
                placeholder="e.g. 123456789"
              />
            </div>

            <div>
              <label style={labelStyle}>Tracking Capabilities</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formData.is_batch_tracking_enabled} onChange={(e) => onChange({ is_batch_tracking_enabled: e.target.checked })} />
                  Enable Batch Tracking
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formData.is_serial_tracking_enabled} onChange={(e) => onChange({ is_serial_tracking_enabled: e.target.checked })} />
                  Enable Serial Tracking
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formData.is_expiry_enabled} onChange={(e) => onChange({ is_expiry_enabled: e.target.checked })} />
                  Enable Expiry Control
                </label>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Status</label>
              <Select
                value={formData.status}
                onChange={(val) => onChange({ status: String(val) })}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                ]}
              />
            </div>
          </div>
        </div>
      </form>

      <ConfirmModal
        isOpen={showDiscardConfirm}
        title="Discard Unsaved Changes"
        message="Discard all unsaved changes?"
        confirmText="Discard"
        variant="danger"
        onConfirm={onConfirmDiscard}
        onCancel={onCancelDiscard}
      />
    </div>
  );
};
