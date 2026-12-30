import React from 'react';
import { Plus, Minus, ShoppingCart, Layers } from 'lucide-react';
import { CachedImage } from '@geeksman/core-ui';
import { styles } from './CustomerCatalogView.styles';
import { DEFAULT_PLACEHOLDER, ProductCardViewProps } from './CustomerCatalogView.ProductCard.types';

export const ProductCardMobile: React.FC<ProductCardViewProps> = ({
  product,
  onAddToCart,
  onUpdateCartQty,
  inCartQty = 0,
  onOpenDetails,
  variants,
  hasVariants,
  selectedVariant,
  displayImg,
  activePrice,
  activeMrp,
  inStock,
}) => {
  return (
    <div style={styles.mobileCard}>
      <div style={styles.mobileImageWrapper} onClick={onOpenDetails}>
        <CachedImage
          src={displayImg}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.src.endsWith(DEFAULT_PLACEHOLDER)) {
              target.src = DEFAULT_PLACEHOLDER;
            }
          }}
          style={styles.productImg}
        />
        <span style={styles.stockBadge(inStock)}>
          {inStock ? 'In Stock' : 'Out'}
        </span>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '10px', fontWeight: 700, color: '#008069', textTransform: 'uppercase' }}>
            {product.category || 'Pharmaceutical'}
          </span>
          {hasVariants && (
            <span
              onClick={onOpenDetails}
              style={{
                fontSize: '10px',
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
                gap: '2px',
                cursor: 'pointer',
              }}
            >
              <Layers size={11} /> {variants.length} opts
            </span>
          )}
        </div>

        <div
          onClick={onOpenDetails}
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: '#0f172a',
            lineHeight: 1.25,
            cursor: 'pointer',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.name}
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '2px 0' }}>
          <span style={{ fontSize: '15px', fontWeight: 700, color: '#008069' }}>
            ₹{activePrice.toFixed(2)}
          </span>
          {activeMrp > activePrice && (
            <span style={{ fontSize: '11px', color: '#94a3b8', textDecoration: 'line-through' }}>
              ₹{activeMrp.toFixed(2)}
            </span>
          )}
          {product.uom && (
            <span style={{ fontSize: '10px', color: '#64748b' }}>/ {product.uom}</span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
          {inCartQty > 0 ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '6px',
                padding: '2px 8px',
                height: '30px',
                boxSizing: 'border-box',
              }}
            >
              <button
                type="button"
                onClick={() => onUpdateCartQty?.(inCartQty - 1)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#008069', display: 'flex' }}
                aria-label="Decrease cart quantity"
              >
                <Minus size={13} />
              </button>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#008069' }}>
                {inCartQty} in cart
              </span>
              <button
                type="button"
                disabled={!inStock}
                onClick={() => onUpdateCartQty?.(inCartQty + 1)}
                style={{ background: 'none', border: 'none', cursor: inStock ? 'pointer' : 'not-allowed', padding: '2px', color: '#008069', display: 'flex' }}
                aria-label="Increase cart quantity"
              >
                <Plus size={13} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!inStock}
              onClick={() => onAddToCart(selectedVariant)}
              style={{
                flex: 1,
                height: '30px',
                padding: '0 10px',
                borderRadius: '6px',
                backgroundColor: inStock ? '#008069' : '#94a3b8',
                color: '#ffffff',
                border: 'none',
                fontSize: '12px',
                fontWeight: 600,
                cursor: inStock ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                whiteSpace: 'nowrap',
              }}
            >
              <ShoppingCart size={13} />
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
