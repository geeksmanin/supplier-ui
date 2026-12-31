import React from 'react';
import { X, Plus, Minus, ShoppingCart, Check, ShieldCheck } from 'lucide-react';
import { CachedImage } from '@geeksman/core-ui';
import { ProductDetailBottomSheetViewProps } from './ProductDetailBottomSheet.types';
import { sheetStyles } from './ProductDetailBottomSheet.styles';

const DEFAULT_PLACEHOLDER = '/assets/pharmaceutical-placeholder-premium.png';

export const ProductDetailBottomSheetDesktop: React.FC<ProductDetailBottomSheetViewProps> = ({
  product,
  variants,
  selectedVariantId,
  onSelectVariant,
  displayImg,
  activePrice,
  activeMrp,
  inStock,
  quantity,
  onSetQuantity,
  onQtyDelta,
  isAdded,
  totalPrice,
  onAddClick,
  onClose,
}) => {
  return (
    <div
      style={{
        ...sheetStyles.backdrop,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={sheetStyles.header}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={sheetStyles.categoryBadge}>{product.category || 'Pharmaceutical'}</div>
            <h3 style={sheetStyles.productTitle} title={product.name}>
              {product.name}
            </h3>
          </div>
          <button onClick={onClose} style={sheetStyles.closeBtn} title="Close">
            <X size={20} />
          </button>
        </div>

        <div style={sheetStyles.scrollBody}>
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

          <div>
            <div style={sheetStyles.priceRow}>
              <span style={sheetStyles.sellingPrice}>₹{activePrice.toFixed(2)}</span>
              {activeMrp > activePrice && (
                <span style={sheetStyles.mrpPrice}>MRP ₹{activeMrp.toFixed(2)}</span>
              )}
              {product.uom && <span style={sheetStyles.uomText}>/ {product.uom}</span>}
            </div>

            <div style={sheetStyles.metaTagsRow}>
              {product.sku && <span style={sheetStyles.tagPill}>SKU: {product.sku}</span>}
              {product.brand && <span style={sheetStyles.tagPill}>Brand: {product.brand}</span>}
              {product.hsn_code && <span style={sheetStyles.tagPill}>HSN: {product.hsn_code}</span>}
              <span style={{ ...sheetStyles.tagPill, color: inStock ? '#059669' : '#ef4444', fontWeight: 600 }}>
                {inStock ? '● In Stock' : '● Out of Stock'}
              </span>
            </div>
          </div>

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
                      onClick={() => onSelectVariant(String(v.id))}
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

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
            <ShieldCheck size={18} color="#008069" />
            <span style={{ fontSize: '12px', color: '#475569' }}>
              Verified pharmaceutical supply • Direct dispatch & invoice
            </span>
          </div>
        </div>

        <div style={sheetStyles.actionFooter}>
          <div style={sheetStyles.stepper}>
            <button onClick={() => onQtyDelta(-1)} style={sheetStyles.stepperBtn} title="Decrease">
              <Minus size={14} />
            </button>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => onSetQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              style={sheetStyles.stepperInput}
            />
            <button onClick={() => onQtyDelta(1)} style={sheetStyles.stepperBtn} title="Increase">
              <Plus size={14} />
            </button>
          </div>

          <button onClick={onAddClick} disabled={!inStock} style={sheetStyles.addCartBtn(isAdded)}>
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
