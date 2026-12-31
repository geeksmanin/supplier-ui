import React from 'react';
import { Button, resolveMediaUrl as coreResolveMediaUrl } from '@geeksman/core-ui';
import { Search } from 'lucide-react';
import type { VendorListing } from '../../hooks/useVendorListings';

interface MobileProps {
  products: VendorListing[];
  searchVal: string;
  setSearchVal: (val: string) => void;
  loading: boolean;
  onAdd: () => void;
  onEdit: (id: number) => void;
}

const resolveMediaUrl = (url?: string) => {
  if (!url) return '/assets/pharmaceutical-placeholder-premium.png';
  return coreResolveMediaUrl(url);
};

export const VendorListingListMobile: React.FC<MobileProps> = ({
  products,
  searchVal,
  setSearchVal,
  loading,
  onAdd,
  onEdit,
}) => (
  <div style={{ padding: '1rem', fontFamily: 'sans-serif' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
      <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Product Catalogue</h2>
      <Button onClick={onAdd} variant="primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>+ Add</Button>
    </div>

    <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: '10px', padding: '0.5rem', border: '1px solid #e2e8f0', marginBottom: '1rem' }}>
      <Search size={16} color="#64748b" style={{ marginRight: '6px' }} />
      <input type="text" placeholder="Search..." value={searchVal} onChange={(e) => setSearchVal(e.target.value)} style={{ flex: 1, border: 'none', outline: 'none', fontSize: '0.85rem' }} />
    </div>

    {loading ? (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {[1, 2, 3].map((idx) => (
          <div key={idx} className="animate-pulse" style={{ height: '100px', backgroundColor: '#e2e8f0', borderRadius: '12px' }} />
        ))}
      </div>
    ) : products.length === 0 ? (
      <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748b' }}>No products found.</div>
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {products.map((p) => (
          <div key={p.id} style={{ display: 'flex', gap: '10px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px' }}>
            <img src={resolveMediaUrl(p.media_paths?.[0] || p.variants?.[0]?.media_paths?.[0])} alt={p.name} style={{ width: '80px', height: '80px', objectFit: 'contain', borderRadius: '8px', backgroundColor: '#f8fafc' }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9rem', fontWeight: 700 }}>{p.name}</h4>
                <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>{p.category || 'No Category'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{p.variants?.length || 0} variant(s)</span>
                <Button onClick={() => onEdit(p.id)} variant="secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>Edit</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
