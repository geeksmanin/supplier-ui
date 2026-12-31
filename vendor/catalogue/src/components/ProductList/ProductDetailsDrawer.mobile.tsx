import { Button, Product3DIcon, Variant3DIcon } from '@geeksman/core-ui';
import { Product } from './ProductList';
import { drawerStyles } from './ProductDetailsDrawer.styles';

interface ProductDetailsDrawerMobileProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (product: Product) => void;
  onAddVariant?: (product: Product) => void;
  onDelete?: (id: string) => void;
}

export const ProductDetailsDrawerMobile: React.FC<ProductDetailsDrawerMobileProps> = ({
  product,
  isOpen,
  onClose,
  onEdit,
  onAddVariant,
  onDelete,
}) => {
  if (!isOpen || !product) return null;

  return (
    <>
      <div onClick={onClose} style={drawerStyles.backdrop} />

      <div style={drawerStyles.drawer}>
        <div style={drawerStyles.dragHandleWrap}>
          <div style={drawerStyles.dragHandle} />
        </div>

        <div style={drawerStyles.header}>
          <div>
            <div style={drawerStyles.statusRow}>
              <span
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  padding: '0.15rem 0.45rem',
                  borderRadius: '4px',
                  backgroundColor: product.isActive !== false ? '#dcfce7' : '#fee2e2',
                  color: product.isActive !== false ? '#15803d' : '#b91c1c',
                }}
              >
                {product.isActive !== false ? 'Active' : 'Inactive'}
              </span>
              <span style={drawerStyles.productType}>
                {product.productType || 'Product'}
              </span>
            </div>
            <div style={drawerStyles.titleRow}>
              <Product3DIcon size={32} />
              <h2 style={drawerStyles.title}>{product.name}</h2>
            </div>
            <div style={drawerStyles.badgesRow}>
              {product.brand && <span style={drawerStyles.brandBadge}>Brand: {product.brand}</span>}
              {product.category && <span style={drawerStyles.categoryBadge}>Category: {product.category}</span>}
              {product.group && <span style={drawerStyles.groupBadge}>Group: {product.group}</span>}
            </div>
          </div>

          <button onClick={onClose} style={drawerStyles.closeBtn}>✕</button>
        </div>

        <div style={drawerStyles.scrollBody}>
          {product.description && (
            <div style={drawerStyles.descCard}>
              <span style={drawerStyles.descLabel}>Description</span>
              <p style={drawerStyles.descText}>{product.description}</p>
            </div>
          )}

          <div style={drawerStyles.specsGrid}>
            <div style={drawerStyles.specCard}>
              <span style={drawerStyles.specLabel}>SKU Code</span>
              <div style={drawerStyles.skuValue}>{product.skuCode || (product as any).sku || 'N/A'}</div>
            </div>

            <div style={drawerStyles.specCard}>
              <span style={drawerStyles.specLabel}>HSN Code</span>
              <div style={drawerStyles.hsnValue}>
                {product.variants && product.variants.length > 0 && product.variants[0].hsn ? product.variants[0].hsn : 'N/A'}
              </div>
            </div>

            <div style={drawerStyles.specCard}>
              <span style={drawerStyles.specLabel}>MRP</span>
              <div style={drawerStyles.mrpValue}>₹{product.mrp ? product.mrp.toLocaleString('en-IN') : '0'}</div>
            </div>

            <div style={drawerStyles.specCard}>
              <span style={drawerStyles.specLabel}>Sale Price</span>
              <div style={drawerStyles.saleValue}>₹{product.salePrice ? product.salePrice.toLocaleString('en-IN') : '0'}</div>
            </div>
          </div>

          <div style={drawerStyles.flagsRow}>
            {product.isPriceTaxInclusive && <span style={drawerStyles.flagTax}>✓ Tax Inclusive</span>}
            {product.isPricelistManaged && <span style={drawerStyles.flagPricelist}>★ Pricelist Managed</span>}
            {product.isBatchTrackingEnabled && <span style={drawerStyles.flagBatch}>⚙ Batch Tracked</span>}
            {product.isSerialTrackingEnabled && <span style={drawerStyles.flagSerial}># Serial Tracked</span>}
          </div>

          {product.tags && product.tags.length > 0 && (
            <div>
              <span style={drawerStyles.tagsLabel}>Tags</span>
              <div style={drawerStyles.tagsRow}>
                {product.tags.map(t => (
                  <span key={t} style={drawerStyles.tagPill}>#{t}</span>
                ))}
              </div>
            </div>
          )}

          <div>
            <div style={drawerStyles.variantsHeader}>
              <span style={drawerStyles.variantsTitle}>
                <Variant3DIcon size={20} /> Product Variants ({product.variants ? product.variants.length : 0})
              </span>
              {onAddVariant && (
                <button
                  onClick={() => {
                    onClose();
                    onAddVariant(product);
                  }}
                  style={drawerStyles.addVariantBtn}
                >
                  + Add Variant
                </button>
              )}
            </div>

            {(!product.variants || product.variants.length === 0) ? (
              <div style={drawerStyles.noVariants}>
                Standard single item without multi-variant matrix.
              </div>
            ) : (
              <div style={drawerStyles.variantsList}>
                {product.variants.map((v, idx) => (
                  <div key={v.sku || idx} style={drawerStyles.variantCard}>
                    <div style={drawerStyles.variantTopRow}>
                      <span style={drawerStyles.variantSku}>{v.sku}</span>
                      <span style={drawerStyles.variantPrice}>₹{v.price || v.salePrice || 0}</span>
                    </div>

                    <div style={drawerStyles.variantBottomRow}>
                      <span>
                        {v.rawAttributes && v.rawAttributes.length > 0
                          ? v.rawAttributes.map(ra => `${ra.attributeName}: ${ra.value}`).join(' • ')
                          : (Object.entries(v.attributes || {}).map(([k, val]) => `${k}: ${val}`).join(' • ') || 'Default Variant')}
                      </span>
                      <span style={{ fontWeight: 700, color: (v.stock || 0) < 10 ? '#d97706' : '#16a34a' }}>
                        Stock: {v.stock ?? 0}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={drawerStyles.footer}>
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              onEdit(product);
            }}
            style={{ flex: 1, height: '42px', borderRadius: '10px' }}
          >
            Edit Product
          </Button>

          {onDelete && (
            <button
              onClick={() => {
                onClose();
                onDelete(product.id);
              }}
              style={drawerStyles.deleteBtn}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </>
  );
};
