import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import type { AssignmentRuleCondition, OptionItem } from './TicketSettings.types';

interface TicketSettingsRuleModalMobileProps {
  showModal: boolean;
  setShowModal: (val: boolean) => void;
  editingId: string | null;
  rulePriority: number;
  setRulePriority: (val: number) => void;
  targetType: 'team' | 'staff';
  setTargetType: (val: 'team' | 'staff') => void;
  targetTeamId: string;
  setTargetTeamId: (val: string) => void;
  targetStaffId: string;
  setTargetStaffId: (val: string) => void;
  routingAlgorithm: string;
  setRoutingAlgorithm: (val: string) => void;
  conditions: AssignmentRuleCondition[];
  addCondition: () => void;
  removeCondition: (idx: number) => void;
  updateCondition: (idx: number, field: string, value: string) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  targetTypeOptions: OptionItem[];
  hrTeamOptions: OptionItem[];
  staffOptions: OptionItem[];
  algoOptions: OptionItem[];
  fieldOptions: OptionItem[];
  conditionOperatorOptions: OptionItem[];
  statusValueOptions: OptionItem[];
  orgValueOptions: OptionItem[];
  variantValueOptions: OptionItem[];
  queryTypeValueOptions: OptionItem[];
  subqueryTypeValueOptions: OptionItem[];
  levelValueOptions: OptionItem[];
  organisations: Array<{ id: string; name: string }>;
  variants: Array<{ id: string; name: string; sku?: string }>;
  onRefreshHRTeams: () => void;
  onRefreshStaff: () => void;
  onRefreshOrganisations: () => void;
  onRefreshVariants: () => void;
  onRefreshQueryTypes: () => void;
}

const labelCls: React.CSSProperties = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: 600,
  color: '#374151',
  marginBottom: '0.2rem',
};

export const TicketSettingsRuleModalMobile: React.FC<TicketSettingsRuleModalMobileProps> = ({
  showModal,
  setShowModal,
  editingId,
  rulePriority,
  setRulePriority,
  targetType,
  setTargetType,
  targetTeamId,
  setTargetTeamId,
  targetStaffId,
  setTargetStaffId,
  routingAlgorithm,
  setRoutingAlgorithm,
  conditions,
  addCondition,
  removeCondition,
  updateCondition,
  handleSubmit,
  targetTypeOptions,
  hrTeamOptions,
  staffOptions,
  algoOptions,
  fieldOptions,
  conditionOperatorOptions,
  statusValueOptions,
  orgValueOptions,
  variantValueOptions,
  queryTypeValueOptions,
  subqueryTypeValueOptions,
  levelValueOptions,
  organisations,
  variants,
  onRefreshHRTeams,
  onRefreshStaff,
  onRefreshOrganisations,
  onRefreshVariants,
  onRefreshQueryTypes,
}) => {
  if (!showModal) return null;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
      <div style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '1rem', width: '90%', maxHeight: '90%', overflowY: 'auto' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>
          {editingId ? 'Edit Rule' : 'Create Rule'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <label style={labelCls}>Priority</label>
              <input
                type="number"
                value={rulePriority}
                onChange={(e) => setRulePriority(Number(e.target.value))}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #d1d5db', boxSizing: 'border-box' }}
                required
              />
            </div>
            <div>
              <label style={labelCls}>Assignment Type</label>
              <Select
                value={targetType}
                onChange={(val) => setTargetType(val as 'team' | 'staff')}
                options={targetTypeOptions}
              />
            </div>
            {targetType === 'team' ? (
              <>
                <div>
                  <label style={labelCls}>Target Team</label>
                  <Select
                    value={targetTeamId}
                    onChange={(val) => setTargetTeamId(String(val))}
                    options={hrTeamOptions}
                    placeholder="Select Team"
                    onRefresh={onRefreshHRTeams}
                  />
                </div>
                <div>
                  <label style={labelCls}>Routing Algorithm</label>
                  <Select
                    value={routingAlgorithm}
                    onChange={(val) => setRoutingAlgorithm(String(val))}
                    options={algoOptions}
                  />
                </div>
              </>
            ) : (
              <div>
                <label style={labelCls}>Target Staff</label>
                <Select
                  value={targetStaffId}
                  onChange={(val) => setTargetStaffId(String(val))}
                  options={staffOptions}
                  placeholder="Select Staff"
                  onRefresh={onRefreshStaff}
                />
              </div>
            )}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#374151' }}>Conditions</label>
              <Button type="button" onClick={addCondition} style={{ fontSize: '0.7rem', padding: '0.2rem 0.4rem' }}>
                + Add
              </Button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {conditions.map((cond, idx) => (
                <div key={(cond as any).id || `cond_${cond.field}_${idx}`} style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <Select
                      value={cond.field === 'organisation_pincode' || cond.field === 'organisation_id' ? 'organisation_id' : cond.field}
                      onChange={(val) => {
                        const nextField = String(val);
                        updateCondition(idx, 'field', nextField);
                        if (nextField === 'status') {
                          updateCondition(idx, 'value', 'open');
                        } else if (nextField === 'level') {
                          updateCondition(idx, 'value', levelValueOptions[0]?.value || '');
                        } else if (nextField === 'query_type_id') {
                          updateCondition(idx, 'value', queryTypeValueOptions[0]?.value || '');
                        } else if (nextField === 'subquery_type_id') {
                          updateCondition(idx, 'value', subqueryTypeValueOptions[0]?.value || '');
                        } else if (nextField === 'organisation_id') {
                          updateCondition(idx, 'value', organisations.length > 0 ? organisations[0].id : '');
                        } else if (nextField === 'variant_id' && variants.length > 0) {
                          updateCondition(idx, 'value', variants[0].id);
                        } else {
                          updateCondition(idx, 'value', '');
                        }
                      }}
                      options={fieldOptions}
                    />
                  </div>
                  {(cond.field === 'organisation_id' || cond.field === 'organisation_pincode') && (
                    <div style={{ flex: 0.7 }}>
                      <Select
                        value={cond.field === 'organisation_pincode' ? 'pincode' : 'id'}
                        onChange={(val) => {
                          const matchType = String(val);
                          if (matchType === 'pincode') {
                            updateCondition(idx, 'field', 'organisation_pincode');
                            updateCondition(idx, 'value', '');
                          } else {
                            updateCondition(idx, 'field', 'organisation_id');
                            updateCondition(idx, 'value', organisations.length > 0 ? organisations[0].id : '');
                          }
                        }}
                        options={[
                          { label: 'Specific Org', value: 'id' },
                          { label: 'Pincode', value: 'pincode' },
                        ]}
                      />
                    </div>
                  )}
                  <div style={{ width: '85px' }}>
                    <Select
                      value={cond.operator}
                      onChange={(val) => updateCondition(idx, 'operator', String(val))}
                      options={conditionOperatorOptions}
                    />
                  </div>
                  {cond.field === 'status' ? (
                    <div style={{ flex: 1 }}>
                      <Select
                        value={cond.value}
                        onChange={(val) => updateCondition(idx, 'value', String(val))}
                        options={statusValueOptions}
                      />
                    </div>
                  ) : cond.field === 'organisation_id' && organisations.length > 0 ? (
                    <div style={{ flex: 1 }}>
                      <Select
                        value={cond.value}
                        onChange={(val) => updateCondition(idx, 'value', String(val))}
                        options={orgValueOptions}
                        onRefresh={onRefreshOrganisations}
                      />
                    </div>
                  ) : cond.field === 'variant_id' && variants.length > 0 ? (
                    <div style={{ flex: 1 }}>
                      <Select
                        value={cond.value}
                        onChange={(val) => updateCondition(idx, 'value', String(val))}
                        options={variantValueOptions}
                        onRefresh={onRefreshVariants}
                      />
                    </div>
                  ) : cond.field === 'query_type_id' ? (
                    <div style={{ flex: 1 }}>
                      <Select
                        value={cond.value}
                        onChange={(val) => updateCondition(idx, 'value', String(val))}
                        options={queryTypeValueOptions}
                        onRefresh={onRefreshQueryTypes}
                      />
                    </div>
                  ) : cond.field === 'subquery_type_id' ? (
                    <div style={{ flex: 1 }}>
                      <Select
                        value={cond.value}
                        onChange={(val) => updateCondition(idx, 'value', String(val))}
                        options={subqueryTypeValueOptions}
                        onRefresh={onRefreshQueryTypes}
                      />
                    </div>
                  ) : cond.field === 'level' ? (
                    <div style={{ flex: 1 }}>
                      <Select
                        value={cond.value}
                        onChange={(val) => updateCondition(idx, 'value', String(val))}
                        options={levelValueOptions}
                      />
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={cond.value}
                      onChange={(e) => updateCondition(idx, 'value', e.target.value)}
                      placeholder={cond.field === 'organisation_pincode' ? 'Pincode' : 'Value'}
                      style={{
                        flex: 1,
                        padding: '0.45rem 0.6rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        outline: 'none',
                      }}
                      required
                    />
                  )}
                  {conditions.length > 1 && (
                    <button type="button" onClick={() => removeCondition(idx)} style={{ border: 'none', background: 'none', color: '#ef4444', fontSize: '0.75rem' }}>
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
              Save
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
