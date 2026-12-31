import React from 'react';
import { Select } from '@geeksman/core-ui';
import { RuleDefinition, CapabilityResponse } from '../types/rule';

interface RuleFormMobileProps {
  isEdit: boolean;
  formData: RuleDefinition;
  setFormData: React.Dispatch<React.SetStateAction<RuleDefinition>>;
  capabilities: CapabilityResponse;
  roles?: { id: string; name: string }[];
  teams?: { id: string; name: string }[];
  tagInput: string;
  setTagInput: (v: string) => void;
  onAddTag: () => void;
  onRemoveTag: (idx: number) => void;
  onAddConditionGroup: () => void;
  onRemoveConditionGroup: (gIdx: number) => void;
  onAddCondition: (gIdx: number) => void;
  onRemoveCondition: (gIdx: number, cIdx: number) => void;
  onConditionChange: (gIdx: number, cIdx: number, field: string, value: string) => void;
  onAddAction: () => void;
  onRemoveAction: (aIdx: number) => void;
  onActionChange: (aIdx: number, key: string, value: any) => void;
  onActionConfigChange: (aIdx: number, configKey: string, value: any) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
}

export const RuleFormPageMobile: React.FC<RuleFormMobileProps> = ({
  isEdit,
  formData,
  setFormData,
  capabilities,
  roles = [],
  teams = [],
  tagInput,
  setTagInput,
  onAddTag,
  onRemoveTag,
  onAddConditionGroup,
  onRemoveConditionGroup,
  onAddCondition,
  onRemoveCondition,
  onConditionChange,
  onAddAction,
  onRemoveAction,
  onActionChange,
  onActionConfigChange,
  onSave,
  onCancel,
  saving,
}) => {
  const triggersList = Array.isArray(capabilities?.triggers) ? capabilities.triggers : [];
  const actionsList = Array.isArray(capabilities?.actions) ? capabilities.actions : [];

  const triggerOptions = triggersList.map((t) => ({
    value: t.topic,
    label: t.label,
  }));

  const actionOptions = actionsList.map((a: any) => {
    const val = a.output_topic || a.topic;
    return {
      value: val,
      label: a.label ? `${a.label} (${val})` : val,
    };
  });

  const roleOptions = (roles || []).map((r) => ({
    value: r.name || r.id,
    label: r.name || r.id,
  }));

  return (
    <div style={{ padding: '16px', paddingBottom: '90px', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', marginBottom: '16px' }}>
        {isEdit ? 'Edit Automation Rule' : 'New Automation Rule'}
      </h1>

      {/* Form Fields */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ backgroundColor: '#ffffff', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
            Rule Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Complaint Auto-Join"
            style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
          />

          <div style={{ marginTop: '14px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              Trigger Event *
            </label>
            <Select
              options={triggerOptions}
              value={formData.trigger_topic}
              onChange={(val: any) => setFormData({ ...formData, trigger_topic: val })}
              placeholder="Select trigger..."
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', marginTop: '14px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              />
              Active & Enabled
            </label>
          </div>
        </div>

        {/* Conditions */}
        <div style={{ backgroundColor: '#ffffff', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700 }}>Conditions</span>
            <button
              type="button"
              onClick={onAddConditionGroup}
              style={{ fontSize: '12px', color: '#2563eb', fontWeight: 600, background: 'none', border: 'none' }}
            >
              + Add Group
            </button>
          </div>

          {formData.condition_groups.map((grp, gIdx) => (
            <div key={gIdx} style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '10px' }}>
              {grp.conditions.map((cond, cIdx) => (
                <div key={cIdx} style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' }}>
                  <input
                    type="text"
                    placeholder="Field name"
                    value={cond.field}
                    onChange={(e) => onConditionChange(gIdx, cIdx, 'field', e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
                  />
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <Select
                      value={cond.operator}
                      onChange={(val) => onConditionChange(gIdx, cIdx, 'operator', String(val))}
                      options={[
                        { value: '=', label: '=' },
                        { value: '>', label: '>' },
                        { value: '<', label: '<' },
                        { value: 'in', label: 'in' },
                      ]}
                      style={{ minWidth: '75px', width: '75px' }}
                    />
                    <input
                      type="text"
                      placeholder="Value"
                      value={cond.value}
                      onChange={(e) => onConditionChange(gIdx, cIdx, 'value', e.target.value)}
                      style={{ flex: 1, boxSizing: 'border-box', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
                    />
                    <button
                      type="button"
                      onClick={() => onRemoveCondition(gIdx, cIdx)}
                      style={{ color: '#dc2626', background: 'none', border: 'none', fontSize: '16px' }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => onAddCondition(gIdx)}
                style={{ fontSize: '12px', color: '#475569', background: 'none', border: 'none', marginTop: '4px' }}
              >
                + Add Condition Rule
              </button>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ backgroundColor: '#ffffff', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700 }}>Actions</span>
            <button
              type="button"
              onClick={onAddAction}
              style={{ fontSize: '12px', color: '#2563eb', fontWeight: 600, background: 'none', border: 'none' }}
            >
              + Add Step
            </button>
          </div>

          {formData.actions.map((act, aIdx) => (
            <div key={aIdx} style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700 }}>Step {aIdx + 1}</span>
                <button
                  type="button"
                  onClick={() => onRemoveAction(aIdx)}
                  style={{ fontSize: '11px', color: '#dc2626', background: 'none', border: 'none' }}
                >
                  Delete
                </button>
              </div>

              <Select
                options={actionOptions}
                value={act.output_topic}
                onChange={(val: any) => onActionChange(aIdx, 'output_topic', val)}
                placeholder="Select action..."
              />

              {(act.output_topic === 'CONVERSATION_PARTICIPANT_ADD' || act.output_topic === 'THREAD_PARTICIPANT_ADD') && (
                <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155' }}>
                    Dynamic Resolver
                  </label>
                  <Select
                    options={(Array.isArray(capabilities?.resolvers) ? capabilities.resolvers : Object.keys(capabilities?.resolvers || {}).map((key) => ({ key }))).map((r: any) => ({ value: r.key, label: r.key }))}
                    value={act.config?.resolver || 'users-by-role'}
                    onChange={(val: any) => onActionConfigChange(aIdx, 'resolver', val)}
                  />
                  {(act.config?.resolver === 'team-by-id' || act.config?.resolver === 'users-by-team') ? (
                    <>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155' }}>
                        Target Team *
                      </label>
                      <Select
                        options={(teams || []).map((t) => ({ value: t.id, label: t.name || t.id }))}
                        value={act.config?.team_id || ''}
                        onChange={(val: any) => onActionConfigChange(aIdx, 'team_id', val)}
                        placeholder="Select Target Team..."
                      />
                    </>
                  ) : (
                    <>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155' }}>
                        Target Role *
                      </label>
                      <Select
                        options={roleOptions}
                        value={act.config?.role || ''}
                        onChange={(val: any) => onActionConfigChange(aIdx, 'role', val)}
                        placeholder="Select Target Role..."
                      />
                    </>
                  )}
                </div>
              )}

              {act.output_topic === 'NOTIFICATION_TRIGGERED' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                      Target Role *
                    </label>
                    <Select
                      options={roleOptions}
                      value={act.config?.role || ''}
                      onChange={(val: any) => onActionConfigChange(aIdx, 'role', val)}
                      placeholder="Select Target Role to Notify..."
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                      Title Template
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. New Ticket: {{title}}"
                      value={act.config?.title || ''}
                      onChange={(e) => onActionConfigChange(aIdx, 'title', e.target.value)}
                      style={{ width: '100%', boxSizing: 'border-box', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                      Body Template
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ticket #{{ticket_id}} was created"
                      value={act.config?.body || ''}
                      onChange={(e) => onActionConfigChange(aIdx, 'body', e.target.value)}
                      style={{ width: '100%', boxSizing: 'border-box', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
                    />
                  </div>
                </div>
              )}

              {act.output_topic === 'WEBHOOK_DISPATCH' && (
                <div style={{ marginTop: '8px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Webhook Target URL *
                  </label>
                  <input
                    type="text"
                    placeholder="https://webhook-url"
                    value={act.config?.url || ''}
                    onChange={(e) => onActionConfigChange(aIdx, 'url', e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '12px 16px',
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          gap: '10px',
          boxShadow: '0 -4px 12px rgba(0,0,0,0.05)',
        }}
      >
        <button
          type="button"
          onClick={onCancel}
          style={{ flex: 1, padding: '12px', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', fontWeight: 600 }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          style={{ flex: 1, padding: '12px', backgroundColor: '#2563eb', border: 'none', borderRadius: '8px', color: '#ffffff', fontSize: '14px', fontWeight: 600 }}
        >
          {saving ? 'Saving...' : 'Save Rule'}
        </button>
      </div>
    </div>
  );
};
