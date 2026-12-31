import React from 'react';
import { Package, ScanBarcode, Lock } from 'lucide-react';
import { SearchableEntitySelect } from '@geeksman/core-ui';
import type { StockOperationCardViewProps } from './StockOperationCard.types';

interface StockOperationItemSelectorProps {
  p: StockOperationCardViewProps;
  isMobile?: boolean;
}

export const StockOperationItemSelector: React.FC<StockOperationItemSelectorProps> = ({ p, isMobile = false }) => {
  const {
    initialProduct,
    isProductLocked,
    freezeProductSelection,
    selectedVariantId,
    setSelectedVariantId,
    selectedProductEntity,
    setSelectedProductEntity,
    totalAvailableStock,
    unitName,
    fetchCatalogueVariants,
    setShowScanner,
    operation,
    sourceBalance,
    destBalance,
  } = p;

  const isLocked = Boolean(
    initialProduct &&
      (initialProduct.variant_name || initialProduct.variant_id || (initialProduct as any).id) &&
      (isProductLocked || freezeProductSelection)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: isMobile ? 8 : 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
        <label style={{ fontSize: 12, fontWeight: 600, color: isMobile ? '#334155' : '#475569' }}>
          Catalogue Item
        </label>
        {(selectedProductEntity || (isMobile && initialProduct)) && (
          <span style={{ fontSize: isMobile ? 12 : 11, fontWeight: 700, color: '#008069' }}>
            {isMobile ? `Stock: ${totalAvailableStock} ${unitName}` : `In-Stock: ${totalAvailableStock} ${unitName}`}
          </span>
        )}
      </div>

      {isLocked ? (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: isMobile ? 10 : 8,
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
              {initialProduct?.variant_name || selectedProductEntity?.variant_name}
            </div>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
              SKU: {initialProduct?.sku_code || selectedProductEntity?.sku_code || 'N/A'}
              {(initialProduct?.barcode || selectedProductEntity?.barcode)
                ? ` • ${initialProduct?.barcode || selectedProductEntity?.barcode}`
                : ''}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748B', fontSize: 12, fontWeight: 600 }}>
            <Lock size={14} />
            <span>Locked to item</span>
          </div>
        </div>
      ) : (
        <SearchableEntitySelect
          value={selectedVariantId}
          selectedEntity={selectedProductEntity}
          onChange={(val: any, entity: any) => {
            setSelectedVariantId(val ? String(val) : '');
            setSelectedProductEntity(entity || null);
          }}
          fetchEntities={fetchCatalogueVariants}
          placeholder={isMobile ? 'Search SKU, name, or scan barcode...' : 'Search by SKU, product name, or barcode...'}
          getEntityId={(entity: any) => String(entity.id || entity.variant_id || '')}
          getEntityLabel={(entity: any) => entity.title || entity.variant_name || entity.name || ''}
          maxListHeight={isMobile ? '220px' : '180px'}
          rightElement={
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!isMobile && document.activeElement instanceof HTMLElement) {
                  document.activeElement.blur();
                }
                setShowScanner(true);
              }}
              title="Scan Barcode / QR Code"
              style={
                isMobile
                  ? {
                      minWidth: 44,
                      minHeight: 40,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#008069',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 8,
                    }
                  : {
                      background: 'none',
                      border: 'none',
                      padding: '2px 4px',
                      cursor: 'pointer',
                      color: '#008069',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 4,
                    }
              }
            >
              <ScanBarcode size={isMobile ? 22 : 18} />
            </button>
          }
        />
      )}

      {selectedProductEntity && (
        <div
          style={{
            padding: isMobile ? '8px 12px' : '6px 10px',
            borderRadius: isMobile ? 10 : 8,
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            marginTop: isMobile ? 4 : 2,
          }}
        >
          <Package size={isMobile ? 16 : 14} color="#64748B" />
          <span style={{ color: '#334155' }}>
            {operation === 'STOCK_IN' && destBalance !== null && (
              <>Destination Storage on hand: <b>{destBalance} {unitName}</b></>
            )}
            {operation === 'STOCK_OUT' && sourceBalance !== null && (
              <>Current Source Balance: <b>{sourceBalance} {unitName}</b></>
            )}
            {operation === 'STOCK_TRANSFER' && (
              <>
                Source: <b>{sourceBalance ?? 0} {unitName}</b> ➔ Dest: <b>{destBalance ?? 0} {unitName}</b>
              </>
            )}
            {sourceBalance === null && destBalance === null && (
              <>Total across warehouses: <b>{totalAvailableStock} {unitName}</b></>
            )}
          </span>
        </div>
      )}
    </div>
  );
};
