import React from 'react';
import { Button, Select, SelectOption } from '@geeksman/core-ui';
import { Zap, Plus, Trash2 } from 'lucide-react';

export interface TicketRuleConditionsCardProps {
  conditions: any[];
  addCondition: () => void;
  removeCondition: (idx: number) => void;
  updateCondition: (idx: number, key: string, val: any) => void;
  fieldOptions: SelectOption[];
  conditionOperatorOptions: SelectOption[];
  statusValueOptions: SelectOption[];
  levelValueOptions: SelectOption[];
  queryTypeValueOptions: SelectOption[];
  subqueryTypeValueOptions: SelectOption[];
  orgValueOptions: SelectOption[];
  variantValueOptions: SelectOption[];
  organisations: any[];
  variants: any[];
  onRefreshQueryTypes?: () => void;
  onRefreshOrganisations?: () => void;
  onRefreshVariants?: () => void;
}

export const TicketRuleConditionsCard: React.FC<TicketRuleConditionsCardProps> = ({
  conditions,
  addCondition,
  removeCondition,
  updateCondition,
  fieldOptions,
  conditionOperatorOptions,
  statusValueOptions,
  levelValueOptions,
  queryTypeValueOptions,
  subqueryTypeValueOptions,
  orgValueOptions,
  variantValueOptions,
  organisations,
  variants,
  onRefreshQueryTypes,
  onRefreshOrganisations,
  onRefreshVariants,
}) => (
  <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#d97706' }}>
          <Zap size={18} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>1. Match Conditions (WHEN)</h2>
          <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '2px 0 0' }}>
            All conditions must evaluate to true (AND logic) for this rule to trigger.
          </p>
        </div>
      </div>

      <Button type="button" onClick={addCondition} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', padding: '0.45rem 0.85rem' }}>
        <Plus size={15} /> Add Condition
      </Button>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {conditions.map((cond, idx) => (
        <React.Fragment key={(cond as any).id || `cond_${cond.field}_${idx}`}>
          {idx > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '-0.25rem 0' }}>
              <div style={{ height: '1px', flex: 1, backgroundColor: '#e2e8f0' }} />
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748b', backgroundColor: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', border: '1px solid #e2e8f0', letterSpacing: '0.05em' }}>
                AND
              </span>
              <div style={{ height: '1px', flex: 1, backgroundColor: '#e2e8f0' }} />
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `1.2fr ${(cond.field === 'organisation_id' || cond.field === 'organisation_pincode') ? '130px ' : ''}110px 1.5fr auto`,
              gap: '0.65rem',
              alignItems: 'center',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '0.85rem 1rem',
            }}
          >
            <div>
              <label style={fieldLabelStyle}>Field</label>
              <Select
                value={(cond.field === 'organisation_pincode' || cond.field === 'organisation_id') ? 'organisation_id' : cond.field}
                onChange={(val) => {
                  const nextField = String(val);
                  updateCondition(idx, 'field', nextField);
                  if (nextField === 'status') updateCondition(idx, 'value', 'open');
                  else if (nextField === 'level') updateCondition(idx, 'value', levelValueOptions[0]?.value || '');
                  else if (nextField === 'query_type_id') updateCondition(idx, 'value', queryTypeValueOptions[0]?.value || '');
                  else if (nextField === 'subquery_type_id') updateCondition(idx, 'value', subqueryTypeValueOptions[0]?.value || '');
                  else if (nextField === 'organisation_id') updateCondition(idx, 'value', organisations[0]?.id || '');
                  else if (nextField === 'variant_id' && variants.length > 0) updateCondition(idx, 'value', variants[0].id);
                  else updateCondition(idx, 'value', '');
                }}
                options={fieldOptions}
              />
            </div>

            {(cond.field === 'organisation_id' || cond.field === 'organisation_pincode') && (
              <div>
                <label style={fieldLabelStyle}>Match By</label>
                <Select
                  value={cond.field === 'organisation_pincode' ? 'pincode' : 'id'}
                  onChange={(val) => {
                    if (String(val) === 'pincode') {
                      updateCondition(idx, 'field', 'organisation_pincode');
                      updateCondition(idx, 'value', '');
                    } else {
                      updateCondition(idx, 'field', 'organisation_id');
                      updateCondition(idx, 'value', organisations[0]?.id || '');
                    }
                  }}
                  options={[
                    { label: 'Specific Org', value: 'id' },
                    { label: 'Pincode', value: 'pincode' },
                  ]}
                />
              </div>
            )}

            <div>
              <label style={fieldLabelStyle}>Operator</label>
              <Select value={cond.operator} onChange={(val) => updateCondition(idx, 'operator', String(val))} options={conditionOperatorOptions} />
            </div>

            <div>
              <label style={fieldLabelStyle}>Value</label>
              {cond.field === 'status' ? (
                <Select value={cond.value} onChange={(val) => updateCondition(idx, 'value', String(val))} options={statusValueOptions} />
              ) : cond.field === 'level' ? (
                <Select value={cond.value} onChange={(val) => updateCondition(idx, 'value', String(val))} options={levelValueOptions} />
              ) : cond.field === 'query_type_id' ? (
                <Select value={cond.value} onChange={(val) => updateCondition(idx, 'value', String(val))} options={queryTypeValueOptions} placeholder="Select Query Type" onRefresh={onRefreshQueryTypes} />
              ) : cond.field === 'subquery_type_id' ? (
                <Select value={cond.value} onChange={(val) => updateCondition(idx, 'value', String(val))} options={subqueryTypeValueOptions} placeholder="Select Subquery Type" onRefresh={onRefreshQueryTypes} />
              ) : cond.field === 'organisation_id' ? (
                <Select value={cond.value} onChange={(val) => updateCondition(idx, 'value', String(val))} options={orgValueOptions} placeholder="Select Organisation" onRefresh={onRefreshOrganisations} />
              ) : cond.field === 'variant_id' ? (
                <Select value={cond.value} onChange={(val) => updateCondition(idx, 'value', String(val))} options={variantValueOptions} placeholder="Select Variant" onRefresh={onRefreshVariants} />
              ) : (
                <input
                  type="text"
                  value={cond.value}
                  onChange={(e) => updateCondition(idx, 'value', e.target.value)}
                  placeholder={cond.field === 'organisation_pincode' ? 'e.g. 560001' : 'Value'}
                  style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', height: '38px', boxSizing: 'border-box', fontSize: '0.88rem', backgroundColor: '#ffffff' }}
                  required
                />
              )}
            </div>

            <div style={{ paddingTop: '1.4rem' }}>
              {conditions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeCondition(idx)}
                  title="Remove condition"
                  style={{ border: '1px solid #fecaca', background: '#fef2f2', color: '#ef4444', cursor: 'pointer', padding: '0.45rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        </React.Fragment>
      ))}

      {conditions.length === 0 && (
        <div style={{ textAlign: 'center', padding: '2.5rem 1.5rem', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1.5px dashed #cbd5e1' }}>
          <Zap size={32} color="#94a3b8" style={{ margin: '0 auto 0.5rem' }} />
          <p style={{ margin: 0, fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}>No trigger conditions configured</p>
          <p style={{ margin: '4px 0 1rem', color: '#94a3b8', fontSize: '0.82rem' }}>This rule will evaluate as a default catch-all fallback.</p>
          <Button type="button" onClick={addCondition}>+ Add First Condition</Button>
        </div>
      )}
    </div>
  </div>
);

const fieldLabelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.72rem',
  fontWeight: 700,
  color: '#64748b',
  marginBottom: '0.3rem',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
};
