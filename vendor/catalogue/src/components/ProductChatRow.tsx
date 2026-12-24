import React from 'react';
import { Plus, Minus, ShoppingCart } from 'lucide-react';
import { CatalogueItem } from '../hooks/useCatalogue';
import { resolveProductImageUrl } from './CustomerCatalogView.ProductCard';
import { chatRowStyles } from './ProductChatRow.styles';

const DEFAULT_PLACEHOLDER = '/assets/pharmaceutical-placeholder-premium.png';

export interface ProductChatRowProps {
  product: CatalogueItem;
  quantity?: number;
  onQtyChange?: (delta: number) => void;
  onSetQty?: (qty: number) => void;
  onAddToCart?: (variant?: any) => void;
  onUpdateCartQty?: (qty: number) => void;
  onOpenDetails: () => void;
  inCartQty?: number;
}

export const ProductChatRow: React.FC<ProductChatRowProps> = ({
  product,
  quantity = 1,
  onQtyChange,
  onSetQty,
  onAddToCart,
  onUpdateCartQty,
  onOpenDetails,
  inCartQty = 0,
}) => {
  const variants = product.variants || [];
  const hasVariants = variants.length > 1;
  const firstVariant = variants[0];

  const rawImg =
    firstVariant?.image_url ||
    firstVariant?.image_paths?.[0] ||
    firstVariant?.media_paths?.[0] ||
    product.image_url ||
    (Array.isArray((product as any).image_paths) && (product as any).image_paths[0]) ||
    (Array.isArray((product as any).media_paths) && (product as any).media_paths[0]);

  const displayImg = resolveProductImageUrl(rawImg);

  const activePrice = Number(
    firstVariant?.sale_price ||
    firstVariant?.price ||
    product.selling_price ||
    (product as any).price ||
    0
  );

  const rawStock = firstVariant?.stock_quantity ?? firstVariant?.available_stock ?? (product as any).stock_quantity ?? (product as any).available_stock;
  const inStock = rawStock !== undefined && rawStock !== null
    ? Number(rawStock) > 0
    : (firstVariant?.is_active ?? product.is_active) !== false;


  const subtitle = [
    (product.category || 'Pharmaceutical').toUpperCase(),
    product.uom ? product.uom : null,
    product.brand ? product.brand : (product.sku ? `#${product.sku}` : null),
  ]
    .filter(Boolean)
    .join(' • ');

  return (
    <div
      onClick={onOpenDetails}
      style={chatRowStyles.row}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#f8fafc';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '#ffffff';
      }}
    >
      {/* Left: Product Thumbnail (Click opens bottom sheet) */}
      <div style={chatRowStyles.thumbnailWrapper}>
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
          style={chatRowStyles.thumbnailImg}
        />
        {!inStock && <span style={chatRowStyles.outOfStockBadge}>OUT</span>}
      </div>

      {/* Middle & Main Content: Full-width Title & Below-Title Cart Controls */}
      <div style={chatRowStyles.contentWrapper}>
        {/* Full Width Product Name */}
        <div style={chatRowStyles.titleText} title={product.name}>
          {product.name}
        </div>

        {/* Meta & Price Line */}
        <div style={chatRowStyles.metaLine}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
            <span style={chatRowStyles.subtitleText} title={subtitle}>
              {subtitle}
            </span>
            {hasVariants && (
              <span style={chatRowStyles.variantBadge}>
                {variants.length} opts
              </span>
            )}
          </div>

          <span style={chatRowStyles.priceText}>
            ₹{activePrice.toFixed(2)}
          </span>
        </div>

        {/* Below-Title Cart Actions Line */}
        <div style={chatRowStyles.actionLine}>
          {/* Status / In-Cart Badge */}
          <div>
            {inCartQty > 0 ? (
              <span style={chatRowStyles.cartBadge}>
                ✓ {inCartQty} in cart
              </span>
            ) : (
              <span style={{ fontSize: '11px', color: inStock ? '#059669' : '#ef4444', fontWeight: 600 }}>
                {inStock ? '● In Stock' : '● Out of Stock'}
              </span>
            )}
          </div>

          {/* Stepper + Add Button OR Live Cart Stepper */}
          {inCartQty > 0 ? (
            <div
              style={chatRowStyles.liveStepper}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateCartQty?.(inCartQty - 1);
                }}
                style={chatRowStyles.liveStepperBtn}
                title="Decrease cart quantity"
              >
                <Minus size={13} />
              </button>
              <span style={chatRowStyles.liveStepperQty}>{inCartQty}</span>
              <button
                type="button"
                disabled={!inStock}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateCartQty?.(inCartQty + 1);
                }}
                style={chatRowStyles.liveStepperBtn}
                title="Increase cart quantity"
              >
                <Plus size={13} />
              </button>
            </div>
          ) : (
            onAddToCart && (
              <div
                style={chatRowStyles.actionsWrapper}
                onClick={(e) => e.stopPropagation()}
              >
                {onQtyChange && onSetQty && (
                  <div style={chatRowStyles.stepper}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQtyChange(-1);
                      }}
                      style={chatRowStyles.stepperBtn}
                      title="Decrease"
                    >
                      <Minus size={11} />
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(e) => {
                        e.stopPropagation();
                        onSetQty(Math.max(1, parseInt(e.target.value) || 1));
                      }}
                      style={chatRowStyles.stepperInput}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQtyChange(1);
                      }}
                      style={chatRowStyles.stepperBtn}
                      title="Increase"
                    >
                      <Plus size={11} />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  disabled={!inStock}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToCart(firstVariant);
                  }}
                  style={chatRowStyles.addBtn(inStock)}
                  title="Add to Cart"
                >
                  <ShoppingCart size={13} />
                  <span>Add</span>
                </button>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
