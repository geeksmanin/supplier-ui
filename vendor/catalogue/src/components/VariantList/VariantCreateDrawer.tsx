import React, { useState, useEffect } from 'react';
import { apiClient, useToast, Button, Input, Select, ImageUpload } from '@geeksman/core-ui';

interface VariantCreateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newVariantId?: string) => void;
  editingVariant?: any;
  preselectedProductId?: string;
  onSaveVariant?: (id: string | null, payload: any) => void;
}

export const VariantCreateDrawer: React.FC<VariantCreateDrawerProps> = ({
  isOpen,
  onClose,
  onSuccess,
  editingVariant,
  preselectedProductId,
  onSaveVariant
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  // Form states
  const [productId, setProductId] = useState('');
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [barcodes, setBarcodes] = useState('');
  const [weight, setWeight] = useState(0);
  const [dimensions, setDimensions] = useState('');
  const [selectedAttrs, setSelectedAttrs] = useState<Array<{ attributeId: string; valueId: string }>>([]);
  const [isBatchTrackingEnabled, setIsBatchTrackingEnabled] = useState(false);
  const [isExpiryEnabled, setIsExpiryEnabled] = useState(false);
  const [isSerialTrackingEnabled, setIsSerialTrackingEnabled] = useState(false);
  const [minOrderQuantity, setMinOrderQuantity] = useState(0);
  const [orderMultiple, setOrderMultiple] = useState(1);
  const [externalId, setExternalId] = useState('');
  const [externalSource, setExternalSource] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [mediaMetadata, setMediaMetadata] = useState<any>(null);
  const [isPricelistManaged, setIsPricelistManaged] = useState(false);
  const [isBatchLevelPricingEnabled, setIsBatchLevelPricingEnabled] = useState(false);
  const [imagePaths, setImagePaths] = useState<string[]>([]);
  const [mrp, setMrp] = useState(0);
  const [salePrice, setSalePrice] = useState(0);
  const [packings, setPackings] = useState<Array<{ name: string; size: number; is_default: boolean; remarks: string }>>([]);

  // Metadata
  const [productsList, setProductsList] = useState<any[]>([]);
  const [attributesList, setAttributesList] = useState<any[]>([]);

  const fetchProductsList = async () => {
    try {
      const res = await apiClient.get('/catalogue/products', { params: { limit: 100 } });
      if (res.data && res.data.data) {
        setProductsList(res.data.data.map((p: any) => ({
          value: String(p.id),
          label: p.name
        })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAttributesList = async () => {
    try {
      const res = await apiClient.get('/catalogue/attributes', { params: { limit: 100 } });
      if (res.data && res.data.data) {
        setAttributesList(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchProductsList();
      fetchAttributesList();
      
      if (editingVariant) {
        setProductId(editingVariant.productId || '');
        setName(editingVariant.name || '');
        setSku(editingVariant.sku || '');
        setDescription(editingVariant.description || '');
        setBarcodes(editingVariant.barcodes ? editingVariant.barcodes.join(', ') : '');
        setWeight(editingVariant.weight || 0);
        setDimensions(editingVariant.dimensions || '');
        setSelectedAttrs(editingVariant.attributes ? editingVariant.attributes.map((a: any) => ({
          attributeId: a.attributeId,
          valueId: a.attributeValueId
        })) : []);
        setIsBatchTrackingEnabled(!!editingVariant.isBatchTrackingEnabled);
        setIsExpiryEnabled(!!(editingVariant as any).isExpiryEnabled);
        setIsSerialTrackingEnabled(!!editingVariant.isSerialTrackingEnabled);
        setMinOrderQuantity(editingVariant.minOrderQuantity || 0);
        setOrderMultiple(editingVariant.orderMultiple || 1);
        setExternalId(editingVariant.externalId || '');
        setExternalSource(editingVariant.externalSource || '');
        setVideoUrl(editingVariant.videoUrl || '');
        setMediaMetadata(editingVariant.mediaMetadata || null);
        setIsPricelistManaged(!!editingVariant.isPricelistManaged);
        setIsBatchLevelPricingEnabled(!!editingVariant.isBatchLevelPricingEnabled);
        setImagePaths(editingVariant.imagePaths || []);
        setMrp(editingVariant.mrp || 0);
        setSalePrice(editingVariant.salePrice || 0);
        setPackings(editingVariant.packings || []);
      } else {
        setProductId(preselectedProductId || '');
        setName('');
        setSku('');
        setDescription('');
        setBarcodes('');
        setWeight(0);
        setDimensions('');
        setSelectedAttrs([]);
        setIsBatchTrackingEnabled(false);
        setIsSerialTrackingEnabled(false);
        setMinOrderQuantity(0);
        setOrderMultiple(1);
        setExternalId('');
        setExternalSource('');
        setVideoUrl('');
        setMediaMetadata(null);
        setIsPricelistManaged(false);
        setIsBatchLevelPricingEnabled(false);
        setImagePaths([]);
        setMrp(0);
        setSalePrice(0);
        setPackings([]);
      }
    }
  }, [isOpen, editingVariant, preselectedProductId]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      showToast('Please select a Product', 'error');
      return;
    }

    const payload = {
      product_id: productId,
      name,
      sku_code: sku,
      description,
      barcodes: barcodes ? barcodes.split(',').map(s => s.trim()).filter(Boolean) : [],
      image_paths: imagePaths,
      weight,
      dimensions,
      attributes: selectedAttrs.reduce((acc: any, attr) => {
        if (attr.attributeId && attr.valueId) {
          acc[attr.attributeId] = attr.valueId;
        }
        return acc;
      }, {}),
      is_batch_tracking_enabled: isBatchTrackingEnabled,
      is_expiry_enabled: isBatchTrackingEnabled && isExpiryEnabled,
      is_serial_tracking_enabled: isSerialTrackingEnabled,
      min_order_quantity: minOrderQuantity,
      order_multiple: orderMultiple,
      external_id: externalId || null,
      external_source: externalSource || null,
      video_url: videoUrl || null,
      media_metadata: mediaMetadata,
      is_pricelist_managed: isPricelistManaged,
      is_batch_level_pricing_enabled: isBatchLevelPricingEnabled,
      mrp: Number(mrp),
      sale_price: Number(salePrice),
      packings: packings,
      status: 'Active'
    };

    if (onSaveVariant) {
      onSaveVariant(editingVariant ? editingVariant.id : null, payload);
      onClose();
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post('/catalogue/variants', payload);
      if (res.data?.data?.id) {
        showToast('Variant created successfully', 'success');
        onSuccess(String(res.data.data.id));
        onClose();
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to save variant', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const inputStyle: React.CSSProperties = {
    padding: '0.45rem 0.6rem',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.85rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    height: '36px',
  };

  const inlineFieldRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  };

  const inlineLabelStyle: React.CSSProperties = {
    width: '30%',
    fontSize: '0.82rem',
    fontWeight: 600,
    color: '#475569',
    textAlign: 'left',
  };

  const inlineInputWrapperStyle: React.CSSProperties = {
    width: '70%',
  };

  return (
    <>
      <div 
        onClick={onClose}
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.3)', backdropFilter: 'blur(4px)',
          zIndex: 1500
        }} 
      />
      <div 
        style={{
          position: 'fixed', top: 0, right: 0, width: '480px', height: '100vh',
          backgroundColor: '#ffffff', boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
          zIndex: 1501, display: 'flex', flexDirection: 'column', borderLeft: '1px solid #e5e7eb',
          fontFamily: 'Inter, sans-serif'
        }}
      >
        <div style={{
          padding: '1.5rem', borderBottom: '1px solid #f3f4f6', backgroundColor: '#ffffff',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#1f2937' }}>
              {editingVariant ? 'Edit Variant' : 'Create Variant'}
            </h3>
            <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.72rem', color: '#6b7280' }}>
              {editingVariant ? 'Update existing variant details' : 'Add a new product variant on the fly'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f3f4f6',
              border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: '#4b5563', fontSize: '1rem', fontWeight: 'bold'
            }}
          >×</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            
            {/* Product Select */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Product</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  value={productId}
                  onChange={(val) => setProductId(val as string)}
                  options={productsList}
                  placeholder="Select Product"
                  disabled={!!editingVariant || !!preselectedProductId}
                />
              </div>
            </div>

            {/* Variant Name */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Name *</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  required
                  placeholder="e.g. Acme Widget (Red / Large)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* SKU Code */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>SKU Code</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="Variant SKU Code"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Description */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Description</label>
              <div style={inlineInputWrapperStyle}>
                <textarea
                  placeholder="Enter variant description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{
                    ...inputStyle,
                    minHeight: '60px',
                    height: 'auto',
                    resize: 'vertical',
                  }}
                />
              </div>
            </div>

            {/* Barcodes */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Barcodes</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="e.g. 12345, 67890"
                  value={barcodes}
                  onChange={(e) => setBarcodes(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Weight */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Weight (kg)</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="number"
                  step="0.001"
                  value={weight || ''}
                  onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Dimensions */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Dimensions</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="e.g. 10x15x5 cm"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Min Order Quantity */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Min Order Qty</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="number"
                  value={minOrderQuantity || ''}
                  onChange={(e) => setMinOrderQuantity(parseFloat(e.target.value) || 0)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Order Multiple */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Order Multiple</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="number"
                  value={orderMultiple || ''}
                  onChange={(e) => setOrderMultiple(parseFloat(e.target.value) || 1)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* External ID */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>External ID</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="External ID"
                  value={externalId}
                  onChange={(e) => setExternalId(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* External Source */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Ext Source</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="e.g. Shopify"
                  value={externalSource}
                  onChange={(e) => setExternalSource(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Video URL */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Video URL</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="https://example.com/video.mp4"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Media Metadata */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Metadata (JSON)</label>
              <div style={inlineInputWrapperStyle}>
                <textarea
                  placeholder='{"key": "value"}'
                  value={mediaMetadata ? (typeof mediaMetadata === 'object' ? JSON.stringify(mediaMetadata) : mediaMetadata) : ''}
                  onChange={(e) => {
                    try {
                      setMediaMetadata(e.target.value ? JSON.parse(e.target.value) : null);
                    } catch (err) {
                      setMediaMetadata(e.target.value);
                    }
                  }}
                  style={{
                    ...inputStyle,
                    minHeight: '50px',
                    height: 'auto',
                    fontFamily: 'monospace',
                    resize: 'vertical',
                  }}
                />
              </div>
            </div>

            {/* Variant Media */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Media</label>
              <div style={inlineInputWrapperStyle}>
                <ImageUpload
                  folder="variant-images"
                  label="Variant Media"
                  value={imagePaths}
                  onChange={(urls) => setImagePaths(urls)}
                  multiple
                  maxFiles={5}
                />
              </div>
            </div>

            {/* Price List Managed */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Pricelist Managed</label>
              <div style={{ ...inlineInputWrapperStyle, display: 'flex', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={isPricelistManaged}
                  onChange={(e) => setIsPricelistManaged(e.target.checked)}
                  style={{ transform: 'scale(1.15)', cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* MRP */}
            {!isPricelistManaged && (
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>MRP</label>
                <div style={inlineInputWrapperStyle}>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={mrp || ''}
                    onChange={(e) => setMrp(parseFloat(e.target.value) || 0)}
                    style={inputStyle}
                  />
                </div>
              </div>
            )}

            {/* Sale Price */}
            {!isPricelistManaged && (
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Sale Price</label>
                <div style={inlineInputWrapperStyle}>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={salePrice || ''}
                    onChange={(e) => setSalePrice(parseFloat(e.target.value) || 0)}
                    style={inputStyle}
                  />
                </div>
              </div>
            )}

            {/* Batch Level Pricing */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Batch Pricing</label>
              <div style={{ ...inlineInputWrapperStyle, display: 'flex', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={isBatchLevelPricingEnabled}
                  onChange={(e) => setIsBatchLevelPricingEnabled(e.target.checked)}
                  style={{ transform: 'scale(1.15)', cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Batch Tracking */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Batch Tracking</label>
              <div style={{ ...inlineInputWrapperStyle, display: 'flex', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={isBatchTrackingEnabled}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIsBatchTrackingEnabled(checked);
                    if (!checked) setIsExpiryEnabled(false);
                  }}
                  style={{ transform: 'scale(1.15)', cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Expiry Tracking (Only visible when Batch is enabled) */}
            {isBatchTrackingEnabled && (
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Expiry Tracking</label>
                <div style={{ ...inlineInputWrapperStyle, display: 'flex', alignItems: 'center' }}>
                  <input
                    type="checkbox"
                    checked={isExpiryEnabled}
                    onChange={(e) => setIsExpiryEnabled(e.target.checked)}
                    style={{ transform: 'scale(1.15)', cursor: 'pointer' }}
                  />
                </div>
              </div>
            )}

            {/* Serial Tracking */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Serial Tracking</label>
              <div style={{ ...inlineInputWrapperStyle, display: 'flex', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={isSerialTrackingEnabled}
                  onChange={(e) => setIsSerialTrackingEnabled(e.target.checked)}
                  style={{ transform: 'scale(1.15)', cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Packaging Options Section */}
            <div style={{ borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#374151' }}>Packaging Options Override</h4>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.7rem', color: '#6b7280' }}>Inherited from product if empty</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPackings([...packings, { name: '', size: 1, is_default: packings.length === 0, remarks: '' }])}
                  style={{ border: 'none', backgroundColor: '#475569', color: '#fff', borderRadius: '6px', padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}
                >+ Add</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {packings.map((packing, index) => (
                  <div key={(packing as any).id || packing.name || `pkg_${index}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <div style={{ flex: 2 }}>
                        <input
                          type="text"
                          placeholder="Name (e.g. Box of 10)"
                          value={packing.name}
                          onChange={(e) => {
                            const updated = [...packings];
                            updated[index].name = e.target.value;
                            setPackings(updated);
                          }}
                          style={{ width: '100%', padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', boxSizing: 'border-box', outline: 'none' }}
                          required
                        />
                      </div>
                      <div style={{ width: '70px' }}>
                        <input
                          type="number"
                          placeholder="Size"
                          value={packing.size}
                          onChange={(e) => {
                            const updated = [...packings];
                            updated[index].size = Number(e.target.value) || 1;
                            setPackings(updated);
                          }}
                          style={{ width: '100%', padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', boxSizing: 'border-box', outline: 'none' }}
                          required
                          min="0.0001"
                          step="any"
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <div style={{ flex: 1 }}>
                        <input
                          type="text"
                          placeholder="Remarks"
                          value={packing.remarks}
                          onChange={(e) => {
                            const updated = [...packings];
                            updated[index].remarks = e.target.value;
                            setPackings(updated);
                          }}
                          style={{ width: '100%', padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', boxSizing: 'border-box', outline: 'none' }}
                        />
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.72rem', cursor: 'pointer', userSelect: 'none' }}>
                        <input
                          type="checkbox"
                          checked={packing.is_default}
                          onChange={(e) => {
                            const updated = packings.map((p, idx) => ({
                              ...p,
                              is_default: idx === index ? e.target.checked : false
                            }));
                            setPackings(updated);
                          }}
                        />
                        Default
                      </label>
                      <button
                        type="button"
                        style={{ border: 'none', backgroundColor: '#fef2f2', color: '#ef4444', cursor: 'pointer', fontSize: '0.72rem', padding: '4px 6px', borderRadius: '6px' }}
                        onClick={() => setPackings(packings.filter((_, idx) => idx !== index))}
                      >Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Attributes Section */}
            <div style={{ borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#374151' }}>Option Attributes</h4>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.7rem', color: '#6b7280' }}>Assign attributes to this variant</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAttrs([...selectedAttrs, { attributeId: '', valueId: '' }])}
                  style={{ border: 'none', backgroundColor: '#475569', color: '#fff', borderRadius: '6px', padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}
                >+ Add</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {selectedAttrs.map((sa, idx) => {
                  const attrObj = attributesList.find(a => String(a.id) === sa.attributeId);
                  const availableValues = attrObj ? attrObj.values : [];
                  return (
                    <div key={(sa as any).id || sa.attributeId || `attr_${idx}`} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.68rem', fontWeight: 700, color: '#4b5563', display: 'block', marginBottom: '0.15rem' }}>Attribute</label>
                        <Select
                          value={sa.attributeId}
                          onChange={(val) => {
                            const newAttrs = [...selectedAttrs];
                            newAttrs[idx].attributeId = String(val);
                            newAttrs[idx].valueId = '';
                            setSelectedAttrs(newAttrs);
                          }}
                          placeholder="Select..."
                          options={attributesList.map(a => ({ value: String(a.id), label: a.name }))}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.68rem', fontWeight: 700, color: '#4b5563', display: 'block', marginBottom: '0.15rem' }}>Value</label>
                        <Select
                          value={sa.valueId}
                          onChange={(val) => {
                            const newAttrs = [...selectedAttrs];
                            newAttrs[idx].valueId = String(val);
                            setSelectedAttrs(newAttrs);
                          }}
                          placeholder="Select..."
                          disabled={!sa.attributeId}
                          options={availableValues.map((v: any) => ({ value: String(v.id), label: v.value }))}
                        />
                      </div>
                      <button
                        type="button"
                        style={{ border: 'none', backgroundColor: '#fef2f2', color: '#ef4444', cursor: 'pointer', fontSize: '1.1rem', padding: '6px 8px', borderRadius: '6px', alignSelf: 'flex-end' }}
                        onClick={() => setSelectedAttrs(selectedAttrs.filter((_, i) => i !== idx))}
                      >×</button>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', padding: '1rem 1.5rem', borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Variant'}</Button>
          </div>
        </form>
      </div>
    </>
  );
};
