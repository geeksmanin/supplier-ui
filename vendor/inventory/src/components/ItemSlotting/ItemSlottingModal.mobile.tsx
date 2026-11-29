import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { X, Search, Layers } from 'lucide-react';
import { ItemSlottingModalProps, ItemSlottingFormState, SLOT_TYPE_OPTIONS } from './ItemSlottingModal.types';

interface ItemSlottingModalMobileProps extends ItemSlottingModalProps {
  form: ItemSlottingFormState;
}

export const ItemSlottingModalMobile: React.FC<ItemSlottingModalMobileProps> = ({
  isOpen,
  onClose,
  mode,
  form,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(3px)',
        zIndex: 10005,
        display: 'flex',
        alignItems: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxHeight: '90vh',
          backgroundColor: 'var(--bg-primary, #ffffff)',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Grabber */}
        <div style={{ padding: '8px 16px 12px', borderBottom: '1px solid var(--border-color, #e2e8f0)', display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: 'var(--bg-subtle, #f8fafc)' }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: '#cbd5e1', marginBottom: 10 }} />
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Layers size={18} color="#2563eb" />
              <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary, #0f172a)' }}>
                {mode === 'create' ? 'Add Item Slot' : 'Edit Item Slot'}
              </span>
            </div>
            <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', padding: 4, color: '#64748b' }}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={form.handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Product / Variant */}
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary, #334155)', marginBottom: 5 }}>
                Product / Variant <span style={{ color: '#ef4444' }}>*</span>
              </label>

              {form.selectedVariantId ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 8 }}>
                  <div style={{ minWidth: 0, flex: 1, paddingRight: 8 }}>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12, color: '#0284c7' }}>{form.selectedSkuCode || form.selectedVariantId}</span>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary, #0f172a)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{form.selectedVariantName}</div>
                  </div>
                  {mode === 'create' && (
                    <Button variant="ghost" type="button" onClick={form.clearSelectedProduct} style={{ fontSize: 12, padding: '3px 6px', color: '#0284c7' }}>Change</Button>
                  )}
                </div>
              ) : (
                <div style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', backgroundColor: 'var(--bg-primary, #ffffff)', borderRadius: 8, border: '1px solid var(--border-color, #cbd5e1)' }}>
                    <Search size={15} color="#94a3b8" />
                    <input
                      type="text"
                      placeholder="Search SKU or name (e.g. 4899)..."
                      value={form.searchQuery}
                      onChange={(e) => form.setSearchQuery(e.target.value)}
                      style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', fontSize: 13 }}
                    />
                  </div>

                  {form.searchResults.length > 0 && (
                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, backgroundColor: 'var(--bg-primary, #ffffff)', borderRadius: 8, boxShadow: '0 8px 16px rgba(0,0,0,0.1)', border: '1px solid var(--border-color, #e2e8f0)', maxHeight: 180, overflowY: 'auto', zIndex: 30 }}>
                      {form.searchResults.map((prod) => (
                        <div key={prod.variant_id} onClick={() => form.selectProduct(prod)} style={{ padding: '8px 10px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}>
                          <span style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: 700, color: '#0284c7' }}>{prod.sku_code || prod.variant_id}</span>
                          <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b' }}>{prod.variant_name}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Storage Room */}
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary, #334155)', marginBottom: 5 }}>
                Storage Room <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Select value={form.locationId} onChange={(val) => form.setLocationId(String(val || ''))} options={form.mergedRoomOptions} placeholder="Select Room..." />
            </div>

            {/* Slot Type */}
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary, #334155)', marginBottom: 5 }}>Slot Type</label>
              <Select value={form.slotType} onChange={(val) => form.setSlotType(String(val || 'PRIMARY'))} options={SLOT_TYPE_OPTIONS} />
            </div>

            {/* Default Putaway */}
            <div
              style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 12px', backgroundColor: 'var(--bg-subtle, #f8fafc)', borderRadius: 8, border: '1px solid var(--border-color, #e2e8f0)' }}
              onClick={() => form.setIsDefaultPutaway(!form.isDefaultPutaway)}
            >
              <input type="checkbox" id="mob_default_putaway" checked={form.isDefaultPutaway} onChange={(e) => form.setIsDefaultPutaway(e.target.checked)} style={{ marginTop: 2, accentColor: '#2563eb' }} onClick={(e) => e.stopPropagation()} />
              <label htmlFor="mob_default_putaway" style={{ display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary, #0f172a)' }}>Default Putaway Location</span>
                <span style={{ fontSize: 11, color: 'var(--text-secondary, #64748b)' }}>Auto-route incoming items into this room.</span>
              </label>
            </div>

            {/* Remarks */}
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary, #334155)', marginBottom: 5 }}>Remarks (Optional)</label>
              <input type="text" placeholder="e.g. Rack 2 Shelf 1" value={form.remarks} onChange={(e) => form.setRemarks(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border-color, #cbd5e1)', fontSize: 13, backgroundColor: 'var(--bg-primary, #ffffff)' }} />
            </div>
          </div>

          {/* Footer */}
          <div style={{ padding: '12px 16px 24px', borderTop: '1px solid var(--border-color, #e2e8f0)', display: 'flex', gap: 10, backgroundColor: 'var(--bg-subtle, #f8fafc)' }}>
            <Button variant="secondary" type="button" onClick={onClose} disabled={form.saving} style={{ flex: 1, backgroundColor: 'var(--bg-primary, #ffffff)' }}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={form.saving || !form.selectedVariantId || !form.locationId} style={{ flex: 2, backgroundColor: '#2563eb', color: '#ffffff' }}>{form.saving ? 'Saving...' : mode === 'create' ? 'Add Item Slot' : 'Save Changes'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};
