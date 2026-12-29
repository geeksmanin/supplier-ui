import React from 'react';
import { Button, Input, Select, ImageUpload } from '@geeksman/core-ui';
import { VariantCreateDrawerTrackingSection } from './VariantCreateDrawerTrackingSection';

export const VariantCreateDrawerDesktop: React.FC<any> = ({
  isOpen,
  onClose,
  editingVariant,
  loading,
  preselectedProductId,
  productId, setProductId,
  name, setName,
  sku, setSku,
  description, setDescription,
  barcodes, setBarcodes,
  weight, setWeight,
  dimensions, setDimensions,
  selectedAttrs, setSelectedAttrs,
  isBatchTrackingEnabled, setIsBatchTrackingEnabled,
  isExpiryEnabled, setIsExpiryEnabled,
  isSerialTrackingEnabled, setIsSerialTrackingEnabled,
  minOrderQuantity, setMinOrderQuantity,
  orderMultiple, setOrderMultiple,
  externalId, setExternalId,
  externalSource, setExternalSource,
  videoUrl, setVideoUrl,
  mediaMetadata, setMediaMetadata,
  isPricelistManaged, setIsPricelistManaged,
  isBatchLevelPricingEnabled, setIsBatchLevelPricingEnabled,
  imagePaths, setImagePaths,
  mrp, setMrp,
  salePrice, setSalePrice,
  packings, setPackings,
  productsList,
  attributesList,
  handleSubmit,
}) => {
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

            <VariantCreateDrawerTrackingSection
              inlineFieldRowStyle={inlineFieldRowStyle}
              inlineLabelStyle={inlineLabelStyle}
              inlineInputWrapperStyle={inlineInputWrapperStyle}
              inputStyle={inputStyle}
              isBatchTrackingEnabled={isBatchTrackingEnabled}
              setIsBatchTrackingEnabled={setIsBatchTrackingEnabled}
              isExpiryEnabled={isExpiryEnabled}
              setIsExpiryEnabled={setIsExpiryEnabled}
              isSerialTrackingEnabled={isSerialTrackingEnabled}
              setIsSerialTrackingEnabled={setIsSerialTrackingEnabled}
              minOrderQuantity={minOrderQuantity}
              setMinOrderQuantity={setMinOrderQuantity}
              orderMultiple={orderMultiple}
              setOrderMultiple={setOrderMultiple}
              externalId={externalId}
              setExternalId={setExternalId}
              externalSource={externalSource}
              setExternalSource={setExternalSource}
              videoUrl={videoUrl}
              setVideoUrl={setVideoUrl}
              isPricelistManaged={isPricelistManaged}
              setIsPricelistManaged={setIsPricelistManaged}
              isBatchLevelPricingEnabled={isBatchLevelPricingEnabled}
              setIsBatchLevelPricingEnabled={setIsBatchLevelPricingEnabled}
              packings={packings}
              setPackings={setPackings}
              selectedAttrs={selectedAttrs}
              setSelectedAttrs={setSelectedAttrs}
              attributesList={attributesList}
            />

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
