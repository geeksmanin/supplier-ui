import React, { useState } from 'react';
import { Location, Batch } from './Inventory';
import { Button, Input, Select } from '@geeksman/core-ui';

interface InventoryMobileProps {
  locations: Location[];
  batches: Batch[];
  stockMode: 'GRN' | 'MANUAL';
  setStockMode: (val: 'GRN' | 'MANUAL') => void;
  onUpdateStock: (id: string, diff: number) => void;
  onCreateBatch: (batchNum: string, sku: string, qty: number) => void;
}

export const InventoryMobile: React.FC<InventoryMobileProps> = ({
  locations,
  batches,
  stockMode,
  setStockMode,
  onUpdateStock,
  onCreateBatch,
}) => {
  const [activeTab, setActiveTab] = useState<'locations' | 'batches' | 'receive'>('locations');
  const [batchForm, setBatchForm] = useState({ batchNum: '', sku: '', qty: 0 });

  const handleSubmitBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchForm.batchNum || !batchForm.sku || batchForm.qty <= 0) return;
    onCreateBatch(batchForm.batchNum, batchForm.sku, batchForm.qty);
    setBatchForm({ batchNum: '', sku: '', qty: 0 });
    setActiveTab('batches');
  };

  const getStatusColor = (status: Batch['status']) => {
    switch (status) {
      case 'active': return 'var(--success)';
      case 'expired': return 'var(--danger)';
      case 'hold': return 'var(--warning)';
    }
  };

  const getTabButtonStyle = (tab: typeof activeTab): React.CSSProperties => ({
    flex: 1,
    padding: '0.6rem',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.8rem',
    textAlign: 'center',
    transition: 'all var(--transition-fast)',
    backgroundColor: activeTab === tab ? 'var(--accent)' : 'transparent',
    color: activeTab === tab ? '#ffffff' : 'var(--text-secondary)',
  });

  return (
    <div style={{ paddingBottom: '2rem' }}>
      {/* Title */}
      <div style={{ marginBottom: '1.25rem' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0 }}>Warehouse</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Locations, Batches & GRN entries</p>
      </div>

      {/* Mode / Adjustments Toggle */}
      <div className="glass" style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Stock Edit Mode:</span>
        <Select
          value={stockMode}
          onChange={(val) => setStockMode(val as any)}
          options={[
            { value: 'GRN', label: 'Managed GRN' },
            { value: 'MANUAL', label: 'Manual Stock' },
          ]}
          style={{ minWidth: '150px' }}
        />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', padding: '0.25rem', marginBottom: '1.25rem' }}>
        <button style={getTabButtonStyle('locations')} onClick={() => setActiveTab('locations')}>Locations</button>
        <button style={getTabButtonStyle('batches')} onClick={() => setActiveTab('batches')}>Batches</button>
        {stockMode === 'GRN' && <button style={getTabButtonStyle('receive')} onClick={() => setActiveTab('receive')}>Receive</button>}
      </div>

      {/* Tab content */}
      {activeTab === 'locations' && (
        <div>
          {locations.map(loc => (
            <div key={loc.id} className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{loc.name}</span>
                <span style={{ fontSize: '0.9rem', color: 'var(--accent)', fontWeight: 'bold' }}>{loc.stockCount} items</span>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{loc.address}</span>
              {stockMode === 'MANUAL' && (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <Button variant="secondary" onClick={() => onUpdateStock(loc.id, -10)} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}>-10</Button>
                  <Button variant="secondary" onClick={() => onUpdateStock(loc.id, 10)} style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}>+10</Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'batches' && (
        <div>
          {batches.map(b => (
            <div key={b.id} className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{b.batchNumber}</span>
                <span style={{
                  padding: '0.15rem 0.4rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: getStatusColor(b.status)
                }}>{b.status}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <span>SKU: <strong style={{ fontFamily: 'monospace', color: 'var(--text-primary)' }}>{b.sku}</strong></span>
                <span>Qty: <strong style={{ color: 'var(--text-primary)' }}>{b.quantity}</strong></span>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Expiry: {b.expiryDate}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'receive' && (
        <form onSubmit={handleSubmitBatch} className="glass" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input label="Batch Number" value={batchForm.batchNum} onChange={(e) => setBatchForm((prev) => ({ ...prev, batchNum: e.target.value }))} placeholder="e.g. BAT-202605-05" style={{ marginBottom: 0 }} required />
          <Input label="Product SKU" value={batchForm.sku} onChange={(e) => setBatchForm((prev) => ({ ...prev, sku: e.target.value }))} placeholder="e.g. SONY-WF-BK" style={{ marginBottom: 0 }} required />
          <Input label="Quantity" type="number" value={batchForm.qty || ''} onChange={(e) => setBatchForm((prev) => ({ ...prev, qty: Number(e.target.value) }))} placeholder="100" style={{ marginBottom: 0 }} required />
          <Button type="submit" style={{ width: '100%', marginTop: '0.5rem' }}>Receive Goods</Button>
        </form>
      )}
    </div>
  );
};
