import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { VariantItem } from './VariantList';
import { Button, Select } from '@geeksman/core-ui';

interface VariantListMobileProps {
  variants: VariantItem[];
  loading: boolean;
  error: string;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedProduct?: string;
  setSelectedProduct?: (val: string) => void;
  selectedAttribute?: string;
  setSelectedAttribute?: (val: string) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalItems: number;
  onRefresh: () => void;
  onResetFilters?: () => void;
  onDeleteVariant: (id: string) => Promise<void>;
  productsList: { id: string; name: string }[];
  attributesList: any[];
  onCreateAttribute: (name: string, description: string, values: string[]) => Promise<void>;
  onUpdateAttribute: (id: number, name: string, description: string) => Promise<void>;
  onDeleteAttribute: (id: number) => Promise<void>;
  onCreateAttributeValue: (attributeId: number, value: string) => Promise<void>;
  onDeleteAttributeValue: (id: number) => Promise<void>;
  activeTab: 'variants' | 'attributes';
  setActiveTab: (tab: 'variants' | 'attributes') => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
}

export const VariantListMobile: React.FC<VariantListMobileProps> = ({
  variants,
  loading,
  searchQuery,
  setSearchQuery,
  selectedProduct = '',
  setSelectedProduct,
  selectedAttribute = '',
  setSelectedAttribute,
  pageSize,
  setPageSize,
  totalItems,
  onResetFilters,
  onDeleteVariant,
  productsList,
  attributesList,
  onCreateAttribute,
  onUpdateAttribute,
  onDeleteAttribute,
  onCreateAttributeValue,
  onDeleteAttributeValue,
  activeTab,
  setActiveTab,
}) => {
  const navigate = useNavigate();

  // Filter Drawer & Attribute Modal States
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showAttrModal, setShowAttrModal] = useState(false);
  const [editingAttrId, setEditingAttrId] = useState<number | null>(null);
  const [newAttrName, setNewAttrName] = useState('');
  const [newAttrDesc, setNewAttrDesc] = useState('');
  const [newAttrValues, setNewAttrValues] = useState('');
  const [newValueInput, setNewValueInput] = useState<Record<number, string>>({});

  const hasActiveFilters = Boolean(selectedProduct || selectedAttribute || searchQuery);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', paddingBottom: '5rem', position: 'relative' }}>
      {/* VARIANTS LIST VIEW */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#f8fafc', paddingTop: '0.25rem', paddingBottom: '0.5rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
                <svg style={{ position: 'absolute', left: '12px', width: '15px', height: '15px', color: '#94a3b8', pointerEvents: 'none' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search SKU or Variant Name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 2.25rem 0.65rem 2.25rem',
                    borderRadius: '12px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.85rem',
                    outline: 'none',
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    boxSizing: 'border-box',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                  }}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    style={{ position: 'absolute', right: '10px', border: 'none', background: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.8rem', padding: 0 }}
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Filter Drawer Trigger Button */}
              <button
                onClick={() => setFiltersOpen(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  border: hasActiveFilters ? '1px solid #2563eb' : '1px solid #cbd5e1',
                  backgroundColor: hasActiveFilters ? '#eff6ff' : '#ffffff',
                  color: hasActiveFilters ? '#2563eb' : '#475569',
                  cursor: 'pointer',
                  flexShrink: 0,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                  position: 'relative',
                }}
                title="Filter Options"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                {hasActiveFilters && (
                  <span style={{ position: 'absolute', top: '6px', right: '6px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2563eb' }} />
                )}
              </button>
            </div>

            {/* Counter & Clear Filters Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
              <span>Showing {variants.length} of {totalItems || variants.length} Variants</span>
              {hasActiveFilters && (
                <span style={{ color: '#2563eb', cursor: 'pointer' }} onClick={() => {
                  if (onResetFilters) {
                    onResetFilters();
                  } else {
                    setSearchQuery('');
                    if (setSelectedProduct) setSelectedProduct('');
                    if (setSelectedAttribute) setSelectedAttribute('');
                  }
                }}>Clear Filters</span>
              )}
            </div>
          </div>

          {/* Filter Bottom Sheet Drawer */}
          {filtersOpen && (
            <>
              <div
                style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', zIndex: 1000 }}
                onClick={() => setFiltersOpen(false)}
              />
              <div
                style={{
                  position: 'fixed',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: '#ffffff',
                  borderRadius: '24px 24px 0 0',
                  padding: '1.5rem',
                  zIndex: 1001,
                  boxShadow: '0 -10px 40px rgba(0,0,0,0.2)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  maxHeight: '80vh',
                  overflowY: 'auto',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>Filter Variants</h3>
                  <button onClick={() => setFiltersOpen(false)} style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}>✕</button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {setSelectedProduct && (
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>Product</label>
                      <Select
                        value={selectedProduct}
                        onChange={(val) => setSelectedProduct(String(val))}
                        placeholder="All Products"
                        options={[
                          { value: '', label: 'All Products' },
                          ...productsList.map(p => ({ value: p.id, label: p.name }))
                        ]}
                      />
                    </div>
                  )}

                  {setSelectedAttribute && (
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>Attribute</label>
                      <Select
                        value={selectedAttribute}
                        onChange={(val) => setSelectedAttribute(String(val))}
                        placeholder="All Attributes"
                        options={[
                          { value: '', label: 'All Attributes' },
                          ...attributesList.map(a => ({ value: String(a.id), label: a.name }))
                        ]}
                      />
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <Button variant="ghost" onClick={() => {
                    if (onResetFilters) {
                      onResetFilters();
                    } else {
                      setSearchQuery('');
                      if (setSelectedProduct) setSelectedProduct('');
                      if (setSelectedAttribute) setSelectedAttribute('');
                    }
                    setFiltersOpen(false);
                  }} style={{ flex: 1 }}>
                    Reset
                  </Button>
                  <Button onClick={() => setFiltersOpen(false)} style={{ flex: 1, backgroundColor: '#2563eb', color: '#ffffff' }}>
                    Apply Filters
                  </Button>
                </div>
              </div>
            </>
          )}

          {loading && <div style={{ textAlign: 'center', padding: '1rem', color: '#64748b' }}>Loading variants...</div>}

          {/* Variants Card List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {variants.map((v) => (
              <div
                key={v.id}
                onClick={() => navigate(`/variants/${v.id}${window.location.search}`)}
                style={{
                  padding: '1rem',
                  backgroundColor: '#ffffff',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                  <span style={{ fontWeight: 800, fontFamily: 'monospace', color: '#2563eb', fontSize: '0.85rem' }}>
                    {v.sku || '-'}
                  </span>
                  <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a' }}>
                    {v.salePrice ? `₹${Number(v.salePrice).toLocaleString('en-IN')}` : '-'}
                  </span>
                </div>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    marginBottom: (v.attributes && v.attributes.length > 0) || (v.barcodes && v.barcodes.length > 0) ? '0.4rem' : 0,
                    color: '#0f172a',
                    lineHeight: 1.4,
                  }}
                >
                  {v.name}
                </div>

                {v.barcodes && v.barcodes.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginBottom: (v.attributes && v.attributes.length > 0) ? '0.4rem' : 0 }}>
                    {v.barcodes.map((code, bIdx) => (
                      <span
                        key={bIdx}
                        style={{
                          fontSize: '0.7rem',
                          fontFamily: 'monospace',
                          padding: '0.1rem 0.4rem',
                          backgroundColor: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '4px',
                          color: '#475569',
                        }}
                      >
                        🏷️ {code}
                      </span>
                    ))}
                  </div>
                )}

                {v.attributes && v.attributes.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                    {(v.attributes || []).map((attr) => (
                      <span
                        key={attr.attributeId}
                        style={{
                          fontSize: '0.72rem',
                          padding: '0.15rem 0.45rem',
                          backgroundColor: '#f1f5f9',
                          borderRadius: '6px',
                          color: '#334155',
                          fontWeight: 500,
                        }}
                      >
                        <strong>{attr.attributeName}:</strong> {attr.value}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Load More Button */}
          {Boolean(totalItems && variants.length < totalItems) && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
              <Button
                variant="secondary"
                onClick={() => setPageSize((pageSize || variants.length || 10) + 20)}
                style={{ width: '100%', height: '42px', borderRadius: '12px', fontWeight: 600 }}
              >
                Load More Variants ({totalItems ? totalItems - variants.length : 0} remaining)
              </Button>
            </div>
          )}

      {/* Floating Action Button (FAB) for Variant Creation */}
      <button
        onClick={() => navigate(`/variants/new${window.location.search}`)}
        style={{
          position: 'fixed',
          bottom: '84px',
          right: '20px',
          width: '56px',
          height: '56px',
          borderRadius: '28px',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          border: 'none',
          fontSize: '1.75rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 20px -4px rgba(37, 99, 235, 0.45)',
          cursor: 'pointer',
          zIndex: 100,
          transition: 'transform 0.15s ease',
        }}
        title="Add New Variant"
      >
        +
      </button>
    </div>
  );
};
