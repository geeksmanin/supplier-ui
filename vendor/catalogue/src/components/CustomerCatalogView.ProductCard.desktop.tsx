import React from 'react';
import { Plus, Minus, ShoppingCart, Layers } from 'lucide-react';
import { Select, CachedImage } from '@geeksman/core-ui';
import { styles } from './CustomerCatalogView.styles';
import { DEFAULT_PLACEHOLDER, ProductCardViewProps } from './CustomerCatalogView.ProductCard.types';

export const ProductCardDesktop: React.FC<ProductCardViewProps> = ({
  product,
  onAddToCart,
  onUpdateCartQty,
  inCartQty = 0,
  onOpenDetails,
  variants,
  hasVariants,
  selectedVariantId,
  onSelectVariantId,
  selectedVariant,
  displayImg,
  activePrice,
  activeMrp,
  inStock,
}) => {
  return (
    <div style={styles.card}>
      <div>
        <div style={styles.imageWrapper} onClick={onOpenDetails}>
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
            {inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#008069', textTransform: 'uppercase' }}>
            {product.category || 'Pharmaceutical'}
          </span>
          {hasVariants && (
            <span
              onClick={onOpenDetails}
              style={{
                fontSize: '11px',
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
                gap: '3px',
                cursor: 'pointer',
              }}
            >
              <Layers size={12} /> {variants.length} options
            </span>
          )}
        </div>

        <div
          onClick={onOpenDetails}
          style={{
            fontSize: '14px',
            fontWeight: 600,
            color: '#0f172a',
            marginBottom: '6px',
            lineHeight: 1.3,
            cursor: 'pointer',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: '36px',
          }}
        >
          {product.name}
        </div>

        {hasVariants && (
          <div style={{ marginBottom: '8px' }}>
            <Select
              value={selectedVariantId}
              onChange={(val) => onSelectVariantId(String(val || ''))}
              options={variants.map((v: any) => ({
                value: String(v.id),
                label: `${v.sku_code || v.name || `Option ${v.id}`}${v.sale_price ? ` - ₹${Number(v.sale_price).toFixed(2)}` : ''}`,
              }))}
            />
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '10px' }}>
          <span style={{ fontSize: '17px', fontWeight: 700, color: '#008069' }}>
            ₹{activePrice.toFixed(2)}
          </span>
          {activeMrp > activePrice && (
            <span style={{ fontSize: '12px', color: '#94a3b8', textDecoration: 'line-through' }}>
              ₹{activeMrp.toFixed(2)}
            </span>
          )}
          {product.uom && (
            <span style={{ fontSize: '11px', color: '#64748b' }}>/ {product.uom}</span>
          )}
        </div>
      </div>

      <div>
        {inCartQty > 0 ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#ecfdf5',
              border: '1px solid #a7f3d0',
              borderRadius: '8px',
              padding: '5px 10px',
            }}
          >
            <button
              type="button"
              onClick={() => onUpdateCartQty?.(inCartQty - 1)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '28px',
                height: '28px',
                color: '#008069',
              }}
              aria-label="Decrease cart quantity"
            >
              <Minus size={14} />
            </button>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#008069' }}>
              {inCartQty} in cart
            </span>
            <button
              type="button"
              disabled={!inStock}
              onClick={() => onUpdateCartQty?.(inCartQty + 1)}
              style={{
                background: 'none',
                border: 'none',
                cursor: inStock ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '28px',
                height: '28px',
                color: '#008069',
              }}
              aria-label="Increase cart quantity"
            >
              <Plus size={14} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!inStock}
            onClick={() => onAddToCart(selectedVariant)}
            style={{
              width: '100%',
              padding: '9px',
              borderRadius: '8px',
              backgroundColor: inStock ? '#008069' : '#94a3b8',
              color: '#ffffff',
              border: 'none',
              fontSize: '13px',
              fontWeight: 600,
              cursor: inStock ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'background-color 0.2s',
            }}
          >
            <ShoppingCart size={15} />
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
};
