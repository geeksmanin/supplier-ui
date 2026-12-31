import React from 'react';
import { Select } from '@geeksman/core-ui';
import { ShimmerSkeleton } from './ShimmerSkeleton';
import { PutawayRenderProps, DockStockItem } from './PutawayPage.types';

export const PutawayPageMobile: React.FC<PutawayRenderProps> = ({
  dockStocks,
  loading,
  searchQuery,
  setSearchQuery,
  selectedItem,
  setSelectedItem,
  formData,
  setFormData,
  onPutawaySubmit,
  submitting,
  locationsList,
  onRefresh
}) => {
  const filtered = dockStocks.filter(item =>
    item.variant_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.batch_code && item.batch_code.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div style={{ padding: '1rem', width: '100%', boxSizing: 'border-box' }}>
      {/* Mobile Header */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '1rem',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        marginBottom: '1rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h1 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Dock Putaway Queue
          </h1>
          <button
            onClick={onRefresh}
            style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '0.8rem' }}
          >
            🔄
          </button>
        </div>

        <input
          type="text"
          placeholder="Search variant or batch..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '0.65rem 0.85rem',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            fontSize: '0.85rem',
            boxSizing: 'border-box'
          }}
        />
      </div>

      {/* Items List */}
      {loading ? (
        <ShimmerSkeleton rows={4} height={80} gap={10} padding="0.5rem 0" />
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
          No dock stocks awaiting putaway.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map((item: DockStockItem) => (
            <div
              key={item.id}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                padding: '1rem',
                border: '1px solid #e2e8f0',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>
                  {item.variant_id}
                </span>
                <span style={{ fontWeight: 700, color: '#059669', fontSize: '0.9rem' }}>
                  {item.staged_qty} Qty
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b', marginBottom: '10px' }}>
                <span>Batch: <strong style={{ color: '#334155' }}>{item.batch_code || 'DEFAULT'}</strong></span>
                <span>{item.gate_entry_id || 'Direct'}</span>
              </div>

              <button
                onClick={() => {
                  setSelectedItem(item);
                  setFormData({
                    dock_stock_id: item.id,
                    variant_id: item.variant_id,
                    batch_code: item.batch_code || 'DEFAULT',
                    quantity: item.staged_qty,
                    target_location_id: locationsList[0]?.id || ''
                  });
                }}
                style={{
                  width: '100%',
                  padding: '0.65rem',
                  borderRadius: '8px',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '0.85rem'
                }}
              >
                📥 Putaway to Rack
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Mobile Drawer/Modal */}
      {selectedItem && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15,23,42,0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'flex-end'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderTopLeftRadius: '16px',
            borderTopRightRadius: '16px',
            width: '100%',
            padding: '1.25rem',
            boxSizing: 'border-box'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', color: '#0f172a' }}>
                Putaway: {selectedItem.variant_id}
              </h3>
              <button
                onClick={() => setSelectedItem(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.4rem', color: '#64748b' }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={onPutawaySubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Target Storage Bin / Rack
                </label>
                <Select
                  value={formData.target_location_id}
                  onChange={(val) => setFormData(prev => ({ ...prev, target_location_id: String(val) }))}
                  options={locationsList.map(loc => ({
                    value: loc.id,
                    label: `📍 ${loc.name}`
                  }))}
                  placeholder="Select Target Storage Bin / Rack..."
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedItem.staged_qty}
                  value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseFloat(e.target.value) || 0 }))}
                  required
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.9rem',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.95rem'
                }}
              >
                {submitting ? 'Shelving...' : 'Confirm Putaway'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
