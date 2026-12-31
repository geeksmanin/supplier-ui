import React, { useState } from 'react';
import { Button, ConfirmModal, ImageLightboxModal } from '@geeksman/core-ui';
import { ArrowLeft, Edit3, Plus, Trash2, CheckCircle2, XCircle, ZoomIn } from 'lucide-react';
import { ProductDetailProps } from './ProductDetail.types';
import {
  injectMobileStyles,
  ProductDetailMobileSkeleton,
  MobSk as Sk,
} from './ProductDetail.mobile.styles';
import { ProductDetailAddonDrawer } from './ProductDetailAddonDrawer';

export * from './ProductDetail.types';

injectMobileStyles();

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
      <ProductDetailAddonDrawer
        variant="mobile"
        open={showAddonDrawer}
        onClose={() => setShowAddonDrawer(false)}
        addonSearchQuery={addonSearchQuery}
        setAddonSearchQuery={setAddonSearchQuery}
        searchingAddons={searchingAddons}
        addonSearchResults={addonSearchResults}
        selectedAddonIDs={selectedAddonIDs}
        setSelectedAddonIDs={setSelectedAddonIDs}
        handleLinkAddons={handleLinkAddons}
      />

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
