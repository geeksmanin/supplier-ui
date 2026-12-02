import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  apiClient, 
  useToast, 
  Button, 
  Input, 
  Select, 
  useMediaQuery 
} from '@geeksman/core-ui';

interface CatalogueVariant {
  id: number;
  productName: string;
  skuCode: string;
  barcode?: string;
  attributes: Record<string, string>;
  isBatchTrackingEnabled: boolean;
  isSerialTrackingEnabled: boolean;
}

export const ItemFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const [formData, setFormData] = useState({
    external_variant_id: '',
    external_source: 'catalogue',
    sku_code: '',
    barcode: '',
    is_batch_tracking_enabled: false,
    is_serial_tracking_enabled: false,
    is_expiry_enabled: false,
    status: 'active'
  });

  const [isDirty, setIsDirty] = useState(false);
  const [variantsList, setVariantsList] = useState<CatalogueVariant[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedVariantText, setSelectedVariantText] = useState('');

  // Fetch active products/variants from Catalogue on mount
  useEffect(() => {
    const fetchCatalogueVariants = async () => {
      try {
        const res = await apiClient.get('/catalogue/products', { params: { limit: 100 } });
        if (res.data?.data) {
          const flatVariants: CatalogueVariant[] = [];
          res.data.data.forEach((p: any) => {
            if (p.variants && p.variants.length > 0) {
              p.variants.forEach((v: any) => {
                const attrs = (v.attributes || []).reduce((acc: any, attr: any) => {
                  acc[attr.attribute_name || 'attribute'] = attr.value || '';
                  return acc;
                }, {});
                flatVariants.push({
                  id: v.id,
                  productName: p.name,
                  skuCode: v.sku_code || '',
                  barcode: v.barcodes?.[0] || '',
                  attributes: attrs,
                  isBatchTrackingEnabled: !!p.is_batch_tracking_enabled,
                  isSerialTrackingEnabled: !!p.is_serial_tracking_enabled
                });
              });
            } else {
              // Simple product acts as single variant
              flatVariants.push({
                id: p.id, // Fallback to product id
                productName: p.name,
                skuCode: p.sku_code || '',
                barcode: p.barcodes?.[0] || '',
                attributes: {},
                isBatchTrackingEnabled: !!p.is_batch_tracking_enabled,
                isSerialTrackingEnabled: !!p.is_serial_tracking_enabled
              });
            }
          });
          setVariantsList(flatVariants);
        }
      } catch (err) {
        console.error('Failed to fetch catalogue variants', err);
      }
    };
    fetchCatalogueVariants();
  }, []);

  // Filtered variants based on search
  const filteredVariants = useMemo(() => {
    if (!searchQuery) return variantsList.slice(0, 10);
    const q = searchQuery.toLowerCase();
    return variantsList.filter(v => 
      v.productName.toLowerCase().includes(q) || 
      v.skuCode.toLowerCase().includes(q) ||
      Object.values(v.attributes).some(val => val.toLowerCase().includes(q))
    ).slice(0, 10);
  }, [variantsList, searchQuery]);

  // Dirty form beforeunload listener
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  const handleChange = (fields: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...fields }));
    setIsDirty(true);
  };

  const handleSelectVariant = (v: CatalogueVariant) => {
    const attrsStr = Object.entries(v.attributes).map(([key, val]) => `${key}: ${val}`).join(', ');
    const displayLabel = `${v.productName} ${attrsStr ? `(${attrsStr})` : ''} [${v.skuCode || 'No SKU'}]`;
    
    setSelectedVariantText(displayLabel);
    setSearchQuery(displayLabel);
    setShowDropdown(false);
    
    setFormData(prev => ({
      ...prev,
      external_variant_id: String(v.id),
      sku_code: v.skuCode,
      barcode: v.barcode || '',
      is_batch_tracking_enabled: v.isBatchTrackingEnabled,
      is_serial_tracking_enabled: v.isSerialTrackingEnabled
    }));
    setIsDirty(true);
  };

  const handleCancel = () => {
    if (isDirty && !window.confirm('Discard all unsaved changes?')) {
      return;
    }
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.delete('highlightedId');
    const searchString = currentParams.toString();
    navigate(`/inventory-items${searchString ? '?' + searchString : ''}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.external_variant_id) {
      showToast('Please select a catalogue variant to register', 'error');
      return;
    }

    const payload = {
      external_variant_id: parseInt(formData.external_variant_id),
      external_source: formData.external_source,
      sku_code: formData.sku_code || null,
      barcode: formData.barcode || null,
      is_batch_tracking_enabled: formData.is_batch_tracking_enabled,
      is_serial_tracking_enabled: formData.is_serial_tracking_enabled,
      is_expiry_enabled: formData.is_expiry_enabled,
      status: formData.status
    };

    try {
      await apiClient.post('/inventory/items', payload);
      showToast('Inventory item registered successfully', 'success');
      setIsDirty(false);
      
      const currentParams = new URLSearchParams(window.location.search);
      currentParams.set('highlightedId', formData.external_variant_id);
      navigate(`/inventory-items?${currentParams.toString()}`);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to register inventory item', 'error');
    }
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '0.375rem',
    textAlign: 'left'
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '6rem' }}>
      
      {/* Sticky top action bar for desktop */}
      {isDesktop && (
        <div style={{
          position: 'sticky',
          top: 0,
          backgroundColor: '#ffffff',
          zIndex: 50,
          margin: '-2rem -2rem 2rem -2rem',
          padding: '1rem 2rem',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)'
        }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: '#6b7280', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
              <span style={{ cursor: 'pointer' }} onClick={handleCancel}>Inventory</span>
              <span>/</span>
              <span>Items</span>
              <span>/</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>Register Item</span>
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0.25rem 0 0 0', color: '#0f172a' }}>
              Register Inventory Item
            </h2>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={handleCancel}>Cancel</Button>
            <Button variant="primary" onClick={handleSubmit}>Register</Button>
          </div>
        </div>
      )}

      {/* Mobile Title */}
      {!isDesktop && (
        <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
            Register Inventory Item
          </h2>
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>Configure item tracking profile</p>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: isDesktop ? '1fr 1fr' : '1fr', gap: '2rem' }}>
        
        {/* Card 1: Variant Linkage */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem', marginBottom: '1.25rem', color: '#1e293b', textAlign: 'left' }}>
            Catalogue Variant Linkage
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'relative' }}>
            <div>
              <label style={labelStyle}>Select Variant / Product <span style={{ color: '#ef4444' }}>*</span></label>
              <div style={{ position: 'relative' }}>
                <Input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  placeholder="Type name or SKU to search variants..."
                />
                {showDropdown && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    zIndex: 100,
                    maxHeight: '220px',
                    overflowY: 'auto',
                    marginTop: '4px'
                  }}>
                    {filteredVariants.length === 0 ? (
                      <div style={{ padding: '0.75rem', fontSize: '0.85rem', color: '#64748b', textAlign: 'center' }}>
                        No matching variants found.
                      </div>
                    ) : (
                      filteredVariants.map(v => {
                        const attrsStr = Object.entries(v.attributes).map(([key, val]) => `${key}: ${val}`).join(', ');
                        return (
                          <div
                            key={v.id}
                            onClick={() => handleSelectVariant(v)}
                            style={{
                              padding: '0.65rem 0.85rem',
                              cursor: 'pointer',
                              borderBottom: '1px solid #f1f5f9',
                              textAlign: 'left',
                              fontSize: '0.85rem',
                              transition: 'background-color 0.15s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                          >
                            <div style={{ fontWeight: 600, color: '#0f172a' }}>{v.productName}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', marginTop: '0.15rem' }}>
                              <span>{attrsStr || 'Simple Product'}</span>
                              <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{v.skuCode || 'No SKU'}</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label style={labelStyle}>Source System</label>
              <Input
                value={formData.external_source}
                onChange={(e) => handleChange({ external_source: e.target.value })}
                placeholder="e.g. catalogue"
                required
                disabled
              />
            </div>
          </div>
        </div>

        {/* Card 2: Tracking Configuration */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem', marginBottom: '1.25rem', color: '#1e293b', textAlign: 'left' }}>
            Tracking & Identification Details
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={labelStyle}>SKU Code</label>
              <Input
                value={formData.sku_code}
                onChange={(e) => handleChange({ sku_code: e.target.value })}
                placeholder="e.g. SKU-BOX-101"
              />
            </div>

            <div>
              <label style={labelStyle}>Barcode</label>
              <Input
                value={formData.barcode}
                onChange={(e) => handleChange({ barcode: e.target.value })}
                placeholder="e.g. 123456789"
              />
            </div>

            <div>
              <label style={labelStyle}>Tracking Capabilities</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formData.is_batch_tracking_enabled} onChange={(e) => handleChange({ is_batch_tracking_enabled: e.target.checked })} />
                  Enable Batch Tracking
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formData.is_serial_tracking_enabled} onChange={(e) => handleChange({ is_serial_tracking_enabled: e.target.checked })} />
                  Enable Serial Tracking
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formData.is_expiry_enabled} onChange={(e) => handleChange({ is_expiry_enabled: e.target.checked })} />
                  Enable Expiry Control
                </label>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Status</label>
              <Select
                value={formData.status}
                onChange={(val) => handleChange({ status: String(val) })}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' }
                ]}
              />
            </div>
          </div>
        </div>
      </form>

      {/* Sticky Bottom Actions Bar for Mobile Viewports */}
      {!isDesktop && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '1rem 1.5rem',
          display: 'flex',
          gap: '1rem',
          zIndex: 40,
          boxShadow: '0 -4px 10px rgba(0, 0, 0, 0.05)'
        }}>
          <Button variant="secondary" onClick={handleCancel} style={{ flex: 1 }}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} style={{ flex: 1 }}>Register</Button>
        </div>
      )}
    </div>
  );
};
