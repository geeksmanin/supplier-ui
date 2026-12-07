import React from 'react';
import { Select } from '@geeksman/core-ui';
import { PutawayRenderProps, DockStockItem } from './PutawayPage.types';

export const PutawayPageDesktop: React.FC<PutawayRenderProps> = ({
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
    (item.batch_code && item.batch_code.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (item.gate_entry_id && item.gate_entry_id.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div style={{ padding: '1.5rem 2rem', width: '100%', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header Toolbar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem',
        backgroundColor: '#ffffff',
        padding: '1.25rem 1.5rem',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
      }}>
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Warehouse Logistics
          </span>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 0 0' }}>
            Inbound Dock Putaway Management
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search variant, batch, gate entry..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '0.6rem 1rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.85rem',
              width: '280px'
            }}
          />
          <button
            onClick={onRefresh}
            style={{
              padding: '0.6rem 1rem',
              borderRadius: '8px',
              backgroundColor: '#f1f5f9',
              border: '1px solid #cbd5e1',
              color: '#334155',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Dock Staged Stocks Table */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 700, color: '#0f172a' }}>
            Receiving Dock Queue ({filtered.length} items awaiting shelving)
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
            Staged in Dock
          </span>
        </div>

        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
            Loading dock stocks...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
            No goods currently staged at the dock awaiting putaway.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 600 }}>
                <th style={{ padding: '0.75rem 1.5rem' }}>Gate / GRN ID</th>
                <th style={{ padding: '0.75rem 1rem' }}>Variant ID</th>
                <th style={{ padding: '0.75rem 1rem' }}>Batch Code</th>
                <th style={{ padding: '0.75rem 1rem' }}>Staged Quantity</th>
                <th style={{ padding: '0.75rem 1rem' }}>Unloaded At</th>
                <th style={{ padding: '0.75rem 1.5rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item: DockStockItem) => (
                <tr
                  key={item.id}
                  id={`row-${item.id}`}
                  style={{ borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.15s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                >
                  <td style={{ padding: '0.75rem 1.5rem', fontWeight: 600, color: '#0f172a' }}>
                    {item.gate_entry_id || item.grn_id || `DOCK-${item.id}`}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: '#334155' }}>
                    {item.variant_id}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span style={{ backgroundColor: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>
                      {item.batch_code || 'DEFAULT'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#059669' }}>
                    {item.staged_qty} Units
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: '#64748b' }}>
                    {item.unloaded_at ? new Date(item.unloaded_at).toLocaleString() : 'Just now'}
                  </td>
                  <td style={{ padding: '0.75rem 1.5rem', textAlign: 'right' }}>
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
                        padding: '0.4rem 0.85rem',
                        borderRadius: '6px',
                        backgroundColor: '#2563eb',
                        color: '#ffffff',
                        border: 'none',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      📥 Putaway to Rack
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Putaway Modal / Dialog */}
      {selectedItem && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15,23,42,0.5)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            width: '480px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
            overflow: 'hidden'
          }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#2563eb', textTransform: 'uppercase' }}>
                  Execute Putaway
                </span>
                <h3 style={{ margin: '2px 0 0 0', fontSize: '1.1rem', color: '#0f172a' }}>
                  Shelve to Storage Rack
                </h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', color: '#64748b', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={onPutawaySubmit} style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Target Storage Location / Bin Rack
                </label>
                <Select
                  value={formData.target_location_id}
                  onChange={(val) => setFormData(prev => ({ ...prev, target_location_id: String(val) }))}
                  options={locationsList.map(loc => ({
                    value: loc.id,
                    label: `📍 ${loc.name} (${loc.id})`
                  }))}
                  placeholder="Select Target Storage Location..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Quantity to Shelve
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
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.9rem',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Batch Code
                  </label>
                  <input
                    type="text"
                    value={formData.batch_code}
                    readOnly
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: '#f8fafc',
                      fontSize: '0.9rem',
                      boxSizing: 'border-box',
                      color: '#64748b'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  style={{
                    padding: '0.65rem 1.25rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    color: '#475569',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: '0.65rem 1.5rem',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#2563eb',
                    color: '#ffffff',
                    fontWeight: 600,
                    cursor: submitting ? 'not-allowed' : 'pointer'
                  }}
                >
                  {submitting ? 'Shelving...' : 'Confirm Putaway'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
