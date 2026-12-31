import React from 'react';
import { X, Plus, Minus, ShoppingCart, Check } from 'lucide-react';
import { CachedImage } from '@geeksman/core-ui';
import { VariantModalViewProps } from './CustomerCatalogView.VariantModal.types';

const DEFAULT_PLACEHOLDER = '/assets/pharmaceutical-placeholder-premium.png';

export const VariantModalMobile: React.FC<VariantModalViewProps> = ({
  product,
  variants,
  displayImg,
  quantities,
  addedMap,
  onQtyChange,
  onAdd,
  onClose,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '18px',
          borderTopRightRadius: '18px',
          width: '100%',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 -10px 25px rgba(0, 0, 0, 0.15)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ width: '36px', height: '4px', borderRadius: '2px', backgroundColor: '#cbd5e1', margin: '10px auto 4px' }} />

        <div
          style={{
            padding: '10px 16px 12px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ minWidth: 0, flex: 1, paddingRight: '10px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#008069', textTransform: 'uppercase' }}>
              {product.category || 'Product Options'}
            </span>
            <h3 style={{ margin: '2px 0 0 0', fontSize: '15px', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {product.name}
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '6px' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '4px' }}>
            <CachedImage
              src={displayImg}
              alt={product.name}
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.src.endsWith(DEFAULT_PLACEHOLDER)) {
                  target.src = DEFAULT_PLACEHOLDER;
                }
              }}
              style={{ width: '56px', height: '56px', borderRadius: '8px', objectFit: 'contain', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0' }}
            />
            <div style={{ fontSize: '12px', color: '#64748b' }}>
              Base SKU: {product.sku || 'N/A'} {product.brand ? `• ${product.brand}` : ''}
            </div>
          </div>

          {variants.map((v: any) => {
            const vPrice = Number(v.sale_price || v.price || product.selling_price || 0);
            const qty = quantities[String(v.id)] || 1;
            const isAdded = addedMap[String(v.id)];

            return (
              <div
                key={v.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  gap: '10px',
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                    {v.sku_code || v.name || `Variant #${v.id}`}
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#008069', marginTop: '2px' }}>
                    ₹{vPrice.toFixed(2)}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: '6px', padding: '2px' }}>
                    <button onClick={() => onQtyChange(v.id, -1)} style={{ background: 'none', border: 'none', padding: '4px', color: '#475569' }}>
                      <Minus size={12} />
                    </button>
                    <span style={{ fontSize: '12px', fontWeight: 700, padding: '0 6px' }}>{qty}</span>
                    <button onClick={() => onQtyChange(v.id, 1)} style={{ background: 'none', border: 'none', padding: '4px', color: '#475569' }}>
                      <Plus size={12} />
                    </button>
                  </div>
                  <button
                    onClick={() => onAdd(v)}
                    style={{
                      padding: '7px 10px',
                      borderRadius: '6px',
                      backgroundColor: isAdded ? '#10b981' : '#008069',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '12px',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {isAdded ? <Check size={14} /> : <ShoppingCart size={14} />}
                    {isAdded ? 'Added' : 'Add'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
