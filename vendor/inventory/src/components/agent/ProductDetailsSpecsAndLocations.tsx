import React from 'react';
import { Check, Copy } from 'lucide-react';
import type { AgentProductItem, AgentStockSettings } from '../../hooks/useInventoryAgent';

interface ProductDetailsSpecsAndLocationsProps {
  product: AgentProductItem;
  baseUnit: string;
  copiedSku: boolean;
  handleCopySku: () => void;
  itemLocations: any[];
  agentSettings?: AgentStockSettings;
  isOnlyDefaultLocationAllowed?: boolean;
}

export const ProductDetailsSpecsAndLocations: React.FC<ProductDetailsSpecsAndLocationsProps> = ({
  product,
  baseUnit,
  copiedSku,
  handleCopySku,
  itemLocations,
  agentSettings,
  isOnlyDefaultLocationAllowed,
}) => {
  const strictPolicy = Boolean(isOnlyDefaultLocationAllowed ?? agentSettings?.only_default_location_allowed);

  return (
    <>
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: 16, border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)' }}>
        <div style={{ padding: '12px 16px 8px', fontSize: 13, fontWeight: 700, color: '#111B21' }}>Item Specifications</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid #F1F5F9' }}>
          <span style={{ fontSize: 13, color: '#64748B' }}>SKU Code</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#111B21' }}>{product.sku_code || 'N/A'}</span>
            {product.sku_code && (
              <button type="button" onClick={handleCopySku} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: copiedSku ? '#008069' : '#94A3B8' }}>
                {copiedSku ? <Check size={14} /> : <Copy size={14} />}
              </button>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid #F1F5F9' }}>
          <span style={{ fontSize: 13, color: '#64748B' }}>Barcode</span>
          <span style={{ fontSize: 13, color: '#334155' }}>{product.barcode || 'N/A'}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid #F1F5F9' }}>
          <span style={{ fontSize: 13, color: '#64748B' }}>Base Unit</span>
          <span style={{ fontSize: 13, color: '#334155' }}>{baseUnit}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px' }}>
          <span style={{ fontSize: 13, color: '#64748B' }}>Batch Tracking</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: product.is_batch_tracking_enabled ? '#008069' : '#64748B' }}>
            {product.is_batch_tracking_enabled ? 'Active / Tracked' : 'Not Tracked'}
          </span>
        </div>
      </div>

      <div style={{ backgroundColor: '#FFFFFF', borderRadius: 16, border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)', padding: '14px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#111B21' }}>Assigned Storage Locations</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#008069', backgroundColor: '#E8F5E9', padding: '2px 8px', borderRadius: 10 }}>
            {itemLocations.length} Assigned
          </span>
        </div>
        {strictPolicy && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 8, fontSize: 12, color: '#1E40AF', fontWeight: 600, marginBottom: 10 }}>
            <span>🔒 Allotment Policy Enforced: Stock In &amp; Out for this item are restricted to these designated locations.</span>
          </div>
        )}
        {itemLocations.length === 0 ? (
          <div style={{ fontSize: 12, color: '#64748B', fontStyle: 'italic', padding: '6px 0' }}>
            {strictPolicy
              ? 'No dedicated storage room assigned. Under strict policy, stock is routed strictly to General Storage (Head Office Sellable Storage).'
              : 'No dedicated storage locations assigned yet. Defaults to general storage.'}
          </div>
        ) : (
          itemLocations.map((loc, idx) => (
            <div key={loc.id || idx} style={{ padding: '8px 0', borderBottom: idx === itemLocations.length - 1 ? 'none' : '1px solid #F1F5F9' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#111B21' }}>📍 {loc.location_name || loc.location_id}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#475569', backgroundColor: '#F1F5F9', padding: '1px 6px', borderRadius: 4 }}>{loc.slot_type}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 11 }}>
                {loc.is_default_putaway && <span style={{ color: '#008069', fontWeight: 600, backgroundColor: '#E8F5E9', padding: '1px 6px', borderRadius: 4 }}>⭐ Default Inward</span>}
                {loc.source_integration === 'A3PL_GROUP_NAME' && <span style={{ color: '#6B21A8', fontWeight: 600, backgroundColor: '#F3E8FF', padding: '1px 6px', borderRadius: 4 }}>Ajit Pharma A3PL</span>}
                <span style={{ color: '#64748B', marginLeft: 'auto' }}>Stock: <strong style={{ color: '#111B21' }}>{loc.current_stock ?? 0} {baseUnit}</strong></span>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
};
