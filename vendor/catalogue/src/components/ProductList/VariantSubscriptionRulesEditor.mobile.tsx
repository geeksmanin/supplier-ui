import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { VariantSubscriptionRulesEditorViewProps } from './VariantSubscriptionRulesEditor.types';

const inputStyle: React.CSSProperties = {
  padding: '0.3rem 0.5rem',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  fontSize: '0.8rem',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  height: '32px',
  backgroundColor: '#ffffff',
};

export const VariantSubscriptionRulesEditorMobile: React.FC<VariantSubscriptionRulesEditorViewProps> = ({
  variantName,
  rule,
  resourceRules,
  onUpdateBaseRenewal,
  onUpdateInterval,
  onUpdateResourceRule,
  onAddResourceRule,
  onRemoveResourceRule,
  onApplyMargPreset,
}) => {
  return (
    <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0.75rem', marginTop: '0.5rem', marginBottom: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>⚙ Quotas:</span>
          <span style={{ fontSize: '0.72rem', fontWeight: 600, backgroundColor: '#e0e7ff', color: '#3730a3', padding: '0.15rem 0.45rem', borderRadius: '9999px' }}>
            {variantName || 'Edition'}
          </span>
        </div>
        <Button type="button" variant="secondary" onClick={onApplyMargPreset} style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', height: '28px', borderColor: '#6366f1', color: '#4f46e5' }}>
          ⚡ Load Marg Quotas
        </Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>
            Annual Renewal Base Price (₹) *
          </label>
          <input type="number" placeholder="e.g. 5000" value={rule.base_renewal_price ?? ''} onChange={(e) => onUpdateBaseRenewal(parseFloat(e.target.value) || 0)} style={inputStyle} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>
            Billing Interval
          </label>
          <Select
            style={{ height: '32px', fontSize: '0.8rem' }}
            value={rule.billing_interval || 'ANNUAL'}
            onChange={(val) => onUpdateInterval(String(val) as 'ANNUAL' | 'MONTHLY')}
            options={[
              { value: 'ANNUAL', label: 'Annual (1 Year)' },
              { value: 'MONTHLY', label: 'Monthly (1 Month)' },
            ]}
          />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>Resource Entitlements</span>
        <Button type="button" onClick={onAddResourceRule} style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', height: '28px', backgroundColor: '#3b82f6', color: '#ffffff', borderRadius: '4px' }}>
          + Add Rule
        </Button>
      </div>

      {resourceRules.length === 0 ? (
        <div style={{ padding: '0.75rem', textAlign: 'center', backgroundColor: '#ffffff', borderRadius: '6px', border: '1px dashed #cbd5e1', color: '#64748b', fontSize: '0.75rem' }}>
          No resource rules attached yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {resourceRules.map((rr, rIdx) => (
            <div key={`${rr.resource_type}-${rIdx}`} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.65rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <Select
                  style={{ height: '30px', fontSize: '0.78rem', flex: 1 }}
                  value={rr.resource_type}
                  onChange={(val) => {
                    const typeVal = String(val) as 'USER' | 'COMPANY' | 'BRANCH';
                    const defaultNames: Record<string, string> = { USER: 'Users', COMPANY: 'Companies', BRANCH: 'Branches' };
                    onUpdateResourceRule(rIdx, { resource_type: typeVal, display_name: defaultNames[typeVal] || typeVal });
                  }}
                  options={[
                    { value: 'USER', label: 'USER (Seats)' },
                    { value: 'COMPANY', label: 'COMPANY (Entities)' },
                    { value: 'BRANCH', label: 'BRANCH (Locations)' },
                  ]}
                />
                <button type="button" onClick={() => onRemoveResourceRule(rIdx)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '1.1rem', fontWeight: 'bold' }}>×</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <input type="text" value={rr.display_name} onChange={(e) => onUpdateResourceRule(rIdx, { display_name: e.target.value })} style={inputStyle} placeholder="Label" />
                <input type="number" min={0} value={rr.included_quantity} onChange={(e) => onUpdateResourceRule(rIdx, { included_quantity: parseInt(e.target.value, 10) || 0 })} style={inputStyle} placeholder="Bundled" />
                <input type="number" min={-1} value={rr.max_allowed} onChange={(e) => onUpdateResourceRule(rIdx, { max_allowed: parseInt(e.target.value, 10) || 1 })} style={inputStyle} placeholder="Max Cap" />
                <input type="number" min={0} value={rr.addon_purchase_rate} onChange={(e) => onUpdateResourceRule(rIdx, { addon_purchase_rate: parseFloat(e.target.value) || 0 })} style={inputStyle} placeholder="Extra Buy (₹)" />
                <input type="number" min={0} value={rr.addon_renewal_rate} onChange={(e) => onUpdateResourceRule(rIdx, { addon_renewal_rate: parseFloat(e.target.value) || 0 })} style={inputStyle} placeholder="Extra Renew (₹)" />
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: '#334155' }}>
                  <input type="checkbox" checked={rr.can_extend} onChange={(e) => onUpdateResourceRule(rIdx, { can_extend: e.target.checked })} />
                  Extendable
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
