import React, { useState, useEffect } from 'react';
import { apiClient, useToast, Button, Input, Select } from '@geeksman/core-ui';

interface RuleCreateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  revisionId: number;
  editingRule?: any;
}

export const RuleCreateDrawer: React.FC<RuleCreateDrawerProps> = ({
  isOpen,
  onClose,
  onSuccess,
  revisionId,
  editingRule
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  // Form states
  const [variantId, setVariantId] = useState('');
  const [priceLevel, setPriceLevel] = useState('PriceA');
  const [priceType, setPriceType] = useState('FIXED');
  const [unitPrice, setUnitPrice] = useState(0);
  const [markupPercent, setMarkupPercent] = useState(0);
  const [minQty, setMinQty] = useState(0);
  const [maxQty, setMaxQty] = useState(0);
  const [sequence, setSequence] = useState(0);

  // Options
  const [variantsList, setVariantsList] = useState<any[]>([]);
  const [priceLevelsList, setPriceLevelsList] = useState<string[]>(['PriceA', 'PriceB', 'PriceC']);

  const fetchVariants = async () => {
    try {
      const res = await apiClient.get('/catalogue/variants', { params: { limit: 100 } });
      if (res.data?.data) {
        setVariantsList(res.data.data.map((v: any) => ({
          value: String(v.id),
          label: `${v.name} (${v.sku_code || 'No SKU'})`
        })));
      }
    } catch (err) {
      console.error('Failed to load variants:', err);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await apiClient.get('/pricing/pricelists/settings');
      if (res.data?.data?.price_levels?.String) {
        const levels = res.data.data.price_levels.String.split(',').map((s: string) => s.trim()).filter(Boolean);
        if (levels.length > 0) {
          setPriceLevelsList(levels);
        }
      }
    } catch (err) {
      console.error('Failed to fetch pricing settings:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchVariants();
      fetchSettings();

      if (editingRule) {
        setVariantId(String(editingRule.product_variant_id?.Int64 || ''));
        setPriceLevel(editingRule.price_level?.String || 'PriceA');
        setPriceType(editingRule.price_type || 'FIXED');
        setUnitPrice(editingRule.unit_price?.Float64 || 0);
        setMarkupPercent(editingRule.markup_percent?.Float64 || 0);
        setMinQty(editingRule.min_quantity?.Float64 || 0);
        setMaxQty(editingRule.max_quantity?.Float64 || 0);
        setSequence(editingRule.sequence || 0);
      } else {
        setVariantId('');
        setPriceLevel('PriceA');
        setPriceType('FIXED');
        setUnitPrice(0);
        setMarkupPercent(0);
        setMinQty(0);
        setMaxQty(0);
        setSequence(0);
      }
    }
  }, [isOpen, editingRule]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variantId) {
      showToast({
        title: 'Validation Error',
        message: 'Please select a Variant',
        variant: 'warning'
      });
      return;
    }

    const payload = {
      pricelist_revision_id: revisionId,
      product_variant_id: { Int64: Number(variantId), Valid: true },
      price_level: { String: priceLevel, Valid: true },
      price_type: priceType,
      unit_price: { Float64: unitPrice, Valid: true },
      markup_percent: { Float64: markupPercent, Valid: true },
      min_quantity: minQty > 0 ? { Float64: minQty, Valid: true } : null,
      max_quantity: maxQty > 0 ? { Float64: maxQty, Valid: true } : null,
      sequence: Number(sequence) || 0
    };

    setLoading(true);
    try {
      if (editingRule) {
        await apiClient.put(`/pricing/pricelists/rules/${editingRule.id}`, payload);
        showToast('Pricing rule updated successfully', 'success');
      } else {
        await apiClient.post('/pricing/pricelists/rules', payload);
        showToast('Pricing rule created successfully', 'success');
      }
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      showToast('Failed to save pricing rule', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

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
              {editingRule ? 'Edit Pricing Rule' : 'Create Pricing Rule'}
            </h3>
            <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.72rem', color: '#6b7280' }}>
              Set custom price levels, markups, and thresholds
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
          <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4b5563', marginBottom: '0.35rem' }}>Variant</label>
              <Select
                value={variantId}
                onChange={(val) => setVariantId(val as string)}
                options={variantsList}
                placeholder="Search and Select Variant"
                disabled={!!editingRule}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4b5563', marginBottom: '0.35rem' }}>Price Level</label>
                <Select
                  value={priceLevel}
                  onChange={(val) => setPriceLevel(val as string)}
                  options={priceLevelsList.map(level => ({ value: level, label: level }))}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4b5563', marginBottom: '0.35rem' }}>Price Type</label>
                <Select
                  value={priceType}
                  onChange={(val) => setPriceType(val as string)}
                  options={[
                    { value: 'FIXED', label: 'Fixed Price' },
                    { value: 'MARKUP', label: 'Markup cost' }
                  ]}
                />
              </div>
            </div>

            {priceType === 'FIXED' ? (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4b5563', marginBottom: '0.35rem' }}>Unit Price ($)</label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
                />
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4b5563', marginBottom: '0.35rem' }}>Markup Percent (%)</label>
                <Input
                  type="number"
                  step="0.1"
                  required
                  value={markupPercent}
                  onChange={(e) => setMarkupPercent(parseFloat(e.target.value) || 0)}
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4b5563', marginBottom: '0.35rem' }}>Min Qty</label>
                <Input
                  type="number"
                  value={minQty}
                  onChange={(e) => setMinQty(parseFloat(e.target.value) || 0)}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4b5563', marginBottom: '0.35rem' }}>Max Qty</label>
                <Input
                  type="number"
                  value={maxQty}
                  onChange={(e) => setMaxQty(parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#4b5563', marginBottom: '0.35rem' }}>Priority / Sequence</label>
              <Input
                type="number"
                value={sequence}
                onChange={(e) => setSequence(parseInt(e.target.value) || 0)}
              />
            </div>

          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', padding: '1rem 1.5rem', borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Rule'}</Button>
          </div>
        </form>
      </div>
    </>
  );
};
