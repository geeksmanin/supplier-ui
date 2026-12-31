import React from 'react';
import { Button, Select, ImageUpload, Loader, ConfirmModal } from '@geeksman/core-ui';
import { ChevronLeft } from 'lucide-react';
import type { VendorVariant } from '../hooks/useVendorListingForm';

interface VendorListingFormViewProps {
  isEdit: boolean;
  loading: boolean;
  saving: boolean;
  name: string;
  setName: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  brandName: string;
  setBrandName: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
  isActive: boolean;
  setIsActive: (v: boolean) => void;
  imagePaths: string[];
  setImagePaths: (v: string[]) => void;
  hasVariants: boolean;
  setHasVariants: (v: boolean) => void;
  attributesList: any[];
  activeAttributeIds: string[];
  bulkSelectedValues: Record<string, string[]>;
  generatedVariants: VendorVariant[];
  brandsList: Array<{ value: string; label: string }>;
  categoriesList: Array<{ value: string; label: string }>;
  confirmDiscardOpen: boolean;
  setConfirmDiscardOpen: (v: boolean) => void;
  handleVariantFieldChange: (idx: number, key: keyof VendorVariant, value: any) => void;
  handleSave: (e: React.FormEvent) => void;
  handleBack: () => void;
  confirmDiscard: () => void;
  toggleAttribute: (attrId: string, active: boolean) => void;
  toggleAttributeValue: (attrId: string, valId: string, valActive: boolean) => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.6rem 0.8rem',
  border: '1.5px solid #e2e8f0',
  borderRadius: '8px',
  fontSize: '0.9rem',
  color: '#1f2937',
  backgroundColor: '#ffffff',
  outline: 'none',
  transition: 'border-color 0.15s',
  boxSizing: 'border-box',
};

const FieldLabel: React.FC<{ label: string; required?: boolean }> = ({ label, required }) => (
  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '0.35rem', textAlign: 'left' }}>
    {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
  </label>
);

export const VendorListingFormView: React.FC<VendorListingFormViewProps> = ({
  isEdit,
  loading,
  saving,
  name,
  setName,
  description,
  setDescription,
  brandName,
  setBrandName,
  category,
  setCategory,
  isActive,
  setIsActive,
  imagePaths,
  setImagePaths,
  hasVariants,
  setHasVariants,
  attributesList,
  activeAttributeIds,
  bulkSelectedValues,
  generatedVariants,
  brandsList,
  categoriesList,
  confirmDiscardOpen,
  setConfirmDiscardOpen,
  handleVariantFieldChange,
  handleSave,
  handleBack,
  confirmDiscard,
  toggleAttribute,
  toggleAttributeValue,
}) => {
  if (loading) {
    return <Loader fullscreen />;
  }

  return (
    <div style={{ padding: '1.5rem 2rem', fontFamily: '"Outfit", "Inter", sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh', textAlign: 'left' }}>
      <ConfirmModal
        isOpen={confirmDiscardOpen}
        title="Discard Unsaved Changes"
        message="You have unsaved changes. Are you sure you want to leave?"
        confirmLabel="Discard"
        cancelLabel="Stay"
        variant="danger"
        onConfirm={confirmDiscard}
        onCancel={() => setConfirmDiscardOpen(false)}
      />

      <div style={{
        position: 'sticky', top: 0, zIndex: 100, backgroundColor: '#ffffff',
        margin: '-1.5rem -2rem 1.5rem -2rem', padding: '1rem 2rem',
        borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button onClick={handleBack} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>
            <ChevronLeft size={16} /> Back
          </button>
          <div style={{ width: '1px', height: '20px', backgroundColor: '#e2e8f0' }} />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            {isEdit ? 'Edit Product' : 'Create New Product'}
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" onClick={handleBack}>Cancel</Button>
          <Button variant="primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Product'}
          </Button>
        </div>
      </div>

      <div style={{ maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem 0', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
            Basic Information
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxWidth: '480px' }}>
            <FieldLabel label="Product Name" required />
            <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Paracetamol 500mg" required />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxWidth: '480px' }}>
            <FieldLabel label="Description" />
            <textarea style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Provide product description..." />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', maxWidth: '480px' }}>
            <div>
              <FieldLabel label="Brand" />
              <Select value={brandName} onChange={(val) => setBrandName(String(val))} options={brandsList} placeholder="Select Brand" />
            </div>
            <div>
              <FieldLabel label="Category" />
              <Select value={category} onChange={(val) => setCategory(String(val))} options={categoriesList} placeholder="Select Category" />
            </div>
          </div>

          <div style={{ maxWidth: '480px' }}>
            <FieldLabel label="Product Images" />
            <ImageUpload folder="products" value={imagePaths} onChange={(paths) => setImagePaths(paths)} multiple maxFiles={5} />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', width: 'fit-content' }}>
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} style={{ width: '16px', height: '16px', accentColor: '#3b82f6' }} />
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#374151' }}>Active Listing (Visible to buyers)</span>
          </label>
        </div>

        <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem 0', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
            Variants Configuration
          </h3>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginBottom: '0.5rem' }}>
            <input type="checkbox" checked={hasVariants} onChange={(e) => setHasVariants(e.target.checked)} style={{ width: '16px', height: '16px', accentColor: '#3b82f6' }} />
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#4f46e5' }}>This product has variants (multiple sizes, configurations, etc.)</span>
          </label>

          {hasVariants ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <FieldLabel label="Select Active Attributes to generate variants" />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {attributesList.map((attr) => {
                  const active = activeAttributeIds.includes(String(attr.id));
                  return (
                    <button
                      key={attr.id}
                      type="button"
                      onClick={() => toggleAttribute(String(attr.id), active)}
                      style={{
                        padding: '0.35rem 0.75rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
                        border: active ? '1.5px solid #4f46e5' : '1.5px solid #cbd5e1',
                        backgroundColor: active ? '#eff6ff' : '#ffffff',
                        color: active ? '#4f46e5' : '#475569',
                        transition: 'all 0.15s',
                      }}
                    >
                      {attr.name}
                    </button>
                  );
                })}
              </div>

              {activeAttributeIds.map((attrId) => {
                const attrObj = attributesList.find((a) => String(a.id) === attrId);
                if (!attrObj) return null;
                const selectedVals = bulkSelectedValues[attrId] || [];
                return (
                  <div key={attrId} style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.6rem' }}>{attrObj.name} Values:</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {attrObj.values?.map((v: any) => {
                        const valActive = selectedVals.includes(String(v.id));
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => toggleAttributeValue(attrId, String(v.id), valActive)}
                            style={{
                              padding: '0.25rem 0.65rem', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer',
                              border: valActive ? '1px solid #10b981' : '1px solid #cbd5e1',
                              backgroundColor: valActive ? '#ecfdf5' : '#ffffff',
                              color: valActive ? '#059669' : '#64748b',
                            }}
                          >
                            {v.value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {generatedVariants.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 800 }}>Generated SKUs ({generatedVariants.length})</h4>
                  {generatedVariants.map((v, idx) => (
                    <div key={v.id || v.sku_code || v.name || `gen_var_${idx}`} style={{ padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: '12px', backgroundColor: '#fafafa', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#4f46e5' }}>{v.name || `Variant #${idx + 1}`}</span>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                          <FieldLabel label="SKU Code" required />
                          <input style={{ ...inputStyle, padding: '0.5rem' }} value={v.sku_code} onChange={(e) => handleVariantFieldChange(idx, 'sku_code', e.target.value)} required />
                        </div>
                        <div>
                          <FieldLabel label="Unit Price (₹)" required />
                          <input type="number" min={0} step="0.01" style={{ ...inputStyle, padding: '0.5rem' }} value={v.price} onChange={(e) => handleVariantFieldChange(idx, 'price', Number(e.target.value))} required />
                        </div>
                        <div>
                          <FieldLabel label="Min Order Qty" required />
                          <input type="number" min={1} style={{ ...inputStyle, padding: '0.5rem' }} value={v.min_order_qty} onChange={(e) => handleVariantFieldChange(idx, 'min_order_qty', Number(e.target.value))} required />
                        </div>
                        <div>
                          <FieldLabel label="Variant Image" />
                          <ImageUpload folder="variants" value={v.media_paths || []} onChange={(paths) => handleVariantFieldChange(idx, 'media_paths', paths)} maxFiles={1} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            generatedVariants.map((v, idx) => (
              <div key={v.id || v.sku_code || `single_sku_${idx}`} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', maxWidth: '480px' }}>
                <div>
                  <FieldLabel label="SKU Code" required />
                  <input style={inputStyle} value={v.sku_code} onChange={(e) => handleVariantFieldChange(idx, 'sku_code', e.target.value)} required />
                </div>
                <div>
                  <FieldLabel label="Unit Price (₹)" required />
                  <input type="number" min={0} step="0.01" style={inputStyle} value={v.price} onChange={(e) => handleVariantFieldChange(idx, 'price', Number(e.target.value))} required />
                </div>
                <div>
                  <FieldLabel label="Min Order Qty" required />
                  <input type="number" min={1} style={inputStyle} value={v.min_order_qty} onChange={(e) => handleVariantFieldChange(idx, 'min_order_qty', Number(e.target.value))} required />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
