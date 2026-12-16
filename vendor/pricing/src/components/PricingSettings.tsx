import React, { useState, useEffect } from 'react';
import { apiClient, useToast, Button, Input, useRefreshOnVisible } from '@geeksman/core-ui';

export const PricingSettings: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [priceLevels, setPriceLevels] = useState('PriceA,PriceB,PriceC');
  const [fallbackToMaxBatchPrice, setFallbackToMaxBatchPrice] = useState(false);

  const fetchSettings = async () => {
    try {
      const res = await apiClient.get('/pricing/pricelists/settings');
      if (res.data?.data) {
        setPriceLevels(res.data.data.price_levels?.String || 'PriceA,PriceB,PriceC');
        setFallbackToMaxBatchPrice(!!res.data.data.fallback_to_max_batch_price?.Bool);
      }
    } catch (err) {
      console.error('Failed to fetch pricing settings:', err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Refresh data and dropdowns when the browser tab regains visibility.
  // User-entered filters and form state are never touched here.
  useRefreshOnVisible(() => {
    fetchSettings();
  });
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.put('/pricing/pricelists/settings', {
        price_levels: { String: priceLevels, Valid: true },
        fallback_to_max_batch_price: { Bool: fallbackToMaxBatchPrice, Valid: true }
      });
      showToast('Settings updated successfully', 'success');
    } catch (err) {
      console.error('Failed to update settings:', err);
      showToast('Failed to update settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: '#1e293b' }}>Global Pricing Settings</h1>
        <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0.25rem 0 0 0' }}>Configure default price levels and fallback behaviors</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '600px', backgroundColor: '#ffffff', padding: '2rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
            Price Levels (Comma-separated)
          </label>
          <Input 
            required
            value={priceLevels}
            onChange={(e) => setPriceLevels(e.target.value)}
            placeholder="e.g. PriceA,PriceB,PriceC"
          />
          <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem', display: 'block' }}>
            Define the active customer price tiers to map on rules and customer records.
          </span>
        </div>

        <div
          onClick={() => setFallbackToMaxBatchPrice(!fallbackToMaxBatchPrice)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '1rem',
            borderRadius: '12px',
            border: `1.5px solid ${fallbackToMaxBatchPrice ? '#2563eb' : '#e2e8f0'}`,
            backgroundColor: fallbackToMaxBatchPrice ? '#f8fafc' : '#ffffff',
            cursor: 'pointer',
            userSelect: 'none'
          }}
        >
          <div style={{ 
            width: '36px', 
            height: '20px', 
            borderRadius: '999px', 
            backgroundColor: fallbackToMaxBatchPrice ? '#2563eb' : '#d1d5db', 
            position: 'relative', 
            flexShrink: 0 
          }}>
            <div style={{ 
              width: '14px', 
              height: '14px', 
              borderRadius: '50%', 
              backgroundColor: '#fff', 
              position: 'absolute', 
              top: '3px', 
              left: fallbackToMaxBatchPrice ? '19px' : '3px',
              transition: 'left 0.15s ease'
            }} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1f2937' }}>
              Fallback to Maximum Batch Price
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
              If enabled, selecting an item without a specific batch resolves to the highest active batch price.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
};
