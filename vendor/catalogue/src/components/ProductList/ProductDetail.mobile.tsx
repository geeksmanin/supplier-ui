import React, { useState, useEffect } from 'react';
import { Button, ConfirmModal, ImageLightboxModal } from '@geeksman/core-ui';
import { ArrowLeft, Edit3, Plus, X, Search, Trash2, CheckCircle2, XCircle, ZoomIn } from 'lucide-react';
import { ProductDetailProps } from './ProductDetail.types';

export * from './ProductDetail.types';

/* ─── CSS keyframes and utility classes for Mobile ────────────────────────── */
const MOBILE_STYLES = `
@keyframes pd-mob-fade-up {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pd-mob-shimmer {
  0%   { background-position: -400px 0; }
  100% { background-position:  400px 0; }
}
@keyframes pd-mob-tab-in {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pd-mob-img-fade {
  from { opacity: 0; transform: scale(0.97); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes pd-mob-sheet-up {
  from { transform: translateY(100%); }
  to   { transform: translateY(0); }
}
.pd-mob-fade-up  { animation: pd-mob-fade-up 0.28s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-mob-tab-in   { animation: pd-mob-tab-in  0.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-mob-img-fade { animation: pd-mob-img-fade 0.22s cubic-bezier(0.25, 0.1, 0.25, 1) both; }
.pd-mob-sheet-up { animation: pd-mob-sheet-up 0.26s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-mob-shimmer {
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 400px 100%;
  animation: pd-mob-shimmer 1.4s infinite cubic-bezier(0.25, 0.1, 0.25, 1);
  border-radius: 6px;
}

/* Layout */
.pd-mob-root { height: 100vh; display: flex; flex-direction: column; font-family: Inter, system-ui, sans-serif; background-color: #f8fafc; overflow: hidden; }
.pd-mob-header { background-color: #ffffff; z-index: 50; padding: 0.65rem 1rem; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; }
.pd-mob-header-left { display: flex; align-items: center; gap: 0.6rem; min-width: 0; }
.pd-mob-btn-back { background: none; border: none; padding: 0.25rem; color: #475569; display: flex; align-items: center; cursor: pointer; }
.pd-mob-header-title { font-size: 1.05rem; font-weight: 800; margin: 0; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pd-mob-header-sub { font-size: 0.72rem; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pd-mob-btn-edit { padding: 0.35rem 0.85rem; font-size: 0.78rem; display: flex; align-items: center; gap: 0.3rem; background-color: #6366f1; border-color: #6366f1; }

/* Tabs */
.pd-mob-tabs { display: flex; gap: 1rem; border-bottom: 1px solid #e2e8f0; padding: 0 1rem; background-color: #ffffff; overflow-x: auto; flex-shrink: 0; -webkit-overflow-scrolling: touch; }
.pd-mob-tab-btn { padding: 0.65rem 0.2rem; border: none; background: none; border-bottom: 2px solid transparent; color: #64748b; font-weight: 600; font-size: 0.82rem; cursor: pointer; white-space: nowrap; transition: color 0.15s cubic-bezier(0.25, 0.1, 0.25, 1), border-color 0.15s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-mob-tab-btn-active { border-bottom: 2px solid #6366f1; color: #6366f1; }

/* Content Area */
.pd-mob-content { flex: 1; overflow-y: auto; padding: 1rem; padding-bottom: 5rem; display: flex; flex-direction: column; gap: 1rem; -webkit-overflow-scrolling: touch; }
.pd-mob-col { display: flex; flex-direction: column; gap: 1rem; }

/* Card & Typography */
.pd-mob-card { background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 1.25rem; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); display: flex; flex-direction: column; gap: 0.85rem; text-align: left; }
.pd-mob-title { font-size: 0.9rem; font-weight: 700; color: #0f172a; margin: 0; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.4rem; }
.pd-mob-label { font-size: 0.72rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.025em; }
.pd-mob-val { font-size: 0.88rem; font-weight: 500; color: #1e293b; margin-top: 0.15rem; }
.pd-mob-val-name { font-size: 0.98rem; font-weight: 700; color: #0f172a; }
.pd-mob-val-mrp { font-size: 1rem; font-weight: 700; color: #0f172a; }
.pd-mob-val-sale { font-size: 1rem; font-weight: 700; color: #16a34a; }
.pd-mob-desc { border-top: 1px solid #f1f5f9; padding-top: 0.6rem; margin-top: 0.2rem; }
.pd-mob-desc-content { line-height: 1.5; color: #475569; font-size: 0.84rem; }
.pd-mob-tags-wrap { display: flex; gap: 0.3rem; flex-wrap: wrap; margin-top: 0.3rem; }
.pd-mob-tag { display: inline-flex; align-items: center; padding: 0.2rem 0.5rem; border-radius: 6px; font-size: 0.72rem; font-weight: 600; background-color: #f1f5f9; color: #475569; }
.pd-mob-badge-blue { display: inline-flex; align-items: center; padding: 0.2rem 0.5rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 600; background-color: #e0f2fe; color: #0369a1; }
.pd-mob-badge-active { display: inline-flex; align-items: center; padding: 0.2rem 0.5rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 600; background-color: #ecfdf5; color: #047857; }
.pd-mob-badge-inactive { display: inline-flex; align-items: center; padding: 0.2rem 0.5rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 600; background-color: #fef2f2; color: #b91c1c; }

/* Grid */
.pd-mob-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
.pd-mob-grid-span-2 { grid-column: span 2; }
.pd-mob-tracking-list { display: flex; flex-direction: column; gap: 0.5rem; border-top: 1px solid #f1f5f9; padding-top: 0.75rem; margin-top: 0.2rem; }
.pd-mob-tracking-row { display: flex; align-items: center; justify-content: space-between; }
.pd-mob-tracking-label { font-size: 0.82rem; color: #475569; }
.pd-mob-tracking-on { color: #16a34a; display: flex; align-items: center; gap: 0.2rem; font-size: 0.75rem; font-weight: 600; }
.pd-mob-tracking-off { color: #94a3b8; display: flex; align-items: center; gap: 0.2rem; font-size: 0.75rem; }

/* Image Gallery */
.pd-mob-img-wrap { display: flex; flex-direction: column; gap: 0.75rem; align-items: center; }
.pd-mob-img-box { width: 100%; height: 200px; background-color: #f8fafc; border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 1px solid #e2e8f0; cursor: zoom-in; position: relative; }
.pd-mob-img-main { max-width: 100%; max-height: 100%; object-fit: contain; }
.pd-mob-zoom-badge { position: absolute; bottom: 8px; right: 8px; background-color: rgba(15, 23, 42, 0.75); color: #ffffff; padding: 4px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 4px; backdrop-filter: blur(4px); pointer-events: none; }
.pd-mob-thumbs-row { display: flex; gap: 0.5rem; overflow-x: auto; width: 100%; padding: 0.2rem 0; justify-content: center; }
.pd-mob-thumb { width: 44px; height: 44px; border-radius: 6px; overflow: hidden; border: 1px solid #cbd5e1; cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background-color: #ffffff; transition: transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1); }
.pd-mob-thumb-active { border: 2px solid #6366f1; transform: scale(1.05); }
.pd-mob-thumb-img { max-width: 100%; max-height: 100%; object-fit: cover; }
.pd-mob-no-media { padding: 1.5rem; background-color: #f8fafc; border-radius: 8px; border: 1px dashed #cbd5e1; text-align: center; color: #64748b; font-size: 0.78rem; }

/* List Items (Packaging, Variants, Addons) */
.pd-mob-list-item { padding: 0.75rem; background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
.pd-mob-var-card { padding: 0.85rem; background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 0.4rem; }
.pd-mob-var-sub-box { margin-top: 0.3rem; padding: 0.5rem; background-color: #eef2ff; border-radius: 6px; display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.78rem; }
.pd-mob-var-sub-title { font-weight: 700; color: #4f46e5; }
.pd-mob-resource-chip { display: inline-flex; padding: 0.15rem 0.4rem; border-radius: 4px; background-color: #e0e7ff; color: #3730a3; font-size: 0.7rem; font-weight: 600; }
.pd-mob-not-found { font-size: 1.1rem; color: #ef4444; font-weight: 700; }
.pd-mob-btn-trash { background: none; border: none; color: #ef4444; cursor: pointer; padding: 0.3rem; }
.pd-mob-btn-link { padding: 0.3rem 0.6rem; font-size: 0.75rem; display: flex; align-items: center; gap: 0.2rem; background-color: #6366f1; border-color: #6366f1; }
.pd-mob-attr-text { font-size: 0.75rem; color: #4f46e5; font-weight: 500; }
.pd-mob-item-title { font-weight: 600; font-size: 0.88rem; color: #1e293b; }
.pd-mob-var-title { font-weight: 600; font-size: 0.88rem; color: #0f172a; }
.pd-mob-sale-text { font-weight: 700; color: #16a34a; }
.pd-mob-addon-title { font-weight: 600; font-size: 0.86rem; color: #1e293b; }
.pd-mob-addon-name { font-size: 0.85rem; font-weight: 600; color: #1e293b; }

/* Sticky Bottom Bar */
.pd-mob-bottom-bar { position: fixed; bottom: 0; left: 0; right: 0; background-color: #ffffff; border-top: 1px solid #e2e8f0; padding: 0.75rem 1rem; display: flex; gap: 0.75rem; z-index: 40; box-shadow: 0 -4px 6px -1px rgba(0,0,0,0.03); }
.pd-mob-bottom-btn { flex: 1; font-size: 0.85rem; padding: 0.5rem 0; }
.pd-mob-bottom-btn-primary { flex: 1; font-size: 0.85rem; padding: 0.5rem 0; background-color: #6366f1; border-color: #6366f1; }

/* Bottom Sheet Drawer */
.pd-mob-sheet { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background-color: #ffffff; z-index: 100; display: flex; flex-direction: column; font-family: Inter, system-ui, sans-serif; animation: pd-mob-sheet-up 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pd-mob-sheet-header { display: flex; justify-content: space-between; align-items: center; padding: 0.85rem 1rem; border-bottom: 1px solid #e2e8f0; }
.pd-mob-sheet-title { margin: 0; font-size: 1rem; font-weight: 800; color: #0f172a; }
.pd-mob-sheet-close { background: none; border: none; cursor: pointer; color: #64748b; padding: 0.2rem; }
.pd-mob-sheet-body { padding: 0.85rem 1rem; flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 0.75rem; }
.pd-mob-sheet-search { display: flex; gap: 0.5rem; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0.4rem 0.65rem; align-items: center; }
.pd-mob-sheet-search-input { border: none; outline: none; width: 100%; font-size: 0.85rem; }
.pd-mob-sheet-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 0.5rem; }
.pd-mob-sheet-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.65rem; border: 1px solid #cbd5e1; border-radius: 8px; cursor: pointer; }
.pd-mob-sheet-footer { display: flex; gap: 0.75rem; padding: 0.85rem 1rem; border-top: 1px solid #e2e8f0; background-color: #f8fafc; }
`;

function injectMobileStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('product-detail-mob-styles')) return;
  const el = document.createElement('style');
  el.id = 'product-detail-mob-styles';
  el.textContent = MOBILE_STYLES;
  document.head.appendChild(el);
}

const Sk: React.FC<{ w?: string; h?: string; className?: string }> = ({ w = '100%', h = '1rem', className = '' }) => (
  <div className={`pd-mob-shimmer ${className}`} style={{ width: w, height: h }} />
);

export const ProductDetailMobileSkeleton: React.FC = () => (
  <div className="pd-mob-root">
    {/* Header skeleton */}
    <div className="pd-mob-header">
      <div className="pd-mob-header-left">
        <Sk w="28px" h="28px" />
        <Sk w="140px" h="1.2rem" />
      </div>
      <Sk w="65px" h="1.8rem" />
    </div>
    {/* Tabs skeleton */}
    <div className="pd-mob-tabs" style={{ paddingTop: '0.6rem' }}>
      {[90, 80, 75, 95].map((w, i) => <Sk key={i} w={`${w}px`} h="0.8rem" className="pd-mob-tab-btn" />)}
    </div>
    {/* Content skeleton */}
    <div className="pd-mob-content">
      <Sk w="100%" h="180px" />
      <div className="pd-mob-card">
        <Sk w="50%" h="1rem" />
        <div className="pd-mob-col" style={{ gap: '0.75rem' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="pd-mob-tracking-row">
              <Sk w="35%" h="0.75rem" />
              <Sk w="45%" h="0.85rem" />
            </div>
          ))}
        </div>
      </div>
      <div className="pd-mob-card">
        <Sk w="40%" h="1rem" />
        <div className="pd-mob-grid-2">
          <Sk w="100%" h="2.5rem" />
          <Sk w="100%" h="2.5rem" />
        </div>
      </div>
    </div>
  </div>
);

export const ProductDetailMobile: React.FC<ProductDetailProps> = ({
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
    injectMobileStyles();
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setTabKey((prev) => prev + 1);
  };

  const handleImageChange = (img: string) => {
    setActiveImage(img);
    setImageKey((prev) => prev + 1);
  };

  if (loading) return <ProductDetailMobileSkeleton />;

  if (!product) {
    return (
      <div className="pd-mob-root" style={{ justifyContent: 'center', alignItems: 'center', padding: '1.5rem', gap: '1rem' }}>
        <div className="pd-mob-not-found">Product not found</div>
        <Button onClick={handleBack} style={{ width: '100%' }}>Back to Catalogue</Button>
      </div>
    );
  }

  return (
    <div className="pd-mob-fade-up pd-mob-root">
      {/* Mobile Top App Bar */}
      <div className="pd-mob-header">
        <div className="pd-mob-header-left">
          <button onClick={handleBack} className="pd-mob-btn-back">
            <ArrowLeft size={20} />
          </button>
          <div style={{ minWidth: 0 }}>
            <h2 className="pd-mob-header-title">{product.name}</h2>
            <div className="pd-mob-header-sub">
              {product.sku_code || product.product_type}
            </div>
          </div>
        </div>
        <Button variant="primary" onClick={handleEdit} className="pd-mob-btn-edit">
          <Edit3 size={14} /> Edit
        </Button>
      </div>

      {/* Horizontal Scrollable Tabs */}
      <div className="pd-mob-tabs">
        {[
          { id: 'details', label: 'Details' },
          { id: 'packings', label: 'Packaging' },
          { id: 'variants', label: 'Variants' },
          { id: 'addons', label: 'Addons' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`pd-mob-tab-btn ${activeTab === tab.id ? 'pd-mob-tab-btn-active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Scrollable Main Area */}
      <div className="pd-mob-content">
        {activeTab === 'details' && (
          <div key={tabKey} className="pd-mob-tab-in pd-mob-col">
            {/* Image Gallery Card */}
            <div className="pd-mob-card">
              <h3 className="pd-mob-title">Product Images</h3>
              {product.image_paths && product.image_paths.length > 0 ? (
                <div className="pd-mob-img-wrap">
                  <div
                    onClick={() => setLightboxOpen(true)}
                    title="Tap to zoom image"
                    className="pd-mob-img-box"
                  >
                    <img
                      key={imageKey}
                      className="pd-mob-img-fade pd-mob-img-main"
                      src={resolveMediaUrl(activeImage)}
                      alt={product.name}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                    <div className="pd-mob-zoom-badge">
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
                    <div className="pd-mob-thumbs-row">
                      {product.image_paths.map((img, idx) => (
                        <div
                          key={idx}
                          onClick={() => handleImageChange(img)}
                          className={`pd-mob-thumb ${activeImage === img ? 'pd-mob-thumb-active' : ''}`}
                        >
                          <img src={resolveMediaUrl(img)} alt="" className="pd-mob-thumb-img" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="pd-mob-no-media">No media uploaded.</div>
              )}
            </div>

            {/* General Info Card */}
            <div className="pd-mob-card">
              <h3 className="pd-mob-title">General Information</h3>
              <div className="pd-mob-grid-2">
                <div className="pd-mob-grid-span-2">
                  <div className="pd-mob-label">Product Name</div>
                  <div className="pd-mob-val pd-mob-val-name">{product.name}</div>
                </div>
                <div>
                  <div className="pd-mob-label">Product Type</div>
                  <div style={{ marginTop: '0.15rem' }}>
                    <span className="pd-mob-badge-blue">{product.product_type}</span>
                  </div>
                </div>
                {product.brand_name && (
                  <div><div className="pd-mob-label">Brand</div><div className="pd-mob-val">{product.brand_name}</div></div>
                )}
                {product.category_name && (
                  <div><div className="pd-mob-label">Category</div><div className="pd-mob-val">{product.category_name}</div></div>
                )}
                {product.group_name && (
                  <div><div className="pd-mob-label">Group</div><div className="pd-mob-val">{product.group_name}</div></div>
                )}
                {product.hsn_code && (
                  <div><div className="pd-mob-label">HSN Code</div><div className="pd-mob-val">{product.hsn_code}</div></div>
                )}
                {product.sku_code && !product.variants?.length && (
                  <div><div className="pd-mob-label">SKU Code</div><div className="pd-mob-val">{product.sku_code}</div></div>
                )}
                {product.unit && (
                  <div><div className="pd-mob-label">Base Unit</div><div className="pd-mob-val">{product.unit}</div></div>
                )}
              </div>
              {product.description && (
                <div className="pd-mob-desc">
                  <div className="pd-mob-label">Description</div>
                  <div
                    dangerouslySetInnerHTML={{ __html: product.description }}
                    className="pd-mob-val pd-mob-desc-content"
                  />
                </div>
              )}
              {product.tags && product.tags.length > 0 && (
                <div className="pd-mob-tags-wrap">
                  {product.tags.map((t, i) => (
                    <span key={i} className="pd-mob-tag">#{t}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Pricing & Tracking Card */}
            <div className="pd-mob-card">
              <h3 className="pd-mob-title">Pricing & Tracking</h3>
              <div className="pd-mob-grid-2">
                {!product.variants?.length && (
                  <>
                    <div>
                      <div className="pd-mob-label">MRP</div>
                      <div className="pd-mob-val pd-mob-val-mrp">
                        ₹{product.mrp?.toFixed(2) || '0.00'}
                      </div>
                    </div>
                    <div>
                      <div className="pd-mob-label">Sale Price</div>
                      <div className="pd-mob-val pd-mob-val-sale">
                        ₹{product.sale_price?.toFixed(2) || '0.00'}
                      </div>
                    </div>
                  </>
                )}
                {product.min_order_quantity !== undefined && (
                  <div><div className="pd-mob-label">Min Order Qty</div><div className="pd-mob-val">{product.min_order_quantity}</div></div>
                )}
                {product.order_multiple !== undefined && (
                  <div><div className="pd-mob-label">Order Multiple</div><div className="pd-mob-val">{product.order_multiple}</div></div>
                )}
              </div>
              <div className="pd-mob-tracking-list">
                {[
                  { label: 'Pricelist Managed', val: product.is_pricelist_managed },
                  { label: 'Batch Tracking', val: product.is_batch_tracking_enabled },
                  ...(product.is_batch_tracking_enabled ? [{ label: 'Expiry Tracking', val: product.is_expiry_enabled }] : []),
                  { label: 'Serial Tracking', val: product.is_serial_tracking_enabled }
                ].map(({ label, val }) => (
                  <div key={label} className="pd-mob-tracking-row">
                    <span className="pd-mob-tracking-label">{label}</span>
                    {val ? (
                      <span className="pd-mob-tracking-on">
                        <CheckCircle2 size={14} /> Enabled
                      </span>
                    ) : (
                      <span className="pd-mob-tracking-off">
                        <XCircle size={14} /> Disabled
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'packings' && (
          <div key={tabKey} className="pd-mob-tab-in pd-mob-card">
            <h3 className="pd-mob-title">Packaging Configurations</h3>
            {product.packings && product.packings.length > 0 ? (
              <div className="pd-mob-col" style={{ gap: '0.6rem' }}>
                {product.packings.map((p, i) => (
                  <div key={i} className="pd-mob-list-item">
                    <div>
                      <div className="pd-mob-item-title">{p.name}</div>
                      <div className="pd-mob-header-sub">Size: {p.size}x {p.remarks ? `• ${p.remarks}` : ''}</div>
                    </div>
                    {p.is_default && <span className="pd-mob-badge-active">Default</span>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="pd-mob-no-media" style={{ padding: '1rem 0' }}>No packaging packages configured.</div>
            )}
          </div>
        )}

        {activeTab === 'variants' && (
          <div key={tabKey} className="pd-mob-tab-in pd-mob-card">
            <h3 className="pd-mob-title">Product Variants</h3>
            {product.variants && product.variants.length > 0 ? (
              <div className="pd-mob-col" style={{ gap: '0.75rem' }}>
                {product.variants.map((v, idx) => {
                  const rulesList = (v as any).subscription_rule?.resource_rules || (v as any).subscription_rule?.resourceRules || [];
                  const varDisplayName = (v as any).name || product.name;
                  return (
                    <div key={v.id || idx} id={v.id ? `row-${v.id}` : undefined} className="pd-mob-var-card">
                      <div className="pd-mob-tracking-row" style={{ alignItems: 'flex-start' }}>
                        <div>
                          <div className="pd-mob-var-title">
                            {varDisplayName}
                          </div>
                          {v.attributes && v.attributes.length > 0 && (
                            <div className="pd-mob-attr-text">
                              {v.attributes.map((a) => `${a.attribute_name}: ${a.value}`).join(' / ')}
                            </div>
                          )}
                          <div className="pd-mob-header-sub">SKU: {v.sku_code || '-'}</div>
                        </div>
                        {v.is_active !== false ? <span className="pd-mob-badge-active">Active</span> : <span className="pd-mob-badge-inactive">Inactive</span>}
                      </div>
                      <div className="pd-mob-tracking-row" style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.4rem', marginTop: '0.2rem', fontSize: '0.82rem' }}>
                        <span className="pd-mob-header-sub">MRP: ₹{v.mrp?.toFixed(2) || '0.00'}</span>
                        <span className="pd-mob-sale-text">Sale: ₹{v.sale_price?.toFixed(2) || '0.00'}</span>
                      </div>
                      {(v as any).subscription_rule && (
                        <div className="pd-mob-var-sub-box">
                          <div className="pd-mob-var-sub-title">
                            ⚙ Subscription: {(v as any).subscription_rule.billing_interval || 'ANNUAL'} • Renewal: ₹{(Number((v as any).subscription_rule.base_renewal_price) || 0).toFixed(2)}
                          </div>
                          {rulesList.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.15rem' }}>
                              {rulesList.map((rr: any, rIdx: number) => (
                                <span key={rIdx} className="pd-mob-resource-chip">
                                  {rr.display_name || rr.resource_type}: {rr.included_quantity} inc. (Max {rr.max_allowed})
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="pd-mob-no-media" style={{ padding: '1rem 0' }}>No variants configured.</div>
            )}
          </div>
        )}

        {activeTab === 'addons' && (
          <div key={tabKey} className="pd-mob-tab-in pd-mob-card">
            <div className="pd-mob-tracking-row" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.4rem' }}>
              <h3 className="pd-mob-title" style={{ borderBottom: 'none', paddingBottom: 0 }}>Linked Addons</h3>
              <Button
                variant="primary"
                onClick={() => setShowAddonDrawer(true)}
                className="pd-mob-btn-link"
              >
                <Plus size={12} /> Link Addon
              </Button>
            </div>
            {addonsLoading ? (
              <div className="pd-mob-col" style={{ gap: '0.5rem', padding: '0.5rem 0' }}>
                {[...Array(3)].map((_, i) => <Sk key={i} w="100%" h="3rem" />)}
              </div>
            ) : addons.length > 0 ? (
              <div className="pd-mob-col" style={{ gap: '0.6rem' }}>
                {addons.map((item) => (
                  <div key={item.id} id={`row-${item.id}`} className="pd-mob-list-item">
                    <div>
                      <div className="pd-mob-addon-title">{item.addon_product?.name || 'Unnamed Addon'}</div>
                      <div className="pd-mob-header-sub">SKU: {item.addon_product?.sku_code || '-'} • Order: {item.display_order}</div>
                    </div>
                    <button
                      onClick={() => setConfirmUnlinkID(item.addon_product_id)}
                      className="pd-mob-btn-trash"
                      title="Disassociate addon"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pd-mob-no-media">No addon products linked.</div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="pd-mob-bottom-bar">
        <Button variant="secondary" onClick={handleBack} className="pd-mob-bottom-btn">
          Back
        </Button>
        <Button variant="primary" onClick={handleEdit} className="pd-mob-bottom-btn-primary">
          Edit Product
        </Button>
      </div>

      {/* Mobile Addon Bottom Sheet / Drawer */}
      {showAddonDrawer && (
        <div className="pd-mob-sheet">
          <div className="pd-mob-sheet-header">
            <h3 className="pd-mob-sheet-title">Link Addon Products</h3>
            <button onClick={() => setShowAddonDrawer(false)} className="pd-mob-sheet-close">
              <X size={20} />
            </button>
          </div>
          <div className="pd-mob-sheet-body">
            <div className="pd-mob-sheet-search">
              <Search size={16} color="#64748b" />
              <input
                type="text"
                placeholder="Search addon products..."
                value={addonSearchQuery}
                onChange={(e) => setAddonSearchQuery(e.target.value)}
                className="pd-mob-sheet-search-input"
              />
            </div>
            <div className="pd-mob-sheet-list">
              {searchingAddons ? (
                <div className="pd-mob-col" style={{ gap: '0.5rem' }}>
                  {[...Array(4)].map((_, i) => <Sk key={i} w="100%" h="2.8rem" />)}
                </div>
              ) : addonSearchResults.length > 0 ? (
                addonSearchResults.map((addon) => (
                  <label key={addon.id} className="pd-mob-sheet-item">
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
                    <div className="pd-mob-col" style={{ textAlign: 'left', gap: '0.1rem' }}>
                      <span className="pd-mob-addon-name">{addon.name}</span>
                      <span className="pd-mob-header-sub">{addon.sku_code || 'No SKU'}</span>
                    </div>
                  </label>
                ))
              ) : (
                <div className="pd-mob-no-media">No unlinked addons found.</div>
              )}
            </div>
          </div>
          <div className="pd-mob-sheet-footer">
            <Button variant="secondary" onClick={() => setShowAddonDrawer(false)} style={{ flex: 1 }}>Cancel</Button>
            <Button variant="primary" onClick={handleLinkAddons} disabled={selectedAddonIDs.length === 0} style={{ flex: 1 }}>
              Link ({selectedAddonIDs.length})
            </Button>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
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
