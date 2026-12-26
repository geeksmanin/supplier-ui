import React from 'react';
import * as styles from './ProductFormPage.styles';
import { ProductFormAdvancedMobile } from './ProductFormAdvanced.mobile';
import { Button, Select, ImageUpload, Catalogue3DIcon, Subscription3DIcon, Pricing3DIcon, Orders3DIcon } from '@geeksman/core-ui';
import { ProductFormSectionsMobile } from './ProductFormSections.mobile';
import { ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormPageMobile: React.FC<ProductFormPageProps> = (props) => {
  const {
  isEdit,
  loading,
  formData,
  brandsList,
  categoriesList,
  groupsList,
  localAttributesList,
  activeAttributeIds,
  generatedVariants,
  hsnList,
  hasVariants,
  expandedVariantIdx,
  showAddAttributeInline,
  inlineAttrName,
  inlineAttrValues,
  setInlineAttrName,
  setInlineAttrValues,
  setShowAddAttributeInline,
  setHasVariants,
  setActiveAttributeIds,
  setBulkSelectedValues,
  bulkSelectedValues,
  setGeneratedVariants,
  setExpandedVariantIdx,
  handleChange,
  handleCancel,
  handleSubmit,
  handleAddAttributeInline,
  handleGenerateAndAddCombinations,
  handleClearAttributeSelections,
  handleClearAllVariants,
  pendingCombinationCount,
  onAddBrandClick,
  onAddCategoryClick,
  onAddGroupClick,
  onAddHsnClick,
} = props;
  const inputStyle: React.CSSProperties = {
    padding: '0.4rem 0.6rem',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.85rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    height: '38px',
    transition: 'all 0.15s ease',
    backgroundColor: '#ffffff',
  };

  const inlineFieldRowStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '4px',
    width: '100%',
  };

  const inlineLabelStyle: React.CSSProperties = {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#475569',
    textAlign: 'left',
  };

  const inlineInputWrapperStyle: React.CSSProperties = {
    width: '100%',
  };

  const checkboxFieldRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    height: '38px',
  };

  const checkboxInputStyle: React.CSSProperties = {
    width: '14px',
    height: '14px',
    cursor: 'pointer',
  };

  const checkboxLabelStyle: React.CSSProperties = {
    fontSize: '0.78rem',
    fontWeight: 600,
    color: '#334155',
    cursor: 'pointer',
    userSelect: 'none',
  };

  if (loading) {
    return (
      <div style={styles.mobStyle70}>
        <style>{`
          @keyframes pfp-mb-shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
          .pfp-mb-skeleton-shimmer {
            background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
            background-size: 200% 100%;
            animation: pfp-mb-shimmer 1.5s infinite;
            border-radius: 6px;
          }
        `}</style>
        <div style={styles.mobStyle71}>
          <div className="pfp-mb-skeleton-shimmer" style={styles.mobStyle72} />
          <div className="pfp-mb-skeleton-shimmer" style={styles.mobStyle73} />
          <div className="pfp-mb-skeleton-shimmer" style={styles.mobStyle74} />
          <div className="pfp-mb-skeleton-shimmer" style={styles.mobStyle75} />
          <div className="pfp-mb-skeleton-shimmer" style={styles.mobStyle76} />
        </div>
      </div>
    );
  }

  return (
    <div style={styles.mobStyle77}>
      
      {/* Mobile top action bar (read-only header) */}
      <div style={styles.mobStyle78}>
        <div style={styles.mobStyle79}>
          Catalogue / Products / <span style={styles.mobStyle80}>{isEdit ? 'Edit' : 'New'}</span>
        </div>
        <h2 style={styles.mobStyle81}>
          {isEdit ? 'Edit Product' : 'Create Product'}
        </h2>
      </div>

      {/* Scrollable form content container */}
      <div style={styles.mobStyle82}>
        
        <ProductFormSectionsMobile {...props} />
        <ProductFormAdvancedMobile {...props} />
      <div style={styles.mobStyle129}>
        <Button variant="secondary" onClick={handleCancel} style={styles.mobStyle130}>Cancel</Button>
        <Button variant="primary" onClick={handleSubmit} style={styles.mobStyle131}>Save Product</Button>
      </div>
    </div>
    </div>
  );
};
