import React from 'react';
import { X, Plus, Minus, ShoppingCart, Check } from 'lucide-react';
import { CachedImage } from '@geeksman/core-ui';
import { VariantModalViewProps } from './CustomerCatalogView.VariantModal.types';

const DEFAULT_PLACEHOLDER = '/assets/pharmaceutical-placeholder-premium.png';

export const VariantModalDesktop: React.FC<VariantModalViewProps> = ({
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
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#f8fafc',
          }}
        >
          <div style={{ minWidth: 0, flex: 1, paddingRight: '12px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#008069', textTransform: 'uppercase' }}>
              {product.category || 'Product Options'}
            </span>
            <h3 style={{ margin: '2px 0 0 0', fontSize: '16px', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {product.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#64748b',
              padding: '6px',
              borderRadius: '50%',
              display: 'flex',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', alignItems: 'center' }}>
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '8px',
                backgroundColor: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                flexShrink: 0,
                border: '1px solid #e2e8f0',
              }}
            >
              <CachedImage
                src={displayImg}
                alt={product.name}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.endsWith(DEFAULT_PLACEHOLDER)) {
                    target.src = DEFAULT_PLACEHOLDER;
                  }
                }}
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
              />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>
                Base SKU: {product.sku || 'N/A'} {product.brand ? `• ${product.brand}` : ''}
              </div>
              <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.4 }}>
                Select required variants, choose quantity, and add directly to your order cart.
              </div>
            </div>
          </div>

          <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
            Available Variants ({variants.length})
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {variants.map((v: any) => {
              const vPrice = Number(v.sale_price || v.price || product.selling_price || 0);
              const vMrp = Number(v.mrp || product.mrp || 0);
              const qty = quantities[String(v.id)] || 1;
              const isAdded = addedMap[String(v.id)];

              return (
                <div
                  key={v.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    backgroundColor: '#ffffff',
                    gap: '12px',
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                      {v.sku_code || v.name || `Variant #${v.id}`}
                    </div>
                    {v.attributes && Array.isArray(v.attributes) && (
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                        {v.attributes.map((a: any) => `${a.attribute_name}: ${a.value}`).join(' • ')}
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '4px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: '#008069' }}>
                        ₹{vPrice.toFixed(2)}
                      </span>
                      {vMrp > vPrice && (
                        <span style={{ fontSize: '11px', color: '#94a3b8', textDecoration: 'line-through' }}>
                          ₹{vMrp.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        backgroundColor: '#f1f5f9',
                        borderRadius: '6px',
                        padding: '2px 4px',
                      }}
                    >
                      <button
                        onClick={() => onQtyChange(v.id, -1)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#475569' }}
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontSize: '12px', fontWeight: 700, padding: '0 6px', minWidth: '18px', textAlign: 'center' }}>
                        {qty}
                      </span>
                      <button
                        onClick={() => onQtyChange(v.id, 1)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#475569' }}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <button
                      onClick={() => onAdd(v)}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '6px',
                        backgroundColor: isAdded ? '#10b981' : '#008069',
                        color: '#ffffff',
                        border: 'none',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'all 0.2s',
                        whiteSpace: 'nowrap',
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

        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: '8px 18px',
              borderRadius: '8px',
              backgroundColor: '#e2e8f0',
              color: '#334155',
              border: 'none',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
