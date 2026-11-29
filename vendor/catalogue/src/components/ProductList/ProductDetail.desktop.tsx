import React, { useState, useEffect } from 'react';
import { Button, ConfirmModal, ImageLightboxModal } from '@geeksman/core-ui';
import { Plus, X, Search, Trash2, ZoomIn } from 'lucide-react';
import {
  Product,
  Variant,
  Packing,
  ResourceRuleConfig,
  SubscriptionRuleConfig,
  ProductDetailDesktopProps,
  ProductDetailProps
} from './ProductDetail.types';

export * from './ProductDetail.types';

/* ─── CSS keyframes and utility classes for Desktop ──────────────────────── */
const DESKTOP_STYLES = `
@keyframes pd-desk-fade-up {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pd-desk-shimmer {
  0%   { background-position: -600px 0; }
  100% { background-position:  600px 0; }
}
@keyframes pd-desk-tab-in {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pd-desk-img-fade {
  from { opacity: 0; transform: scale(0.98); }
  to   { opacity: 1; transform: scale(1); }
}
.pd-desk-fade-up { animation: pd-desk-fade-up 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-desk-tab-in  { animation: pd-desk-tab-in  0.22s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-desk-img-fade { animation: pd-desk-img-fade 0.25s cubic-bezier(0.25, 0.1, 0.25, 1) both; }
.pd-desk-shimmer {
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 600px 100%;
  animation: pd-desk-shimmer 1.4s infinite cubic-bezier(0.25, 0.1, 0.25, 1);
  border-radius: 6px;
}

/* Layout */
.pd-desk-root { height: 100vh; display: flex; flex-direction: column; font-family: Inter, system-ui, sans-serif; background-color: #f8fafc; overflow: hidden; }
.pd-desk-header { background-color: #ffffff; z-index: 50; padding: 0.75rem 1.5rem; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.01); flex-shrink: 0; }
.pd-desk-breadcrumb { font-size: 0.75rem; color: #6b7280; display: flex; gap: 0.3rem; align-items: center; }
.pd-desk-breadcrumb-link { cursor: pointer; }
.pd-desk-breadcrumb-cur { font-weight: 600; color: #111827; }
.pd-desk-title-h2 { font-size: 1.25rem; font-weight: 800; margin: 0.15rem 0 0 0; color: #0f172a; }
.pd-desk-header-actions { display: flex; gap: 0.5rem; flex-shrink: 0; align-items: center; }
.pd-desk-btn-back { padding: 0.4rem 1rem; font-size: 0.8rem; white-space: nowrap; }
.pd-desk-btn-edit { padding: 0.4rem 1.25rem; font-size: 0.8rem; white-space: nowrap; background-color: #6366f1; border-color: #6366f1; }

/* Tabs */
.pd-desk-tabs { display: flex; gap: 1.5rem; border-bottom: 1px solid #e2e8f0; padding: 0 1.5rem; background-color: #ffffff; overflow-x: auto; flex-shrink: 0; }
.pd-desk-tab-btn { padding: 0.75rem 0.25rem; border: none; background: none; border-bottom: 2px solid transparent; color: #64748b; font-weight: 600; font-size: 0.85rem; cursor: pointer; white-space: nowrap; transition: color 0.18s cubic-bezier(0.25, 0.1, 0.25, 1), border-color 0.18s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-desk-tab-btn-active { border-bottom: 2px solid #6366f1; color: #6366f1; }

/* Body Content */
.pd-desk-content { flex: 1; overflow-y: auto; padding: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem; }
.pd-desk-grid-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; }
.pd-desk-col { display: flex; flex-direction: column; gap: 1.5rem; }

/* Card & Elements */
.pd-desk-card { background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 1.5rem; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); display: flex; flex-direction: column; gap: 1rem; text-align: left; }
.pd-desk-title { font-size: 0.9rem; font-weight: 700; color: #0f172a; margin: 0; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.5rem; }
.pd-desk-label { font-size: 0.78rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.025em; }
.pd-desk-val { font-size: 0.9rem; font-weight: 500; color: #1e293b; margin-top: 0.2rem; }
.pd-desk-val-name { font-size: 1.05rem; font-weight: 700; color: #0f172a; }
.pd-desk-val-mrp { font-size: 1.1rem; font-weight: 700; color: #0f172a; }
.pd-desk-val-sale { font-size: 1.1rem; font-weight: 700; color: #16a34a; }
.pd-desk-desc { border-top: 1px solid #f1f5f9; padding-top: 0.75rem; margin-top: 0.25rem; }
.pd-desk-desc-content { line-height: 1.6; color: #475569; }
.pd-desk-tags-wrap { display: flex; gap: 0.35rem; flex-wrap: wrap; margin-top: 0.5rem; }
.pd-desk-tag { display: inline-flex; align-items: center; padding: 0.25rem 0.6rem; border-radius: 6px; font-size: 0.75rem; font-weight: 600; background-color: #f1f5f9; color: #475569; }
.pd-desk-badge-blue { display: inline-flex; align-items: center; padding: 0.25rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; background-color: #e0f2fe; color: #0369a1; }
.pd-desk-badge-active { display: inline-flex; align-items: center; padding: 0.25rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; background-color: #ecfdf5; color: #047857; }
.pd-desk-badge-inactive { display: inline-flex; align-items: center; padding: 0.25rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; background-color: #fef2f2; color: #b91c1c; }

/* Grids */
.pd-desk-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem 1rem; }
.pd-desk-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.25rem; }
.pd-desk-tracking-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; border-top: 1px solid #f1f5f9; padding-top: 1rem; margin-top: 0.25rem; }
.pd-desk-tracking-item { display: flex; align-items: center; gap: 0.4rem; }
.pd-desk-tracking-dot-on { color: #16a34a; }
.pd-desk-tracking-dot-off { color: #94a3b8; }
.pd-desk-tracking-text { font-size: 0.85rem; font-weight: 600; color: #334155; }

/* Image Gallery */
.pd-desk-img-wrap { display: flex; flex-direction: column; gap: 1rem; align-items: center; }
.pd-desk-img-box { width: 100%; height: 240px; background-color: #f8fafc; border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 1px solid #e2e8f0; cursor: zoom-in; position: relative; }
.pd-desk-img-main { max-width: 100%; max-height: 100%; object-fit: contain; }
.pd-desk-zoom-badge { position: absolute; bottom: 8px; right: 8px; background-color: rgba(15, 23, 42, 0.75); color: #ffffff; padding: 4px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 4px; backdrop-filter: blur(4px); pointer-events: none; }
.pd-desk-thumbs-row { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; }
.pd-desk-thumb { width: 48px; height: 48px; border-radius: 6px; overflow: hidden; border: 1px solid #cbd5e1; cursor: pointer; display: flex; align-items: center; justify-content: center; background-color: #ffffff; transition: transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1), border-color 0.15s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-desk-thumb-active { border: 2px solid #6366f1; transform: scale(1.08); }
.pd-desk-thumb-img { max-width: 100%; max-height: 100%; object-fit: cover; }
.pd-desk-no-media { padding: 2rem; background-color: #f8fafc; border-radius: 8px; border: 1px dashed #cbd5e1; text-align: center; color: #64748b; font-size: 0.8rem; }

/* Tables */
.pd-desk-table-wrap { overflow-x: auto; }
.pd-desk-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
.pd-desk-th { padding: 0.75rem 0.5rem; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600; text-align: left; }
.pd-desk-th-right { padding: 0.75rem 0.5rem; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600; text-align: right; }
.pd-desk-tr { border-bottom: 1px solid #f1f5f9; color: #334155; }
.pd-desk-td { padding: 0.75rem 0.5rem; }
.pd-desk-td-bold { padding: 0.75rem 0.5rem; font-weight: 600; }
.pd-desk-td-green { padding: 0.75rem 0.5rem; color: #16a34a; font-weight: 600; }
.pd-desk-td-muted { padding: 0.75rem 0.5rem; color: #64748b; }
.pd-desk-td-right { padding: 0.75rem 0.5rem; text-align: right; }
.pd-desk-btn-trash { background: none; border: none; color: #ef4444; cursor: pointer; padding: 0.2rem; transition: opacity 0.15s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-desk-not-found { font-size: 1.15rem; color: #ef4444; font-weight: 700; }
.pd-desk-attr-tag { font-size: 0.75rem; color: #4f46e5; font-weight: 500; }
.pd-desk-sub-heading { font-weight: 700; color: #4f46e5; }
.pd-desk-resource-chip { display: inline-flex; align-items: center; padding: 0.15rem 0.45rem; border-radius: 6px; background-color: #e0e7ff; color: #3730a3; font-size: 0.72rem; font-weight: 600; }
.pd-desk-btn-associate { display: flex; align-items: center; gap: 0.25rem; padding: 0.35rem 0.75rem; font-size: 0.8rem; background-color: #6366f1; border-color: #6366f1; }
.pd-desk-addon-name { font-size: 0.85rem; font-weight: 600; color: #1e293b; }

/* Addon Drawer */
.pd-desk-drawer { position: fixed; top: 0; right: 0; width: 450px; height: 100vh; background-color: #ffffff; box-shadow: -4px 0 24px rgba(0,0,0,0.12); z-index: 999; display: flex; flex-direction: column; font-family: Inter, system-ui, sans-serif; border-left: 1px solid #cbd5e1; animation: pd-desk-fade-up 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-desk-drawer-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; border-bottom: 1px solid #e2e8f0; }
.pd-desk-drawer-title { margin: 0; font-size: 1.1rem; font-weight: 800; color: #0f172a; }
.pd-desk-drawer-close { background: none; border: none; cursor: pointer; color: #64748b; }
.pd-desk-drawer-body { padding: 1rem 1.5rem; flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 1rem; }
.pd-desk-search-box { display: flex; gap: 0.5rem; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0.4rem 0.75rem; align-items: center; }
.pd-desk-search-input { border: none; outline: none; width: 100%; font-size: 0.85rem; }
.pd-desk-drawer-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 0.5rem; }
.pd-desk-addon-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border: 1px solid #cbd5e1; border-radius: 8px; cursor: pointer; transition: background-color 0.15s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-desk-drawer-footer { display: flex; gap: 0.75rem; padding: 1rem 1.5rem; border-top: 1px solid #e2e8f0; background-color: #f8fafc; }
`;

function injectDesktopStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('product-detail-desk-styles')) return;
  const el = document.createElement('style');
  el.id = 'product-detail-desk-styles';
  el.textContent = DESKTOP_STYLES;
  document.head.appendChild(el);
}

const Sk: React.FC<{ w?: string; h?: string; className?: string }> = ({ w = '100%', h = '1rem', className = '' }) => (
  <div className={`pd-desk-shimmer ${className}`} style={{ width: w, height: h }} />
);

export const ProductDetailDesktopSkeleton: React.FC = () => (
  <div className="pd-desk-root">
    <div className="pd-desk-header">
      <div className="pd-desk-col" style={{ gap: '0.4rem' }}>
        <Sk w="160px" h="0.75rem" />
        <Sk w="220px" h="1.4rem" />
      </div>
      <div className="pd-desk-header-actions">
        <Sk w="70px" h="2rem" />
        <Sk w="100px" h="2rem" />
      </div>
    </div>
    <div className="pd-desk-tabs" style={{ paddingTop: '0.75rem' }}>
      {[120, 90, 80, 110].map((w, i) => (
        <Sk key={i} w={`${w}px`} h="0.85rem" className="pd-desk-tab-btn" />
      ))}
    </div>
    <div className="pd-desk-content pd-desk-grid-layout">
      <div className="pd-desk-col">
        <div className="pd-desk-card">
          <Sk w="40%" h="1rem" />
          <div className="pd-desk-grid-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="pd-desk-col" style={{ gap: '0.35rem' }}>
                <Sk w="55%" h="0.7rem" />
                <Sk w="80%" h="1rem" />
              </div>
            ))}
          </div>
        </div>
        <div className="pd-desk-card">
          <Sk w="30%" h="1rem" />
          <div className="pd-desk-grid-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="pd-desk-col" style={{ gap: '0.35rem' }}>
                <Sk w="60%" h="0.7rem" />
                <Sk w="70%" h="1.2rem" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="pd-desk-card">
        <Sk w="40%" h="1rem" />
        <Sk w="100%" h="240px" />
      </div>
    </div>
  </div>
);

export const ProductDetailDesktop: React.FC<ProductDetailDesktopProps> = ({
  product,
  loading,
  activeImage,
  setActiveImage,
  activeTab,
  setActiveTab,
  addons,
  addonsLoading,
  showAddonDrawer,
  setShowAddonDrawer,
  addonSearchQuery,
  setAddonSearchQuery,
  addonSearchResults,
  selectedAddonIDs,
  setSelectedAddonIDs,
  searchingAddons,
  confirmUnlinkID,
  setConfirmUnlinkID,
  handleBack,
  handleEdit,
  handleLinkAddons,
  handleUnlinkAddon,
  resolveMediaUrl
}) => {
  const [imageKey, setImageKey] = useState(0);
  const [tabKey, setTabKey] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    injectDesktopStyles();
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setTabKey((prev) => prev + 1);
  };

  const handleImageChange = (img: string) => {
    setActiveImage(img);
    setImageKey((prev) => prev + 1);
  };

  if (loading) return <ProductDetailDesktopSkeleton />;

  if (!product) {
    return (
      <div className="pd-desk-root" style={{ justifyContent: 'center', alignItems: 'center', gap: '1rem' }}>
        <div className="pd-desk-not-found">Product not found</div>
        <Button onClick={handleBack}>Back to Catalogue</Button>
      </div>
    );
  }

  return (
    <div className="pd-desk-fade-up pd-desk-root">
      {/* Header bar */}
      <div className="pd-desk-header">
        <div>
          <div className="pd-desk-breadcrumb">
            <span className="pd-desk-breadcrumb-link" onClick={handleBack}>Catalogue</span>
            <span>/</span>
            <span className="pd-desk-breadcrumb-link" onClick={handleBack}>Products</span>
            <span>/</span>
            <span className="pd-desk-breadcrumb-cur">{product.name}</span>
          </div>
          <h2 className="pd-desk-title-h2">Product Summary</h2>
        </div>
        <div className="pd-desk-header-actions">
          <Button variant="secondary" onClick={handleBack} className="pd-desk-btn-back">Back</Button>
          <Button variant="primary" onClick={handleEdit} className="pd-desk-btn-edit">Edit Product</Button>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="pd-desk-tabs">
        {[
          { id: 'details', label: 'General Details' },
          { id: 'packings', label: 'Packaging' },
          { id: 'variants', label: 'Variants' },
          { id: 'addons', label: 'Linked Addons' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`pd-desk-tab-btn ${activeTab === tab.id ? 'pd-desk-tab-btn-active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="pd-desk-content">
        {activeTab === 'details' && (
          <div key={tabKey} className="pd-desk-tab-in pd-desk-grid-layout">
            <div className="pd-desk-col">
              {/* General Information Card */}
              <div className="pd-desk-card">
                <h3 className="pd-desk-title">General Information</h3>
                <div className="pd-desk-grid-2">
                  <div>
                    <div className="pd-desk-label">Product Name</div>
                    <div className="pd-desk-val pd-desk-val-name">{product.name}</div>
                  </div>
                  <div>
                    <div className="pd-desk-label">Product Type</div>
                    <div style={{ marginTop: '0.2rem' }}>
                      <span className="pd-desk-badge-blue">{product.product_type}</span>
                    </div>
                  </div>
                  {product.brand_name && (
                    <div><div className="pd-desk-label">Brand</div><div className="pd-desk-val">{product.brand_name}</div></div>
                  )}
                  {product.category_name && (
                    <div><div className="pd-desk-label">Category</div><div className="pd-desk-val">{product.category_name}</div></div>
                  )}
                  {product.group_name && (
                    <div><div className="pd-desk-label">Group</div><div className="pd-desk-val">{product.group_name}</div></div>
                  )}
                  {product.hsn_code && (
                    <div><div className="pd-desk-label">HSN Code</div><div className="pd-desk-val">{product.hsn_code}</div></div>
                  )}
                  {product.sku_code && !product.variants?.length && (
                    <div><div className="pd-desk-label">SKU Code</div><div className="pd-desk-val">{product.sku_code}</div></div>
                  )}
                  {product.unit && (
                    <div><div className="pd-desk-label">Base Unit</div><div className="pd-desk-val">{product.unit}</div></div>
                  )}
                </div>
                {product.description && (
                  <div className="pd-desk-desc">
                    <div className="pd-desk-label">Description</div>
                    <div
                      dangerouslySetInnerHTML={{ __html: product.description }}
                      className="pd-desk-val pd-desk-desc-content"
                    />
                  </div>
                )}
                {product.tags && product.tags.length > 0 && (
                  <div className="pd-desk-tags-wrap">
                    {product.tags.map((t, i) => (
                      <span key={i} className="pd-desk-tag">#{t}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* Pricing & Tracking Card */}
              <div className="pd-desk-card">
                <h3 className="pd-desk-title">Pricing & Tracking</h3>
                <div className="pd-desk-grid-3">
                  {!product.variants?.length && (
                    <>
                      <div>
                        <div className="pd-desk-label">MRP</div>
                        <div className="pd-desk-val pd-desk-val-mrp">
                          ₹{product.mrp?.toFixed(2) || '0.00'}
                        </div>
                      </div>
                      <div>
                        <div className="pd-desk-label">Sale Price</div>
                        <div className="pd-desk-val pd-desk-val-sale">
                          ₹{product.sale_price?.toFixed(2) || '0.00'}
                        </div>
                      </div>
                    </>
                  )}
                  {product.min_order_quantity !== undefined && (
                    <div><div className="pd-desk-label">Min Order Qty</div><div className="pd-desk-val">{product.min_order_quantity}</div></div>
                  )}
                  {product.order_multiple !== undefined && (
                    <div><div className="pd-desk-label">Order Multiple</div><div className="pd-desk-val">{product.order_multiple}</div></div>
                  )}
                </div>
                <div className="pd-desk-tracking-grid">
                  {[
                    { label: 'Pricelist Managed', val: product.is_pricelist_managed },
                    { label: 'Batch Tracking', val: product.is_batch_tracking_enabled },
                    ...(product.is_batch_tracking_enabled ? [{ label: 'Expiry Tracking', val: product.is_expiry_enabled }] : []),
                    { label: 'Serial Tracking', val: product.is_serial_tracking_enabled }
                  ].map(({ label, val }) => (
                    <div key={label} className="pd-desk-tracking-item">
                      <div className={val ? 'pd-desk-tracking-dot-on' : 'pd-desk-tracking-dot-off'}>●</div>
                      <div className="pd-desk-tracking-text">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Media Gallery */}
            <div className="pd-desk-col">
              <div className="pd-desk-card" style={{ flex: 1 }}>
                <h3 className="pd-desk-title">Product Images</h3>
                {product.image_paths && product.image_paths.length > 0 ? (
                  <div className="pd-desk-img-wrap">
                    <div
                      onClick={() => setLightboxOpen(true)}
                      title="Click to zoom image"
                      className="pd-desk-img-box"
                    >
                      <img
                        key={imageKey}
                        className="pd-desk-img-fade pd-desk-img-main"
                        src={resolveMediaUrl(activeImage)}
                        alt={product.name}
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      <div className="pd-desk-zoom-badge">
                        <ZoomIn size={14} /> Zoom
                      </div>
                    </div>
                    <ImageLightboxModal
                      isOpen={lightboxOpen}
                      src={resolveMediaUrl(activeImage)}
                      alt={product.name}
                      onClose={() => setLightboxOpen(false)}
                    />
                    {product.image_paths.length > 1 && (
                      <div className="pd-desk-thumbs-row">
                        {product.image_paths.map((img, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleImageChange(img)}
                            className={`pd-desk-thumb ${activeImage === img ? 'pd-desk-thumb-active' : ''}`}
                          >
                            <img src={resolveMediaUrl(img)} alt="" className="pd-desk-thumb-img" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="pd-desk-no-media">
                    No media uploaded for this product.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'packings' && (
          <div key={tabKey} className="pd-desk-tab-in pd-desk-card">
            <h3 className="pd-desk-title">Packaging Configurations</h3>
            {product.packings && product.packings.length > 0 ? (
              <div className="pd-desk-table-wrap">
                <table className="pd-desk-table">
                  <thead>
                    <tr>
                      <th className="pd-desk-th">Package Name</th>
                      <th className="pd-desk-th">Multiplier</th>
                      <th className="pd-desk-th">Default</th>
                      <th className="pd-desk-th">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.packings.map((p, i) => (
                      <tr key={i} className="pd-desk-tr">
                        <td className="pd-desk-td-bold">{p.name}</td>
                        <td className="pd-desk-td">{p.size}x</td>
                        <td className="pd-desk-td">{p.is_default ? <span className="pd-desk-badge-active">Default</span> : '-'}</td>
                        <td className="pd-desk-td-muted">{p.remarks || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="pd-desk-td-muted">No packaging packages configured.</div>
            )}
          </div>
        )}

        {activeTab === 'variants' && product.variants && product.variants.length > 0 && (
          <div key={tabKey} className="pd-desk-tab-in pd-desk-card">
            <h3 className="pd-desk-title">Product Variants</h3>
            <div className="pd-desk-table-wrap">
              <table className="pd-desk-table">
                <thead>
                  <tr>
                    <th className="pd-desk-th">Variant</th>
                    <th className="pd-desk-th">SKU</th>
                    <th className="pd-desk-th">MRP</th>
                    <th className="pd-desk-th">Sale Price</th>
                    <th className="pd-desk-th">Subscription & Resource Rules</th>
                    <th className="pd-desk-th">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {product.variants.map((v, idx) => {
                    const rulesList = v.subscription_rule?.resource_rules || v.subscription_rule?.resourceRules || [];
                    const varDisplayName = v.name || product.name;
                    return (
                      <tr key={v.id || idx} id={v.id ? `row-${v.id}` : undefined} className="pd-desk-tr">
                        <td className="pd-desk-td-bold">
                          <div className="pd-desk-col" style={{ gap: '0.2rem' }}>
                            <span>{varDisplayName}</span>
                            {v.attributes && v.attributes.length > 0 && (
                              <span className="pd-desk-attr-tag">
                                {v.attributes.map((a) => `${a.attribute_name}: ${a.value}`).join(' / ')}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="pd-desk-td">{v.sku_code || '-'}</td>
                        <td className="pd-desk-td">₹{v.mrp?.toFixed(2) || '0.00'}</td>
                        <td className="pd-desk-td-green">₹{v.sale_price?.toFixed(2) || '0.00'}</td>
                        <td className="pd-desk-td">
                          {v.subscription_rule ? (
                            <div className="pd-desk-col" style={{ gap: '0.25rem', fontSize: '0.78rem' }}>
                              <div className="pd-desk-sub-heading">
                                ⚙ {v.subscription_rule.billing_interval || 'ANNUAL'} • Renewal: ₹{(Number(v.subscription_rule.base_renewal_price) || 0).toFixed(2)}
                              </div>
                              {rulesList.length > 0 ? (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.15rem' }}>
                                  {rulesList.map((rr, rIdx) => (
                                    <span key={rIdx} className="pd-desk-resource-chip">
                                      {rr.display_name || rr.resource_type}: {rr.included_quantity} inc. (Max {rr.max_allowed})
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="pd-desk-td-muted" style={{ fontSize: '0.75rem' }}>No resource limits</span>
                              )}
                            </div>
                          ) : (
                            <span className="pd-desk-td-muted" style={{ fontSize: '0.75rem' }}>-</span>
                          )}
                        </td>
                        <td className="pd-desk-td">
                          {v.is_active !== false ? <span className="pd-desk-badge-active">Active</span> : <span className="pd-desk-badge-inactive">Inactive</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'addons' && (
          <div key={tabKey} className="pd-desk-tab-in pd-desk-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
              <h3 className="pd-desk-title" style={{ borderBottom: 'none', paddingBottom: 0 }}>Associated Addon Products</h3>
              <Button
                variant="primary"
                onClick={() => setShowAddonDrawer(true)}
                className="pd-desk-btn-associate"
              >
                <Plus size={14} /> Associate Addon Product
              </Button>
            </div>
            {addonsLoading ? (
              <div className="pd-desk-col" style={{ gap: '0.75rem', padding: '0.5rem 0' }}>
                {[...Array(3)].map((_, i) => <Sk key={i} w="100%" h="2.5rem" />)}
              </div>
            ) : addons.length > 0 ? (
              <div className="pd-desk-table-wrap">
                <table className="pd-desk-table">
                  <thead>
                    <tr>
                      <th className="pd-desk-th">Addon Product</th>
                      <th className="pd-desk-th">SKU</th>
                      <th className="pd-desk-th">Display Order</th>
                      <th className="pd-desk-th-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {addons.map((item) => (
                      <tr key={item.id} id={`row-${item.id}`} className="pd-desk-tr">
                        <td className="pd-desk-td-bold">{item.addon_product?.name || 'Unnamed Addon'}</td>
                        <td className="pd-desk-td">{item.addon_product?.sku_code || '-'}</td>
                        <td className="pd-desk-td">{item.display_order}</td>
                        <td className="pd-desk-td-right">
                          <button
                            onClick={() => setConfirmUnlinkID(item.addon_product_id)}
                            className="pd-desk-btn-trash"
                            title="Disassociate addon"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="pd-desk-no-media">No addon products linked to this product.</div>
            )}
          </div>
        )}
      </div>

      {/* Addon Drawer */}
      {showAddonDrawer && (
        <div className="pd-desk-drawer">
          <div className="pd-desk-drawer-header">
            <h3 className="pd-desk-drawer-title">Link Addon Products</h3>
            <button onClick={() => setShowAddonDrawer(false)} className="pd-desk-drawer-close">
              <X size={20} />
            </button>
          </div>
          <div className="pd-desk-drawer-body">
            <div className="pd-desk-search-box">
              <Search size={16} color="#64748b" />
              <input
                type="text"
                placeholder="Search addon products..."
                value={addonSearchQuery}
                onChange={(e) => setAddonSearchQuery(e.target.value)}
                className="pd-desk-search-input"
              />
            </div>
            <div className="pd-desk-drawer-list">
              {searchingAddons ? (
                <div className="pd-desk-col" style={{ gap: '0.5rem' }}>
                  {[...Array(4)].map((_, i) => <Sk key={i} w="100%" h="3rem" />)}
                </div>
              ) : addonSearchResults.length > 0 ? (
                addonSearchResults.map((addon) => (
                  <label key={addon.id} className="pd-desk-addon-row">
                    <input
                      type="checkbox"
                      checked={selectedAddonIDs.includes(addon.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedAddonIDs((prev) => [...prev, addon.id]);
                        } else {
                          setSelectedAddonIDs((prev) => prev.filter((x) => x !== addon.id));
                        }
                      }}
                    />
                    <div className="pd-desk-col" style={{ textAlign: 'left', gap: '0.1rem' }}>
                      <span className="pd-desk-addon-name">{addon.name}</span>
                      <span className="pd-desk-td-muted" style={{ fontSize: '0.75rem' }}>{addon.sku_code || 'No SKU'}</span>
                    </div>
                  </label>
                ))
              ) : (
                <div className="pd-desk-no-media">No unlinked addons found.</div>
              )}
            </div>
          </div>
          <div className="pd-desk-drawer-footer">
            <Button variant="secondary" onClick={() => setShowAddonDrawer(false)} style={{ flex: 1 }}>Cancel</Button>
            <Button variant="primary" onClick={handleLinkAddons} disabled={selectedAddonIDs.length === 0} style={{ flex: 1 }}>
              Link Selected ({selectedAddonIDs.length})
            </Button>
          </div>
        </div>
      )}

      {/* Confirm Unlink Modal */}
      <ConfirmModal
        isOpen={Boolean(confirmUnlinkID)}
        title="Disassociate Addon"
        message="Are you sure you want to disassociate this addon product?"
        confirmText="Disassociate"
        cancelText="Cancel"
        variant="danger"
        onConfirm={() => confirmUnlinkID && handleUnlinkAddon(confirmUnlinkID)}
        onCancel={() => setConfirmUnlinkID(null)}
      />
    </div>
  );
};
