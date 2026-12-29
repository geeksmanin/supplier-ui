import { PackageCubeIcon, PlusCircleIcon, TagGlyphIcon, HashGlyphIcon, LayersGlyphIcon, RupeeGlyphIcon, CalendarGlyphIcon } from '@geeksman/core-ui';
import React from 'react';
import { ProductFormBasicSection } from './ProductFormBasicSection';
import { ProductFormPricingSection } from './ProductFormPricingSection';
import { ProductCreateTrackingSection } from './ProductCreateTrackingSection';
import { ProductCreateVariantsSection } from './ProductCreateVariantsSection';
import type { ProductListDesktopProps } from './ProductList.types';

export const ProductCreateForm: React.FC<ProductListDesktopProps & { createForm: any }> = (props) => {
  const {
    isCreateOpen, setIsCreateOpen, editingProduct,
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
    handleSubmit
  } = createForm;

  const sidebarStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    right: 0,
    width: hasVariants ? '1120px' : '520px',
    height: '100vh',
    backgroundColor: '#ffffff',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid #e5e7eb',
    animation: 'slideInRight 0.25s ease-out',
    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
  };

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 999
  };


  return (
    <>
      {isCreateOpen && (
        <>
          <div style={backdropStyles} onClick={() => setIsCreateOpen(false)} />
          <div style={sidebarStyles}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: '#f5f3ff',
                  color: '#6366f1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(99, 102, 241, 0.08)'
                }}>
                  <PackageCubeIcon size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#1f2937' }}>
                    {editingProduct ? 'Edit Product' : 'Create Product'}
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.15rem', display: 'inline-block' }}>
                    Add a new product to your inventory
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setIsCreateOpen(false)} 
                style={{ 
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#4b5563',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flex: 1, overflow: 'hidden', height: 'calc(100vh - 120px)' }}>
              
              {/* Left Column: Product Info */}
              <div style={{ 
                flex: 1, 
                padding: '1.5rem', 
                overflowY: 'auto', 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '1.25rem', 
                borderRight: hasVariants ? '1px solid #f3f4f6' : 'none'
              }}>
                <ProductFormBasicSection {...props} />
                <ProductFormPricingSection {...props} />
                <ProductCreateTrackingSection {...props} />

                {/* General Action Buttons when not in multi-column variants mode */}
                {!hasVariants && (
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid #e5e7eb' }}>
                    <button 
                      type="button" 
                      onClick={() => setIsCreateOpen(false)}
                      style={{
                        padding: '0.6rem 1.25rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        backgroundColor: '#ffffff',
                        color: '#374151',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                    >
                      Cancel
                    </button>
                    
                    <button 
                      type="submit"
                      style={{
                        padding: '0.6rem 1.25rem',
                        border: 'none',
                        borderRadius: '8px',
                        backgroundColor: '#2563eb',
                        color: '#ffffff',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        transition: 'all 0.15s ease',
                        boxShadow: '0 2px 6px rgba(37, 99, 235, 0.15)'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                    >
                      <PlusCircleIcon size={15} style={{ marginRight: '0.35rem' }} />
                      {editingProduct ? 'Save Product' : 'Create Product'}
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Variants Configuration */}
              <ProductCreateVariantsSection {...props} />
            </form>
          </div>
        </>
      )}
    </>
  );
};
