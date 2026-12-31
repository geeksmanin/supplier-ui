import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { X, Search, Layers } from 'lucide-react';
import { ItemSlottingModalProps, ItemSlottingFormState, SLOT_TYPE_OPTIONS } from './ItemSlottingModal.types';

interface ItemSlottingModalDesktopProps extends ItemSlottingModalProps {
  form: ItemSlottingFormState;
}

export const ItemSlottingModalDesktop: React.FC<ItemSlottingModalDesktopProps> = ({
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
        backgroundColor: 'rgba(15, 23, 42, 0.4)',
        backdropFilter: 'blur(4px)',
        zIndex: 10005,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        boxSizing: 'border-box',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 520,
          backgroundColor: 'var(--bg-primary, #ffffff)',
          borderRadius: 16,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
          border: '1px solid var(--border-color, #e2e8f0)',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
          overflow: 'hidden',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-color, #e2e8f0)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'var(--bg-subtle, #f8fafc)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: 'var(--primary-subtle, #eff6ff)',
                color: 'var(--primary-color, #2563eb)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #bfdbfe',
              }}
            >
              <Layers size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--text-primary, #0f172a)' }}>
                {mode === 'create' ? 'Add Item Storage Slot' : 'Edit Item Storage Slot'}
              </h3>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary, #64748b)' }}>
                {mode === 'create'
                  ? 'Assign an item or SKU to a warehouse storage room'
                  : 'Update storage room, slot type, or default putaway'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary, #64748b)',
              padding: 4,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={form.handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Product / Variant Selection */}
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary, #334155)', marginBottom: 6 }}>
                Product / Variant <span style={{ color: '#ef4444' }}>*</span>
              </label>

              {form.selectedVariantId ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    backgroundColor: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    borderRadius: 10,
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1, paddingRight: 10 }}>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        fontSize: 12.5,
                        color: '#0284c7',
                        backgroundColor: '#e0f2fe',
                        padding: '2px 6px',
                        borderRadius: 4,
                      }}
                    >
                      {form.selectedSkuCode || form.selectedVariantId}
                    </span>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary, #0f172a)', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {form.selectedVariantName}
                    </div>
                  </div>
                  {mode === 'create' && (
                    <Button variant="ghost" type="button" onClick={form.clearSelectedProduct} style={{ fontSize: 12, padding: '4px 8px', color: '#0284c7', fontWeight: 600 }}>
                      Change
                    </Button>
                  )}
                </div>
              ) : (
                <div style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', backgroundColor: 'var(--bg-primary, #ffffff)', borderRadius: 8, border: '1px solid var(--border-color, #cbd5e1)' }}>
                    <Search size={16} color="#94a3b8" />
                    <input
                      type="text"
                      placeholder="Search SKU code or product name (e.g. 4899)..."
                      value={form.searchQuery}
                      onChange={(e) => form.setSearchQuery(e.target.value)}
                      autoFocus
                      style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', fontSize: 13, color: 'var(--text-primary, #0f172a)' }}
                    />
                    {form.searching && (
                      <div
                        className="animate-pulse"
                        style={{ width: 48, height: 14, borderRadius: 6, backgroundColor: '#e2e8f0', flexShrink: 0 }}
                      />
                    )}
                  </div>

                  {form.searchResults.length > 0 && (
                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, backgroundColor: 'var(--bg-primary, #ffffff)', borderRadius: 10, boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', border: '1px solid var(--border-color, #e2e8f0)', maxHeight: 200, overflowY: 'auto', zIndex: 20 }}>
                      {form.searchResults.map((prod) => (
                        <div
                          key={prod.variant_id}
                          onClick={() => form.selectProduct(prod)}
                          style={{ padding: '9px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}
                        >
                          <div style={{ minWidth: 0, flex: 1, paddingRight: 8 }}>
                            <span style={{ fontFamily: 'monospace', fontSize: 11.5, fontWeight: 700, color: '#0284c7' }}>{prod.sku_code || prod.variant_id}</span>
                            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{prod.variant_name}</div>
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 600, color: '#16a34a', backgroundColor: '#f0fdf4', padding: '2px 8px', borderRadius: 6 }}>Stock: {prod.current_stock ?? 0}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {form.searchQuery && !form.searching && form.searchResults.length === 0 && (
                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, padding: '12px 14px', backgroundColor: 'var(--bg-primary, #ffffff)', borderRadius: 10, boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', border: '1px solid var(--border-color, #e2e8f0)', fontSize: 12.5, color: '#64748b', zIndex: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <span>No matching products found.</span>
                      <Button
                        variant="secondary"
                        type="button"
                        onClick={() => form.selectProduct({ variant_id: form.searchQuery.trim(), sku_code: form.searchQuery.trim(), variant_name: `Custom SKU: ${form.searchQuery.trim()}` })}
                        style={{ fontSize: 12, padding: '5px 10px', alignSelf: 'flex-start' }}
                      >
                        Use &quot;{form.searchQuery.trim()}&quot; as SKU / Variant ID
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Storage Room */}
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary, #334155)', marginBottom: 6 }}>
                Storage Room / Bin <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Select value={form.locationId} onChange={(val) => form.setLocationId(String(val || ''))} options={form.mergedRoomOptions} placeholder="Select Storage Room / Bin..." />
            </div>

            {/* Slot Type */}
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary, #334155)', marginBottom: 6 }}>Slot Type</label>
              <Select value={form.slotType} onChange={(val) => form.setSlotType(String(val || 'PRIMARY'))} options={SLOT_TYPE_OPTIONS} />
            </div>

            {/* Default Putaway */}
            <div
              style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px', backgroundColor: 'var(--bg-subtle, #f8fafc)', borderRadius: 8, border: '1px solid var(--border-color, #e2e8f0)', cursor: 'pointer' }}
              onClick={() => form.setIsDefaultPutaway(!form.isDefaultPutaway)}
            >
              <input type="checkbox" id="desk_default_putaway" checked={form.isDefaultPutaway} onChange={(e) => form.setIsDefaultPutaway(e.target.checked)} style={{ marginTop: 2, cursor: 'pointer', accentColor: '#2563eb' }} onClick={(e) => e.stopPropagation()} />
              <label htmlFor="desk_default_putaway" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 2 }} onClick={(e) => e.stopPropagation()}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary, #0f172a)' }}>Default Putaway Location</span>
                <span style={{ fontSize: 11.5, color: 'var(--text-secondary, #64748b)' }}>When goods of this SKU are received, auto-route them into this storage room.</span>
              </label>
            </div>

            {/* Remarks */}
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary, #334155)', marginBottom: 6 }}>Remarks / Bay Notes <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Optional)</span></label>
              <input type="text" placeholder="e.g. Rack A Shelf 2" value={form.remarks} onChange={(e) => form.setRemarks(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-color, #cbd5e1)', fontSize: 13, outline: 'none', backgroundColor: 'var(--bg-primary, #ffffff)' }} />
            </div>
          </div>

          {/* Footer */}
          <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border-color, #e2e8f0)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, backgroundColor: 'var(--bg-subtle, #f8fafc)' }}>
            <Button variant="secondary" type="button" onClick={onClose} disabled={form.saving} style={{ backgroundColor: 'var(--bg-primary, #ffffff)', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 16px', fontSize: 13 }}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={form.saving || !form.selectedVariantId || !form.locationId} style={{ backgroundColor: '#2563eb', color: '#ffffff', padding: '8px 20px', fontSize: 13, fontWeight: 600 }}>{form.saving ? 'Saving...' : mode === 'create' ? 'Add Item Slot' : 'Save Changes'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};
