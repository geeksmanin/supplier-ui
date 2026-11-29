import React, { useState } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { InventoryDesktop } from './Inventory.desktop';
import { InventoryMobile } from './Inventory.mobile';

export interface Location {
  id: string;
  name: string;
  code: string;
  address: string;
  stockCount: number;
}

export interface Batch {
  id: string;
  batchNumber: string;
  sku: string;
  quantity: number;
  expiryDate: string;
  status: 'active' | 'expired' | 'hold';
}

export const Inventory: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const [locations, setLocations] = useState<Location[]>([
    { id: '1', name: 'Primary Warehouse A', code: 'WH-A', address: '123 Logistics Blvd, NYC', stockCount: 1540 },
    { id: '2', name: 'Retail Storefront - Manhattan', code: 'STORE-MNT', address: '456 Broadway, NY', stockCount: 320 },
    { id: '3', name: 'Jersey Storage Depot', code: 'DEPOT-NJ', address: '789 Turnpike Rd, NJ', stockCount: 0 },
  ]);

  const [batches, setBatches] = useState<Batch[]>([
    { id: '1', batchNumber: 'BAT-202605-01', sku: 'NIKE-RUN-BL-M', quantity: 15, expiryDate: '2028-05-20', status: 'active' },
    { id: '2', batchNumber: 'BAT-202605-02', sku: 'LEVIS-JKT-BR-L', quantity: 5, expiryDate: '2030-10-15', status: 'active' },
    { id: '3', batchNumber: 'BAT-202501-99', sku: 'SONY-WF-BK', quantity: 12, expiryDate: '2026-01-10', status: 'expired' },
  ]);

  const [stockMode, setStockMode] = useState<'GRN' | 'MANUAL'>('GRN'); // Managed GRN vs Manual stock overrides

  const handleUpdateStock = (locId: string, diff: number) => {
    setLocations(prev => prev.map(l => {
      if (l.id !== locId) return l;
      return { ...l, stockCount: Math.max(0, l.stockCount + diff) };
    }));
  };

  const handleCreateBatch = (batchNum: string, sku: string, qty: number) => {
    const newBatch: Batch = {
      id: `batch_${sku}_${batchNum}_${Date.now()}`,
      batchNumber: batchNum,
      sku,
      quantity: qty,
      expiryDate: new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
      status: 'active'
    };
    setBatches(prev => [newBatch, ...prev]);
  };

  const [batchSearchQuery, setBatchSearchQuery] = useState('');
  const [batchPageSize, setBatchPageSize] = useState(10);
  const [batchCurrentPage, setBatchCurrentPage] = useState(1);

  const props = {
    locations,
    batches,
    stockMode,
    setStockMode,
    onUpdateStock: handleUpdateStock,
    onCreateBatch: handleCreateBatch,
    batchSearchQuery,
    setBatchSearchQuery,
    batchPageSize,
    setBatchPageSize,
    batchCurrentPage,
    setBatchCurrentPage,
  };

  return isDesktop ? <InventoryDesktop {...props} /> : <InventoryMobile {...props} />;
};
export type InventoryProps = typeof Inventory;
