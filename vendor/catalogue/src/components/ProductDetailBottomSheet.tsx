import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, ShoppingCart, Check, Layers, ShieldCheck } from 'lucide-react';
import { CachedImage } from '@geeksman/core-ui';
import { CatalogueItem } from '../hooks/useCatalogue';
import { resolveProductImageUrl } from './CustomerCatalogView.ProductCard';
import { sheetStyles } from './ProductDetailBottomSheet.styles';

const DEFAULT_PLACEHOLDER = '/assets/pharmaceutical-placeholder-premium.png';

export interface ProductDetailBottomSheetProps {
  product: CatalogueItem | null;
  onClose: () => void;
  onAddToCart: (product: CatalogueItem, quantity: number, variant?: any) => void;
}

export const ProductDetailBottomSheet: React.FC<ProductDetailBottomSheetProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  if (!product) return null;

  const variants = product.variants && product.variants.length > 0
    ? product.variants
    : [
        {
          id: product.id,
          sku_code: product.sku || 'Standard',
          sale_price: product.selling_price || (product as any).price || 0,
          mrp: product.mrp || 0,
          stock_quantity: (product as any).stock_quantity ?? (product as any).available_stock,
          is_active: product.is_active !== false,
        },
      ];


  const [selectedVariantId, setSelectedVariantId] = useState<string>(() => {
    return variants[0]?.id ? String(variants[0].id) : '';
  });

  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    if (variants[0]?.id) {
      setSelectedVariantId(String(variants[0].id));
    }
    setQuantity(1);
    setIsAdded(false);
  }, [product?.id]);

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


  const handleQtyDelta = (delta: number) => {
    setQuantity((prev) => Math.max(1, prev + delta));
  };

  const handleAddClick = () => {
    onAddToCart(product, quantity, selectedVariant);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 900);
  };

  const totalPrice = activePrice * quantity;

  return (
    <div style={sheetStyles.backdrop} onClick={onClose}>
      <div style={sheetStyles.sheetContainer} onClick={(e) => e.stopPropagation()}>
        {/* Drag Handle */}
        <div style={sheetStyles.dragHandle} />

        {/* Header */}
        <div style={sheetStyles.header}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={sheetStyles.categoryBadge}>
              {product.category || 'Pharmaceutical'}
            </div>
            <h3 style={sheetStyles.productTitle} title={product.name}>
              {product.name}
            </h3>
          </div>
          <button onClick={onClose} style={sheetStyles.closeBtn} title="Close">
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Details Body */}
        <div style={sheetStyles.scrollBody}>
          {/* Main Product Image Banner */}
          <div style={sheetStyles.imageSection}>
            <CachedImage
              src={displayImg}
              alt={product.name}
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.src.endsWith(DEFAULT_PLACEHOLDER)) {
                  target.src = DEFAULT_PLACEHOLDER;
                }
              }}
              style={sheetStyles.mainImg}
            />
          </div>

          {/* Pricing & Units */}
          <div>
            <div style={sheetStyles.priceRow}>
              <span style={sheetStyles.sellingPrice}>
                ₹{activePrice.toFixed(2)}
              </span>
              {activeMrp > activePrice && (
                <span style={sheetStyles.mrpPrice}>
                  MRP ₹{activeMrp.toFixed(2)}
                </span>
              )}
              {product.uom && (
                <span style={sheetStyles.uomText}>/ {product.uom}</span>
              )}
            </div>

            {/* Meta Tags / SKU / Brand */}
            <div style={sheetStyles.metaTagsRow}>
              {product.sku && (
                <span style={sheetStyles.tagPill}>SKU: {product.sku}</span>
              )}
              {product.brand && (
                <span style={sheetStyles.tagPill}>Brand: {product.brand}</span>
              )}
              {product.hsn_code && (
                <span style={sheetStyles.tagPill}>HSN: {product.hsn_code}</span>
              )}
              <span style={{ ...sheetStyles.tagPill, color: inStock ? '#059669' : '#ef4444', fontWeight: 600 }}>
                {inStock ? '● In Stock' : '● Out of Stock'}
              </span>
            </div>
          </div>

          {/* Variants Selection (if multiple) */}
          {variants.length > 1 && (
            <div>
              <div style={sheetStyles.sectionHeading}>
                Select Variant / Packaging ({variants.length})
              </div>
              <div style={sheetStyles.variantList}>
                {variants.map((v: any) => {
                  const isSelected = String(v.id) === selectedVariantId;
                  const vPrice = Number(v.sale_price || v.price || product.selling_price || 0);

                  return (
                    <div
                      key={v.id}
                      onClick={() => setSelectedVariantId(String(v.id))}
                      style={sheetStyles.variantCard(isSelected)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                        <div
                          style={{
                            width: '16px',
                            height: '16px',
                            borderRadius: '50%',
                            border: isSelected ? '5px solid #008069' : '2px solid #cbd5e1',
                            backgroundColor: '#ffffff',
                            flexShrink: 0,
                            boxSizing: 'border-box',
                          }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: isSelected ? 700 : 600, color: '#0f172a' }}>
                            {v.sku_code || v.name || `Variant #${v.id}`}
                          </div>
                          {v.attributes && Array.isArray(v.attributes) && (
                            <div style={{ fontSize: '11px', color: '#64748b' }}>
                              {v.attributes.map((a: any) => `${a.attribute_name}: ${a.value}`).join(' • ')}
                            </div>
                          )}
                        </div>
                      </div>

                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#008069', flexShrink: 0 }}>
                        ₹{vPrice.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Trust / Quality Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
            <ShieldCheck size={18} color="#008069" />
            <span style={{ fontSize: '12px', color: '#475569' }}>
              Verified pharmaceutical supply • Direct dispatch & invoice
            </span>
          </div>
        </div>

        {/* Action Footer: Stepper + Add to Cart */}
        <div style={sheetStyles.actionFooter}>
          {/* Stepper */}
          <div style={sheetStyles.stepper}>
            <button
              onClick={() => handleQtyDelta(-1)}
              style={sheetStyles.stepperBtn}
              title="Decrease"
            >
              <Minus size={14} />
            </button>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              style={sheetStyles.stepperInput}
            />
            <button
              onClick={() => handleQtyDelta(1)}
              style={sheetStyles.stepperBtn}
              title="Increase"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddClick}
            disabled={!inStock}
            style={sheetStyles.addCartBtn(isAdded)}
          >
            {isAdded ? (
              <>
                <Check size={18} />
                Added to Cart!
              </>
            ) : (
              <>
                <ShoppingCart size={17} />
                Add to Cart • ₹{totalPrice.toFixed(2)}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
