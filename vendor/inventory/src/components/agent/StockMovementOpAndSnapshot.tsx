import React from 'react';
import { SearchableEntitySelect } from '@geeksman/core-ui';
import type { AgentLocation, AgentProductItem } from '../../hooks/useInventoryAgent';

interface StockMovementOpAndSnapshotProps {
  isMobile?: boolean;
  operation: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER';
  setOperation: (op: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER') => void;
  initialProduct?: AgentProductItem | null;
  selectedVariantId: string;
  setSelectedVariantId: (id: string) => void;
  selectedProductEntity: any;
  setSelectedProductEntity: (entity: any) => void;
  fetchCatalogueVariants: (query: string) => Promise<any[]>;
  locationsList: AgentLocation[];
  selectedLocationId: string;
  destinationLocationId: string;
  sourceBalance: number;
  destBalance: number;
  totalAvailableStock: number;
  unitName: string;
}

export const StockMovementOpAndSnapshot: React.FC<StockMovementOpAndSnapshotProps> = ({
  isMobile,
  operation,
  setOperation,
  initialProduct,
  selectedVariantId,
  setSelectedVariantId,
  selectedProductEntity,
  setSelectedProductEntity,
  fetchCatalogueVariants,
  locationsList,
  selectedLocationId,
  destinationLocationId,
  sourceBalance,
  destBalance,
  totalAvailableStock,
  unitName,
}) => {
  const opPad = isMobile ? '9px 0' : '8px 0';
  return (
    <>
      <div style={{ display: 'flex', gap: 6, marginBottom: isMobile ? 12 : 14, padding: 4, backgroundColor: isMobile ? '#f1f5f9' : 'var(--bg-subtle, #f1f5f9)', borderRadius: 10 }}>
        <button
          type="button"
          onClick={() => setOperation('STOCK_IN')}
          style={{ flex: 1, padding: opPad, border: 'none', borderRadius: 8, backgroundColor: operation === 'STOCK_IN' ? '#008069' : 'transparent', color: operation === 'STOCK_IN' ? '#ffffff' : '#64748b', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
        >
          🟢 Stock In
        </button>
        <button
          type="button"
          onClick={() => setOperation('STOCK_OUT')}
          style={{ flex: 1, padding: opPad, border: 'none', borderRadius: 8, backgroundColor: operation === 'STOCK_OUT' ? '#dc2626' : 'transparent', color: operation === 'STOCK_OUT' ? '#ffffff' : '#64748b', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
        >
          🔴 Stock Out
        </button>
        <button
          type="button"
          onClick={() => setOperation('STOCK_TRANSFER')}
          style={{ flex: 1, padding: opPad, border: 'none', borderRadius: 8, backgroundColor: operation === 'STOCK_TRANSFER' ? '#0284c7' : 'transparent', color: operation === 'STOCK_TRANSFER' ? '#ffffff' : '#64748b', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
        >
          🔄 Transfer
        </button>
      </div>

      <div style={{ marginBottom: isMobile ? 12 : 14 }}>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: isMobile ? '#475569' : 'var(--text-secondary, #475569)', marginBottom: isMobile ? 5 : 6 }}>
          Catalogue Item
        </label>
        {initialProduct ? (
          <div style={{ padding: '10px 14px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, fontWeight: 600, color: '#0f172a' }}>
            {initialProduct.variant_name} ({initialProduct.sku_code || 'N/A'})
          </div>
        ) : (
          <SearchableEntitySelect<any>
            value={selectedVariantId}
            onChange={(val, entity) => {
              setSelectedVariantId(String(val || ''));
              setSelectedProductEntity(entity || null);
            }}
            fetchEntities={fetchCatalogueVariants}
            selectedEntity={selectedProductEntity}
            getEntityId={(item) => String(item.variant_id || item.id || '')}
            getEntityLabel={(item) => `${item.variant_name || item.name || ''} (${item.sku_code || 'SKU N/A'})`}
            getEntitySubtext={(item) => `Stock: ${item.available_quantity ?? 0} ${item.unit_name || 'Units'}`}
            placeholder="Search products by name, SKU or barcode..."
            variant="filter"
            clearable={true}
          />
        )}
      </div>

      {(selectedProductEntity || initialProduct) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: isMobile ? '9px 12px' : '10px 14px',
            borderRadius: 10,
            marginBottom: isMobile ? 12 : 14,
            backgroundColor: operation === 'STOCK_IN' ? '#F0FDF4' : operation === 'STOCK_OUT' ? '#FEF2F2' : '#EFF6FF',
            border: `1.5px solid ${operation === 'STOCK_IN' ? '#BBF7D0' : operation === 'STOCK_OUT' ? '#FECACA' : '#BFDBFE'}`,
            fontSize: isMobile ? 11 : 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: operation === 'STOCK_IN' ? '#15803D' : operation === 'STOCK_OUT' ? '#B91C1C' : '#1D4ED8' }}>
              {operation === 'STOCK_IN' ? '📥 Target Inward:' : operation === 'STOCK_OUT' ? '📤 Source Outward:' : '🔄 Route:'}
            </span>
            <span style={{ color: '#1F2937', fontWeight: 600 }}>
              {operation === 'STOCK_TRANSFER'
                ? `${locationsList.find((l) => l.id === selectedLocationId)?.name || 'Source'} (${sourceBalance}) ➔ ${locationsList.find((l) => l.id === destinationLocationId)?.name || 'Dest'} (${destBalance})`
                : operation === 'STOCK_OUT'
                ? `${locationsList.find((l) => l.id === selectedLocationId)?.name || 'Source'}: ${sourceBalance} ${unitName} available`
                : `${locationsList.find((l) => l.id === selectedLocationId)?.name || 'Dest'}: ${sourceBalance} ${unitName} current`}
            </span>
          </div>
          <span style={{ fontSize: isMobile ? 10 : 11, fontWeight: 700, color: '#008069', padding: '2px 7px', backgroundColor: '#FFFFFF', borderRadius: 6, border: '1px solid #A7F3D0', whiteSpace: 'nowrap' }}>
            Total: {totalAvailableStock.toLocaleString()} {unitName}
          </span>
        </div>
      )}
    </>
  );
};
