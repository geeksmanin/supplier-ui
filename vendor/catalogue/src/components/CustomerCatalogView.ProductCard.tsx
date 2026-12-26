import React, { useState, useEffect } from 'react';
import { Plus, Minus, ShoppingCart, Layers } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { CatalogueItem } from '../hooks/useCatalogue';
import { styles } from './CustomerCatalogView.styles';

const DEFAULT_PLACEHOLDER = '/assets/pharmaceutical-placeholder-premium.png';

export const resolveProductImageUrl = (url?: string): string => {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return DEFAULT_PLACEHOLDER;
  }
  const clean = url.trim();
  if (clean.startsWith('data:') || clean.startsWith('blob:')) {
    return clean;
  }
  return resolveMediaUrl(clean) || DEFAULT_PLACEHOLDER;
};

export interface ProductCardProps {
  product: CatalogueItem;
  quantity: number;
  onQtyChange: (delta: number) => void;
  onSetQty: (qty: number) => void;
  onAddToCart: (variant?: any) => void;
  onOpenDetails: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  quantity,
  onQtyChange,
  onSetQty,
  onAddToCart,
  onOpenDetails,
}) => {
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const variants = product.variants || [];
  const hasVariants = variants.length > 1;
  const [selectedVariantId, setSelectedVariantId] = useState<string>(() => {
    return variants[0]?.id ? String(variants[0].id) : '';
  });

  const selectedVariant = variants.find((v: any) => String(v.id) === selectedVariantId) || variants[0];

  const rawImg =
    selectedVariant?.image_url ||
    selectedVariant?.image_paths?.[0] ||
    selectedVariant?.media_paths?.[0] ||
    product.image_url ||
    (Array.isArray((product as any).image_paths) && (product as any).image_paths[0]) ||
    (Array.isArray((product as any).media_paths) && (product as any).media_paths[0]);

  const displayImg = resolveProductImageUrl(rawImg);

  const activePrice = Number(
    selectedVariant?.sale_price ||
    selectedVariant?.price ||
    product.selling_price ||
    (product as any).price ||
    0
  );

  const activeMrp = Number(
    selectedVariant?.mrp ||
    product.mrp ||
    0
  );

  const rawStock = selectedVariant?.stock_quantity ?? selectedVariant?.available_stock ?? (product as any).stock_quantity ?? (product as any).available_stock;
  const inStock = rawStock !== undefined && rawStock !== null
    ? Number(rawStock) > 0
    : (selectedVariant?.is_active ?? product.is_active) !== false;


  // ─── Mobile Horizontal Layout (Image Left, Details Right) ─────────────
  if (isMobile) {
    return (
      <div style={styles.mobileCard}>
        {/* Left: Product Image */}
        <div style={styles.mobileImageWrapper} onClick={onOpenDetails}>
          <img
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

        {/* Right: Details & Add to Cart */}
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

          {/* Stepper + Add Button Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#f1f5f9',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                padding: '2px 4px',
                height: '30px',
                boxSizing: 'border-box',
              }}
            >
              <button
                onClick={() => onQtyChange(-1)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#475569' }}
              >
                <Minus size={12} />
              </button>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => onSetQty(Math.max(1, parseInt(e.target.value) || 1))}
                style={{
                  width: '28px',
                  textAlign: 'center',
                  border: 'none',
                  background: 'none',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#0f172a',
                  outline: 'none',
                  padding: 0,
                }}
              />
              <button
                onClick={() => onQtyChange(1)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#475569' }}
              >
                <Plus size={12} />
              </button>
            </div>

            <button
              onClick={() => onAddToCart(selectedVariant)}
              style={{
                flex: 1,
                height: '30px',
                padding: '0 10px',
                borderRadius: '6px',
                backgroundColor: '#008069',
                color: '#ffffff',
                border: 'none',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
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
          </div>
        </div>
      </div>
    );
  }

  // ─── Desktop Vertical Card Layout ────────────────────────────────────
  return (
    <div style={styles.card}>
      <div>
        <div style={styles.imageWrapper} onClick={onOpenDetails}>
          <img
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
            <select
              value={selectedVariantId}
              onChange={(e) => setSelectedVariantId(e.target.value)}
              style={{
                width: '100%',
                padding: '4px 8px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                fontSize: '12px',
                backgroundColor: '#ffffff',
                color: '#334155',
                outline: 'none',
              }}
            >
              {variants.map((v: any) => (
                <option key={v.id} value={String(v.id)}>
                  {v.sku_code || v.name || `Option ${v.id}`}
                  {v.sale_price ? ` - ₹${Number(v.sale_price).toFixed(2)}` : ''}
                </option>
              ))}
            </select>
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
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '3px 6px',
            marginBottom: '8px',
          }}
        >
          <button
            onClick={() => onQtyChange(-1)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              color: '#475569',
            }}
          >
            <Minus size={13} />
          </button>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => onSetQty(Math.max(1, parseInt(e.target.value) || 1))}
            style={{
              width: '36px',
              textAlign: 'center',
              border: 'none',
              background: 'none',
              fontSize: '13px',
              fontWeight: 700,
              color: '#0f172a',
              outline: 'none',
            }}
          />
          <button
            onClick={() => onQtyChange(1)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              color: '#475569',
            }}
          >
            <Plus size={13} />
          </button>
        </div>

        <button
          onClick={() => onAddToCart(selectedVariant)}
          style={{
            width: '100%',
            padding: '9px',
            borderRadius: '8px',
            backgroundColor: '#008069',
            color: '#ffffff',
            border: 'none',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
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
      </div>
    </div>
  );
};
