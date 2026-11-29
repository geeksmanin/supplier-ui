import { Button, Product3DIcon, Variant3DIcon } from '@geeksman/core-ui';
import { Product } from './ProductList';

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
      {/* Backdrop overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.5)',
          backdropFilter: 'blur(3px)',
          zIndex: 999,
          animation: 'fadeIn 0.2s ease-out',
        }}
      />

      {/* Bottom Drawer */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          maxHeight: '85vh',
          backgroundColor: '#ffffff',
          borderRadius: '20px 20px 0 0',
          boxShadow: '0 -10px 25px -5px rgba(0, 0, 0, 0.15)',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideUpBottom 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Drag handle */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '0.6rem 0 0.2rem 0' }}>
          <div style={{ width: '40px', height: '4px', backgroundColor: '#cbd5e1', borderRadius: '2px' }} />
        </div>

        {/* Header */}
        <div
          style={{
            padding: '0.75rem 1.25rem',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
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
              <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                {product.productType || 'Product'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Product3DIcon size={32} />
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                {product.name}
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
              {product.brand && (
                <span style={{ fontSize: '0.72rem', backgroundColor: '#f1f5f9', color: '#334155', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>
                  Brand: {product.brand}
                </span>
              )}
              {product.category && (
                <span style={{ fontSize: '0.72rem', backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>
                  Category: {product.category}
                </span>
              )}
              {product.group && (
                <span style={{ fontSize: '0.72rem', backgroundColor: '#f3e8ff', color: '#7e22ce', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>
                  Group: {product.group}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              border: 'none',
              backgroundColor: '#f1f5f9',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#64748b',
              fontSize: '1rem',
              fontWeight: 'bold',
            }}
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Description */}
          {product.description && (
            <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Description</span>
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#334155', lineHeight: 1.4 }}>
                {product.description}
              </p>
            </div>
          )}

          {/* Key Specs Matrix */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div style={{ backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>SKU Code</span>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace', marginTop: '0.15rem' }}>
                {product.skuCode || (product as any).sku || 'N/A'}
              </div>
            </div>

            <div style={{ backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>HSN Code</span>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a', marginTop: '0.15rem' }}>
                {product.variants && product.variants.length > 0 && product.variants[0].hsn ? product.variants[0].hsn : 'N/A'}
              </div>
            </div>

            <div style={{ backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>MRP</span>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', marginTop: '0.15rem' }}>
                ₹{product.mrp ? product.mrp.toLocaleString('en-IN') : '0'}
              </div>
            </div>

            <div style={{ backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>Sale Price</span>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#2563eb', marginTop: '0.15rem' }}>
                ₹{product.salePrice ? product.salePrice.toLocaleString('en-IN') : '0'}
              </div>
            </div>
          </div>

          {/* Configurations & Flags Badges */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {product.isPriceTaxInclusive && (
              <span style={{ fontSize: '0.7rem', backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', padding: '0.2rem 0.5rem', borderRadius: '6px', fontWeight: 600 }}>
                ✓ Tax Inclusive
              </span>
            )}
            {product.isPricelistManaged && (
              <span style={{ fontSize: '0.7rem', backgroundColor: '#f0f9ff', color: '#0369a1', border: '1px solid #bae6fd', padding: '0.2rem 0.5rem', borderRadius: '6px', fontWeight: 600 }}>
                ★ Pricelist Managed
              </span>
            )}
            {product.isBatchTrackingEnabled && (
              <span style={{ fontSize: '0.7rem', backgroundColor: '#fff7ed', color: '#c2410c', border: '1px solid #ffedd5', padding: '0.2rem 0.5rem', borderRadius: '6px', fontWeight: 600 }}>
                ⚙ Batch Tracked
              </span>
            )}
            {product.isSerialTrackingEnabled && (
              <span style={{ fontSize: '0.7rem', backgroundColor: '#faf5ff', color: '#6b21a8', border: '1px solid #f3e8ff', padding: '0.2rem 0.5rem', borderRadius: '6px', fontWeight: 600 }}>
                # Serial Tracked
              </span>
            )}
          </div>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>Tags</span>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                {product.tags.map(t => (
                  <span key={t} style={{ fontSize: '0.72rem', backgroundColor: '#f1f5f9', color: '#475569', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Variants Table / Cards */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Variant3DIcon size={20} /> Product Variants ({product.variants ? product.variants.length : 0})
              </span>
              {onAddVariant && (
                <button
                  onClick={() => {
                    onClose();
                    onAddVariant(product);
                  }}
                  style={{
                    border: 'none',
                    backgroundColor: '#eff6ff',
                    color: '#2563eb',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '0.25rem 0.6rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  + Add Variant
                </button>
              )}
            </div>

            {(!product.variants || product.variants.length === 0) ? (
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', fontStyle: 'italic', padding: '0.5rem 0' }}>
                Standard single item without multi-variant matrix.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {product.variants.map((v, idx) => (
                  <div
                    key={v.sku || idx}
                    style={{
                      backgroundColor: '#f8fafc',
                      borderRadius: '8px',
                      padding: '0.65rem 0.85rem',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace' }}>
                        {v.sku}
                      </span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#2563eb' }}>
                        ₹{v.price || v.salePrice || 0}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: '#64748b' }}>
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

        {/* Sticky Action Footer */}
        <div
          style={{
            padding: '0.75rem 1.25rem 1rem 1.25rem',
            borderTop: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            display: 'flex',
            gap: '0.5rem',
          }}
        >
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
              style={{
                border: '1px solid #fee2e2',
                backgroundColor: '#fef2f2',
                color: '#dc2626',
                borderRadius: '10px',
                padding: '0 1rem',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                height: '42px',
              }}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </>
  );
};
