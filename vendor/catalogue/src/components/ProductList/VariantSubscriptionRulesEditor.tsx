import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { ResourceRuleConfig, SubscriptionRuleConfig } from './ProductFormPage';

interface VariantSubscriptionRulesEditorProps {
  variantName: string;
  rule: SubscriptionRuleConfig;
  onChange: (rule: SubscriptionRuleConfig) => void;
  isMobile?: boolean;
}

export const VariantSubscriptionRulesEditor: React.FC<VariantSubscriptionRulesEditorProps> = ({
  variantName,
  rule,
  onChange,
  isMobile = false,
}) => {
  const resourceRules = rule.resourceRules || (rule as any).resource_rules || [];

  const handleUpdateBaseRenewal = (val: number) => {
    onChange({
      ...rule,
      base_renewal_price: val,
    });
  };

  const handleUpdateInterval = (val: 'ANNUAL' | 'MONTHLY') => {
    onChange({
      ...rule,
      billing_interval: val,
    });
  };

  const handleUpdateResourceRule = (idx: number, patch: Partial<ResourceRuleConfig>) => {
    const updated = [...resourceRules];
    updated[idx] = { ...updated[idx], ...patch };
    onChange({
      ...rule,
      resourceRules: updated,
    });
  };

  const handleAddResourceRule = () => {
    const availableTypes: Array<'USER' | 'COMPANY' | 'BRANCH'> = ['USER', 'COMPANY', 'BRANCH'];
    const usedTypes = new Set(resourceRules.map(r => r.resource_type));
    const nextType = availableTypes.find(t => !usedTypes.has(t)) || 'USER';
    const defaultNames: Record<string, string> = {
      USER: 'Users',
      COMPANY: 'Companies',
      BRANCH: 'Branches',
    };

    const newRule: ResourceRuleConfig = {
      resource_type: nextType,
      display_name: defaultNames[nextType] || nextType,
      included_quantity: 1,
      max_allowed: 25,
      can_extend: true,
      addon_purchase_rate: 3000,
      addon_renewal_rate: 1000,
    };
    onChange({
      ...rule,
      resourceRules: [...resourceRules, newRule],
    });
  };

  const handleRemoveResourceRule = (idx: number) => {
    onChange({
      ...rule,
      resourceRules: resourceRules.filter((_, i) => i !== idx),
    });
  };

  const handleApplyMargPreset = () => {
    onChange({
      billing_interval: 'ANNUAL',
      base_renewal_price: rule.base_renewal_price || 5000,
      resourceRules: [
        {
          resource_type: 'USER',
          display_name: 'Users',
          included_quantity: 2,
          max_allowed: 25,
          can_extend: true,
          addon_purchase_rate: 3000,
          addon_renewal_rate: 1000,
        },
        {
          resource_type: 'COMPANY',
          display_name: 'Companies',
          included_quantity: 2,
          max_allowed: 25,
          can_extend: true,
          addon_purchase_rate: 3000,
          addon_renewal_rate: 1000,
        },
      ],
    });
  };

  const inputStyle: React.CSSProperties = {
    padding: '0.25rem 0.5rem',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.78rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    height: '30px',
    backgroundColor: '#ffffff',
  };

  return (
    <div
      style={{
        backgroundColor: '#f8fafc',
        border: '1px solid #cbd5e1',
        borderRadius: '8px',
        padding: isMobile ? '0.75rem' : '1rem',
        marginTop: '0.5rem',
        marginBottom: '0.5rem',
      }}
    >
      {/* Title Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #e2e8f0',
          paddingBottom: '0.5rem',
          marginBottom: '0.75rem',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
            ⚙ Subscription &amp; Quota Rules:
          </span>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              backgroundColor: '#e0e7ff',
              color: '#3730a3',
              padding: '0.15rem 0.5rem',
              borderRadius: '9999px',
            }}
          >
            {variantName || 'Edition'}
          </span>
        </div>

        <Button
          type="button"
          variant="secondary"
          onClick={handleApplyMargPreset}
          style={{
            fontSize: '0.72rem',
            padding: '0.2rem 0.6rem',
            height: '26px',
            borderColor: '#6366f1',
            color: '#4f46e5',
          }}
        >
          ⚡ Load Marg Quotas (Users &amp; Companies)
        </Button>
      </div>

      {/* Base Renewal & Billing Interval */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '0.75rem',
          marginBottom: '1rem',
          backgroundColor: '#ffffff',
          padding: '0.75rem',
          borderRadius: '6px',
          border: '1px solid #e2e8f0',
        }}
      >
        <div>
          <label
            style={{
              display: 'block',
              fontSize: '0.72rem',
              fontWeight: 600,
              color: '#475569',
              marginBottom: '0.2rem',
            }}
          >
            Annual Renewal Base Price (₹) *
          </label>
          <input
            type="number"
            placeholder="e.g. 5000"
            value={rule.base_renewal_price ?? ''}
            onChange={(e) => handleUpdateBaseRenewal(parseFloat(e.target.value) || 0)}
            style={inputStyle}
          />
        </div>

        <div>
          <label
            style={{
              display: 'block',
              fontSize: '0.72rem',
              fontWeight: 600,
              color: '#475569',
              marginBottom: '0.2rem',
            }}
          >
            Billing Interval
          </label>
          <Select
            style={{ height: '30px', fontSize: '0.78rem' }}
            value={rule.billing_interval || 'ANNUAL'}
            onChange={(val) => handleUpdateInterval(String(val) as 'ANNUAL' | 'MONTHLY')}
            options={[
              { value: 'ANNUAL', label: 'Annual (1 Year)' },
              { value: 'MONTHLY', label: 'Monthly (1 Month)' },
            ]}
          />
        </div>
      </div>

      {/* Resource Rules Table */}
      <div style={{ marginTop: '0.5rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.5rem',
          }}
        >
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>
            Resource Entitlements &amp; Dual-Rate Add-ons
          </span>
          <Button
            type="button"
            onClick={handleAddResourceRule}
            style={{
              fontSize: '0.72rem',
              padding: '0.2rem 0.5rem',
              height: '26px',
              backgroundColor: '#3b82f6',
              color: '#ffffff',
              borderRadius: '4px',
            }}
          >
            + Add Resource Rule
          </Button>
        </div>

        {resourceRules.length === 0 ? (
          <div
            style={{
              padding: '0.75rem',
              textAlign: 'center',
              backgroundColor: '#ffffff',
              borderRadius: '6px',
              border: '1px dashed #cbd5e1',
              color: '#64748b',
              fontSize: '0.75rem',
            }}
          >
            No resource rules attached yet. Click <strong>+ Add Resource Rule</strong> or{' '}
            <strong>⚡ Load Marg Quotas</strong>.
          </div>
        ) : (
          <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '6px', backgroundColor: '#fff' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'left', fontWeight: 600 }}>Resource</th>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'left', fontWeight: 600 }}>Label</th>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'right', fontWeight: 600, width: '80px' }}>Bundled</th>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'right', fontWeight: 600, width: '80px' }}>Max Cap</th>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center', fontWeight: 600, width: '70px' }}>Extend?</th>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'right', fontWeight: 600, width: '110px' }}>
                    Extra Buy (₹)
                  </th>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'right', fontWeight: 600, width: '110px' }}>
                    Extra Renew (₹)
                  </th>
                  <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center', fontWeight: 600, width: '40px' }}></th>
                </tr>
              </thead>
              <tbody>
                {resourceRules.map((rr, rIdx) => (
                  <tr key={rIdx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.3rem 0.5rem' }}>
                      <Select
                        style={{ height: '28px', fontSize: '0.75rem', minWidth: '110px' }}
                        value={rr.resource_type}
                        onChange={(val) => {
                          const typeVal = String(val) as 'USER' | 'COMPANY' | 'BRANCH';
                          const defaultNames: Record<string, string> = {
                            USER: 'Users',
                            COMPANY: 'Companies',
                            BRANCH: 'Branches',
                          };
                          handleUpdateResourceRule(rIdx, {
                            resource_type: typeVal,
                            display_name: defaultNames[typeVal] || typeVal,
                          });
                        }}
                        options={[
                          { value: 'USER', label: 'USER (Seats)' },
                          { value: 'COMPANY', label: 'COMPANY (Entities)' },
                          { value: 'BRANCH', label: 'BRANCH (Locations)' },
                        ]}
                      />
                    </td>
                    <td style={{ padding: '0.3rem 0.5rem' }}>
                      <input
                        type="text"
                        value={rr.display_name}
                        onChange={(e) => handleUpdateResourceRule(rIdx, { display_name: e.target.value })}
                        style={{ ...inputStyle, height: '28px' }}
                        placeholder="e.g. Users"
                      />
                    </td>
                    <td style={{ padding: '0.3rem 0.5rem' }}>
                      <input
                        type="number"
                        min={0}
                        value={rr.included_quantity}
                        onChange={(e) =>
                          handleUpdateResourceRule(rIdx, { included_quantity: parseInt(e.target.value, 10) || 0 })
                        }
                        style={{ ...inputStyle, height: '28px', textAlign: 'right' }}
                      />
                    </td>
                    <td style={{ padding: '0.3rem 0.5rem' }}>
                      <input
                        type="number"
                        min={-1}
                        value={rr.max_allowed}
                        title="-1 for unlimited"
                        onChange={(e) =>
                          handleUpdateResourceRule(rIdx, { max_allowed: parseInt(e.target.value, 10) || 1 })
                        }
                        style={{ ...inputStyle, height: '28px', textAlign: 'right' }}
                      />
                    </td>
                    <td style={{ padding: '0.3rem 0.5rem', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={rr.can_extend}
                        onChange={(e) => handleUpdateResourceRule(rIdx, { can_extend: e.target.checked })}
                        style={{ cursor: 'pointer', accentColor: '#3b82f6', width: '14px', height: '14px' }}
                      />
                    </td>
                    <td style={{ padding: '0.3rem 0.5rem' }}>
                      <input
                        type="number"
                        min={0}
                        value={rr.addon_purchase_rate}
                        onChange={(e) =>
                          handleUpdateResourceRule(rIdx, { addon_purchase_rate: parseFloat(e.target.value) || 0 })
                        }
                        style={{ ...inputStyle, height: '28px', textAlign: 'right' }}
                        placeholder="3000"
                      />
                    </td>
                    <td style={{ padding: '0.3rem 0.5rem' }}>
                      <input
                        type="number"
                        min={0}
                        value={rr.addon_renewal_rate}
                        onChange={(e) =>
                          handleUpdateResourceRule(rIdx, { addon_renewal_rate: parseFloat(e.target.value) || 0 })
                        }
                        style={{ ...inputStyle, height: '28px', textAlign: 'right' }}
                        placeholder="1000"
                      />
                    </td>
                    <td style={{ padding: '0.3rem 0.5rem', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => handleRemoveResourceRule(rIdx)}
                        style={{
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          color: '#ef4444',
                          fontSize: '1rem',
                          fontWeight: 'bold',
                        }}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
