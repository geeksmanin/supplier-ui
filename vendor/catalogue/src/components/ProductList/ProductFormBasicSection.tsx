import React from 'react';
import { Select, ImageUpload } from '@geeksman/core-ui';
import { InputWithIcon } from './ProductInputWithIcon';
import { PackageCubeIcon, PlusCircleIcon, TagGlyphIcon, HashGlyphIcon, LayersGlyphIcon, RupeeGlyphIcon, CalendarGlyphIcon } from '@geeksman/core-ui';
import type { ProductListDesktopProps } from './ProductList.types';

export const ProductFormBasicSection: React.FC<ProductListDesktopProps & { createForm: any }> = (props) => {
  const {
    setIsCreateOpen, editingProduct,
    brandsList, categoriesList, groupsList, createForm,
  } = props;
  const {
    activeFormTab,
    setActiveFormTab,
    navigate,
    localAttributesList,
    setLocalAttributesList,
    activeAttributeIds,
    setActiveAttributeIds,
    hasVariants,
    setHasVariants,
    bulkSelectedValues,
    setBulkSelectedValues,
    generatedVariants,
    setGeneratedVariants,
    showAddAttributeInline,
    setShowAddAttributeInline,
    inlineAttrName,
    setInlineAttrName,
    inlineAttrValues,
    setInlineAttrValues,
    formData,
    setFormData,
    pendingCombinationCount,
    handleGenerateAndAddCombinations,
    handleClearAttributeSelections,
    handleClearAllVariants,
    handleAddAttributeInline,
    handleOpenCreate,
    handleOpenDetail,
    handleOpenEdit,
  } = createForm;

  return (
    <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.5rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#1f2937' }}>Product Details</h4>
                  
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#2563eb', cursor: 'pointer', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={hasVariants}
                      onChange={(e) => setHasVariants(e.target.checked)}
                      style={{ cursor: 'pointer' }}
                    />
                    Product has multiple variants
                  </label>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <InputWithIcon
                        icon={
                          <TagGlyphIcon size={18} />
                        }
                        label="Product Name"
                        required
                      >
                        <input
                          type="text"
                          required
                          placeholder="e.g. Acme Widget"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          style={{ 
                            padding: '0.65rem 0.75rem', 
                            paddingLeft: '2.75rem',
                            border: '1px solid #d1d5db', 
                            borderRadius: '8px', 
                            fontSize: '0.9rem', 
                            outline: 'none',
                            width: '100%',
                            transition: 'all 0.15s ease'
                          }}
                          onFocus={(e) => {
                            e.target.style.borderColor = 'var(--primary)';
                            e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor = '#d1d5db';
                            e.target.style.boxShadow = 'none';
                          }}
                        />
                      </InputWithIcon>
                    </div>
                    <div style={{ width: '180px', flexShrink: 0 }}>
                      <ImageUpload
                        folder="product-images"
                        label="Product Media"
                        value={formData.image_paths || []}
                        onChange={(urls) => setFormData({ ...formData, image_paths: urls })}
                        multiple
                        maxFiles={5}
                      />
                    </div>
                  </div>
                  
                  <InputWithIcon
                    icon={
                      <PackageCubeIcon size={18} />
                    }
                    label="Description"
                    isTextarea
                  >
                    <textarea
                      placeholder="Enter description..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      style={{ 
                        padding: '0.65rem 0.75rem', 
                        paddingLeft: '2.75rem',
                        border: '1px solid #d1d5db', 
                        borderRadius: '8px', 
                        fontSize: '0.9rem', 
                        minHeight: '80px', 
                        outline: 'none', 
                        resize: 'vertical',
                        width: '100%',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = 'var(--primary)';
                        e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#d1d5db';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </InputWithIcon>

                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <InputWithIcon
                      icon={
                        <PackageCubeIcon size={18} />
                      }
                      label="Type"
                    >
                      <Select
                        value={formData.product_type}
                        onChange={(val) => setFormData({ ...formData, product_type: String(val) })}
                        leftIcon={
                          <PackageCubeIcon size={18} />
                        }
                        options={[
                          { value: 'product', label: 'Product' },
                          { value: 'service', label: 'Service' },
                          { value: 'subscription', label: 'Subscription' }
                        ]}
                      />
                    </InputWithIcon>

                    <InputWithIcon
                      icon={
                        <TagGlyphIcon size={18} />
                      }
                      label="Brand"
                    >
                      <Select
                        value={formData.brand_id}
                        onChange={(val) => setFormData({ ...formData, brand_id: String(val) })}
                        placeholder="None (Generic)"
                        leftIcon={
                          <TagGlyphIcon size={18} />
                        }
                        options={
                          formData.brand_id
                            ? [
                                { value: formData.brand_id, label: editingProduct?.brand || 'Selected' }
                              ]
                            : []
                        }
                        async={{
                          url: '/catalogue/brands',
                          params: { limit: 10 },
                          transform: (res: any) => [
                            { value: '', label: 'None (Generic)' },
                            ...(res?.data || []).map((b: any) => ({ value: String(b.id), label: b.name }))
                          ]
                        }}
                      />
                    </InputWithIcon>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <InputWithIcon
                      icon={
                        <PackageCubeIcon size={18} />
                      }
                      label="Category"
                    >
                      <Select
                        value={formData.category_id}
                        onChange={(val) => setFormData({ ...formData, category_id: String(val) })}
                        placeholder="None"
                        leftIcon={
                          <PackageCubeIcon size={18} />
                        }
                        options={
                          formData.category_id
                            ? [
                                { value: formData.category_id, label: editingProduct?.category || 'Selected' }
                              ]
                            : []
                        }
                        async={{
                          url: '/catalogue/categories',
                          params: { limit: 10 },
                          transform: (res: any) => [
                            { value: '', label: 'None' },
                            ...(res?.data || []).map((c: any) => ({ value: String(c.id), label: c.name }))
                          ]
                        }}
                      />
                    </InputWithIcon>

                    <InputWithIcon
                      icon={
                        <PackageCubeIcon size={18} />
                      }
                      label="Group"
                    >
                      <Select
                        value={formData.group_id}
                        onChange={(val) => setFormData({ ...formData, group_id: String(val) })}
                        placeholder="None"
                        leftIcon={
                          <PackageCubeIcon size={18} />
                        }
                        options={
                          formData.group_id
                            ? [
                                { value: formData.group_id, label: editingProduct?.group || 'Selected' }
                              ]
                            : []
                        }
                        async={{
                          url: '/catalogue/groups',
                          params: { limit: 10 },
                          transform: (res: any) => [
                            { value: '', label: 'None' },
                            ...(res?.data || []).map((g: any) => ({ value: String(g.id), label: g.name }))
                          ]
                        }}
                      />
                    </InputWithIcon>
                  </div>

                  <InputWithIcon
                    icon={
                      <HashGlyphIcon size={18} />
                    }
                    label="Tags (comma separated)"
                  >
                    <input
                      type="text"
                      placeholder="e.g. new, popular, winter"
                      value={formData.tags}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      style={{ 
                        padding: '0.65rem 0.75rem', 
                        paddingLeft: '2.75rem',
                        border: '1px solid #d1d5db', 
                        borderRadius: '8px', 
                        fontSize: '0.9rem', 
                        outline: 'none',
                        width: '100%',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = 'var(--primary)';
                        e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#d1d5db';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </InputWithIcon>

                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <InputWithIcon
                        icon={
                          <PackageCubeIcon size={18} />
                        }
                        label="HSN Code"
                      >
                        <input
                          type="text"
                          placeholder="e.g. 85171200"
                          value={formData.hsn}
                          onChange={(e) => setFormData({ ...formData, hsn: e.target.value })}
                          style={{ 
                            padding: '0.65rem 0.75rem', 
                            paddingLeft: '2.75rem',
                            border: '1px solid #d1d5db', 
                            borderRadius: '8px', 
                            fontSize: '0.9rem', 
                            outline: 'none',
                            width: '100%',
                            transition: 'all 0.15s ease'
                          }}
                          onFocus={(e) => {
                            e.target.style.borderColor = 'var(--primary)';
                            e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor = '#d1d5db';
                            e.target.style.boxShadow = 'none';
                          }}
                        />
                      </InputWithIcon>
                    </div>
                  </div>
                </div>
    </>
  );
};
