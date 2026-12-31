import React, { useState } from 'react';
import { Location, Batch } from './Inventory';
import { Button, Input, DataTable, Column } from '@geeksman/core-ui';

interface InventoryDesktopProps {
  locations: Location[];
  batches: Batch[];
  stockMode: 'GRN' | 'MANUAL';
  setStockMode: (val: 'GRN' | 'MANUAL') => void;
  onUpdateStock: (id: string, diff: number) => void;
  onCreateBatch: (batchNum: string, sku: string, qty: number) => void;
  batchSearchQuery: string;
  setBatchSearchQuery: (val: string) => void;
  batchPageSize: number;
  setBatchPageSize: (size: number) => void;
  batchCurrentPage: number;
  setBatchCurrentPage: (page: number) => void;
}

export const InventoryDesktop: React.FC<InventoryDesktopProps> = ({
  locations,
  batches,
  stockMode,
  setStockMode,
  onUpdateStock,
  onCreateBatch,
  batchSearchQuery,
  setBatchSearchQuery,
  batchPageSize,
  setBatchPageSize,
  batchCurrentPage,
  setBatchCurrentPage,
}) => {
  const [newBatchNum, setNewBatchNum] = useState('');
  const [newBatchSku, setNewBatchSku] = useState('');
  const [newBatchQty, setNewBatchQty] = useState(0);

  const handleSubmitBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatchNum || !newBatchSku || newBatchQty <= 0) return;
    onCreateBatch(newBatchNum, newBatchSku, newBatchQty);
    setNewBatchNum('');
    setNewBatchSku('');
    setNewBatchQty(0);
  };

  const getStatusColor = (status: Batch['status']) => {
    switch (status) {
      case 'active': return '#059669';
      case 'expired': return '#dc2626';
      case 'hold': return '#d97706';
    }
  };

  const batchColumns: Column<Batch>[] = [
    { key: 'index', label: '#', width: '60px', render: (_, __, idx) => (batchCurrentPage - 1) * batchPageSize + idx + 1 },
    { key: 'batchNumber', label: 'Batch No', sortable: true, filterType: 'text', filterPlaceholder: 'Filter Batch...', render: (val) => <strong>{val}</strong> },
    { key: 'sku', label: 'SKU', sortable: true, filterType: 'text', filterPlaceholder: 'Filter SKU...' },
    { key: 'quantity', label: 'Qty', align: 'right', sortable: true, render: (val) => <strong>{val}</strong> },
    { key: 'expiryDate', label: 'Expiry Date', sortable: true },
    {
      key: 'status',
      label: 'Status',
      align: 'right',
      filterType: 'select',
      filterOptions: ['active', 'expired', 'hold'],
      render: (val) => (
        <span style={{
          padding: '0.15rem 0.4rem',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.7rem',
          fontWeight: 600,
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          color: getStatusColor(val)
        }}>
          {String(val).toUpperCase()}
        </span>
      )
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: '#111827' }}>Inventory & Warehouse</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Manage storage locations, track active product batches, and adjust stock.
          </p>
        </div>

        {/* Mode Selector */}
        <div style={{ display: 'flex', gap: '0.5rem', backgroundColor: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: 'var(--radius-md)' }}>
          <Button
            variant={stockMode === 'GRN' ? 'primary' : 'ghost'}
            onClick={() => setStockMode('GRN')}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
          >
            Managed GRN
          </Button>
          <Button
            variant={stockMode === 'MANUAL' ? 'primary' : 'ghost'}
            onClick={() => setStockMode('MANUAL')}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
          >
            Manual Stock Override
          </Button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Locations */}
        <section className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginTop: 0, marginBottom: '1rem', color: '#111827' }}>Storage Locations</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {locations.map(loc => (
              <div key={loc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div>
                  <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '0.9rem', fontWeight: 'bold' }}>{loc.name} ({loc.code})</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{loc.address}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--accent)' }}>{loc.stockCount} items</span>
                  {stockMode === 'MANUAL' && (
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <Button variant="secondary" onClick={() => onUpdateStock(loc.id, -10)} style={{ padding: '0.25rem 0.5rem' }}>-10</Button>
                      <Button variant="secondary" onClick={() => onUpdateStock(loc.id, 10)} style={{ padding: '0.25rem 0.5rem' }}>+10</Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Batches & Receiving */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {stockMode === 'GRN' && (
            <section className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginTop: 0, marginBottom: '1rem', color: '#111827' }}>Receive Goods (GRN Entry)</h2>
              <form onSubmit={handleSubmitBatch} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Input label="Batch Number" value={newBatchNum} onChange={(e) => setNewBatchNum(e.target.value)} placeholder="e.g. BAT-202605-05" style={{ marginBottom: 0 }} required />
                <Input label="Product SKU" value={newBatchSku} onChange={(e) => setNewBatchSku(e.target.value)} placeholder="e.g. SONY-WF-BK" style={{ marginBottom: 0 }} required />
                <Input label="Quantity" type="number" value={newBatchQty || ''} onChange={(e) => setNewBatchQty(Number(e.target.value))} placeholder="100" style={{ marginBottom: 0 }} required />
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <Button type="submit" style={{ width: '100%', height: '42px' }}>Log GRN & Create Batch</Button>
                </div>
              </form>
            </section>
          )}

          <section className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', flex: 1 }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginTop: 0, marginBottom: '1rem', color: '#111827' }}>Active Product Batches</h2>
            <DataTable
              columns={batchColumns}
              data={batches}
              searchVal={batchSearchQuery}
              setSearchVal={setBatchSearchQuery}
              searchPlaceholder="Search in batches..."
              pageSize={batchPageSize}
              setPageSize={setBatchPageSize}
              currentPage={batchCurrentPage}
              setCurrentPage={setBatchCurrentPage}
              totalItems={batches.length}
              onRowClick={(row: any) => {
                if (row?.batch_number) setBatchSearchQuery(String(row.batch_number));
              }}
            />
          </section>
        </div>
      </div>
    </div>
  );
};
