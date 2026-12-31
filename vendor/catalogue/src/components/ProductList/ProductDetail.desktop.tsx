import React, { useState } from 'react';
import { Button, ConfirmModal, ImageLightboxModal } from '@geeksman/core-ui';
import { Plus, Trash2, ZoomIn } from 'lucide-react';
import {
  ProductDetailDesktopProps,
} from './ProductDetail.types';
import {
  injectDesktopStyles,
  ProductDetailDesktopSkeleton,
  DeskSk as Sk,
} from './ProductDetail.desktop.styles';
import { ProductDetailAddonDrawer } from './ProductDetailAddonDrawer';

export * from './ProductDetail.types';

injectDesktopStyles();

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
      <ProductDetailAddonDrawer
        variant="desktop"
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
