import React from 'react';
import { ShimmerSkeleton } from '../ShimmerSkeleton';
import { Search, X, Package, Check } from 'lucide-react';
import { AgentProductItem } from '../../hooks/useInventoryAgent';
import { LiveStockProductSelectModalProps } from './LiveStockProductSelectModal.types';

export interface LiveStockProductSelectModalDesktopProps extends LiveStockProductSelectModalProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  items: AgentProductItem[];
  loading: boolean;
}

export const LiveStockProductSelectModalDesktop: React.FC<LiveStockProductSelectModalDesktopProps> = ({
  isOpen,
  onClose,
  onSelectProduct,
  searchQuery,
  setSearchQuery,
  items,
  loading,
}) => {

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(3px)',
        zIndex: 10006,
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
          maxWidth: 480,
          backgroundColor: '#FFFFFF',
          borderRadius: 16,
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '80vh',
          overflow: 'hidden',
          animation: 'fadeInScale 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid #E5E7EB',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#F9FAFB',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: '#ECFDF5',
                color: '#008069',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Package size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#111827' }}>
                Select Product
              </h3>
              <p style={{ margin: 0, fontSize: 11, color: '#6B7280' }}>
                Fetch instant live 5-location stock breakdown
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
              color: '#6B7280',
              padding: 4,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Input */}
        <div style={{ padding: '12px 18px', borderBottom: '1px solid #F3F4F6' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#F3F4F6',
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #E5E7EB',
            }}
          >
            <Search size={16} color="#6B7280" />
            <input
              type="text"
              placeholder="Search product by name, SKU, or barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: 13,
                color: '#111827',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', padding: 0 }}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Products List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 12px' }}>
          {loading ? (
            <ShimmerSkeleton rows={5} height={46} gap={6} padding="8px 0" />
          ) : items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', color: '#6B7280', fontSize: 13 }}>
              No products found matching &quot;{searchQuery}&quot;
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {items.map((prod) => {
                const name = prod.variant_name || (prod as any).item_name || `Item #${prod.variant_id}`;
                const sku = prod.sku_code || 'N/A';
                const unit = prod.unit || (prod as any).base_unit || prod.unit_name || 'Units';

                return (
                  <button
                    key={prod.variant_id || prod.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(prod);
                      onClose();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      borderRadius: 8,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1, paddingRight: 10 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {name}
                      </div>
                      <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2, display: 'flex', gap: 8 }}>
                        <span>SKU: {sku}</span>
                        <span>•</span>
                        <span>Unit: {unit}</span>
                      </div>
                    </div>
                    <div
                      style={{
                        padding: '4px 8px',
                        backgroundColor: '#ECFDF5',
                        color: '#008069',
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3,
                        flexShrink: 0,
                      }}
                    >
                      <Check size={12} /> Select
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

