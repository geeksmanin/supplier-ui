import React from 'react';
import { Select } from '@geeksman/core-ui';
import { RuleDefinition, CapabilityResponse } from '../types/rule';

interface RuleFormDesktopProps {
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

export const RuleFormPageDesktop: React.FC<RuleFormDesktopProps> = ({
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
  const resolversList = Array.isArray(capabilities?.resolvers)
    ? capabilities.resolvers
    : capabilities?.resolvers && typeof capabilities.resolvers === 'object'
    ? Object.entries(capabilities.resolvers).map(([key]) => ({ key }))
    : [];

  const triggerOptions = triggersList.map((t) => ({
    value: t.topic,
    label: `${t.label} (${t.topic})`,
  }));

  const actionOptions = actionsList.map((a: any) => {
    const val = a.output_topic || a.topic;
    return {
      value: val,
      label: a.label ? `${a.label} (${val})` : val,
    };
  });

  const resolverOptions = resolversList.map((r: any) => ({
    value: r.key,
    label: r.key,
  }));

  const roleOptions = (roles || []).map((r) => ({
    value: r.name || r.id,
    label: r.name || r.id,
  }));

  const teamOptions = (teams || []).map((t) => ({
    value: t.id,
    label: t.name || t.id,
  }));

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Sticky Header */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '16px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748b' }}>
            <span style={{ cursor: 'pointer' }} onClick={onCancel}>Automations</span>
            <span>/</span>
            <span style={{ color: '#0f172a', fontWeight: 600 }}>{isEdit ? 'Edit Rule' : 'New Rule'}</span>
          </div>
          <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: '4px 0 0 0' }}>
            {isEdit ? `Edit Rule: ${formData.name}` : 'Create Automation Rule'}
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: '10px 18px',
              backgroundColor: '#f1f5f9',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              color: '#475569',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            style={{
              padding: '10px 24px',
              backgroundColor: '#2563eb',
              border: 'none',
              borderRadius: '8px',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 600,
              cursor: saving ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
            }}
          >
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Rule'}
          </button>
        </div>
      </div>

      {/* Main Content Form */}
      <div style={{ maxWidth: '1100px', margin: '32px auto', padding: '0 24px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
        {/* Section 1: General Info */}
        <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '0 0 16px 0' }}>1. General Definition</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Rule Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Auto-Join Support Managers on Complaint Tickets"
                style={{ width: '100%', maxWidth: '480px', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Trigger Event *
              </label>
              <div style={{ maxWidth: '480px' }}>
                <Select
                  options={triggerOptions}
                  value={formData.trigger_topic}
                  onChange={(val: any) => setFormData({ ...formData, trigger_topic: val })}
                  placeholder="Select inbound trigger event..."
                />
              </div>
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Description
              </label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe when this rule should fire and what automations it triggers..."
                rows={2}
                style={{ width: '100%', maxWidth: '980px', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Execution Priority
              </label>
              <input
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value, 10) || 0 })}
                style={{ width: '100%', maxWidth: '200px', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginTop: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  style={{ width: '18px', height: '18px' }}
                />
                Rule Enabled & Active
              </label>
            </div>
          </div>
        </div>

        {/* Section 2: Condition Groups */}
        <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0 }}>2. Evaluation Conditions</h2>
              <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
                Define grouped conditions using AND/OR logic against incoming event payload parameters.
              </p>
            </div>
            <button
              type="button"
              onClick={onAddConditionGroup}
              style={{
                padding: '6px 14px',
                backgroundColor: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              + Add Condition Group (OR)
            </button>
          </div>

          {formData.condition_groups.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '8px', color: '#64748b', fontSize: '13px' }}>
              No conditions configured. This rule will fire on <strong>ALL</strong> instances of trigger topic.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {formData.condition_groups.map((grp, gIdx) => (
                <div
                  key={gIdx}
                  style={{
                    border: '1px solid #cbd5e1',
                    borderRadius: '10px',
                    padding: '16px',
                    backgroundColor: '#fafaf9',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#44403c' }}>
                      GROUP {gIdx + 1} ({grp.logic || 'AND'})
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveConditionGroup(gIdx)}
                      style={{ fontSize: '12px', color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      Remove Group
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {grp.conditions.map((cond, cIdx) => (
                      <div key={cIdx} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <input
                          type="text"
                          placeholder="field name (e.g. ticket_type)"
                          value={cond.field}
                          onChange={(e) => onConditionChange(gIdx, cIdx, 'field', e.target.value)}
                          style={{ flex: 1, maxWidth: '240px', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
                        />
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
                          placeholder="value (e.g. COMPLAINT)"
                          value={cond.value}
                          onChange={(e) => onConditionChange(gIdx, cIdx, 'value', e.target.value)}
                          style={{ flex: 1, maxWidth: '240px', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}
                        />
                        <button
                          type="button"
                          onClick={() => onRemoveCondition(gIdx, cIdx)}
                          style={{ padding: '4px 8px', color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddCondition(gIdx)}
                    style={{
                      marginTop: '12px',
                      padding: '4px 10px',
                      backgroundColor: '#ffffff',
                      border: '1px dashed #cbd5e1',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    + Add Condition Rule
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 3: Tags */}
        <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '0 0 12px 0' }}>3. Entity Tags to Apply</h2>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              type="text"
              placeholder="Add tag (e.g. auto-joined, vip-ticket)..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onAddTag();
                }
              }}
              style={{ width: '100%', maxWidth: '360px', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
            />
            <button
              type="button"
              onClick={onAddTag}
              style={{ padding: '8px 16px', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
            >
              Add Tag
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {formData.tags.map((tag, idx) => (
              <span
                key={idx}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: 500,
                }}
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => onRemoveTag(idx)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0 }}
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Section 4: Action Sequence */}
        <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0 }}>4. Sequential Actions</h2>
              <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
                Configure multi-action chains with dynamic resolvers, webhooks, and error continuation policies.
              </p>
            </div>
            <button
              type="button"
              onClick={onAddAction}
              style={{
                padding: '6px 14px',
                backgroundColor: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              + Add Action Step
            </button>
          </div>

          {formData.actions.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '8px', color: '#64748b', fontSize: '13px' }}>
              No actions defined. Click "+ Add Action Step" to specify what happens when this rule matches.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {formData.actions.map((act, aIdx) => (
                <div
                  key={aIdx}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '20px',
                    backgroundColor: '#ffffff',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                      Step {aIdx + 1} (Order: {act.exec_order})
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveAction(aIdx)}
                      style={{ fontSize: '12px', color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      Delete Step
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                        Action Output Topic *
                      </label>
                      <div style={{ maxWidth: '480px' }}>
                        <Select
                          options={actionOptions}
                          value={act.output_topic}
                          onChange={(val: any) => onActionChange(aIdx, 'output_topic', val)}
                          placeholder="Select action type..."
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', marginTop: '20px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: '#dc2626' }}>
                        <input
                          type="checkbox"
                          checked={act.stop_on_failure || false}
                          onChange={(e) => onActionChange(aIdx, 'stop_on_failure', e.target.checked)}
                          style={{ width: '16px', height: '16px' }}
                        />
                        Halt downstream actions if this step fails
                      </label>
                    </div>

                    {/* Action-specific config fields */}
                    {(act.output_topic === 'CONVERSATION_PARTICIPANT_ADD' || act.output_topic === 'THREAD_PARTICIPANT_ADD') && (
                      <>
                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                            Dynamic Resolver
                          </label>
                          <div style={{ maxWidth: '480px' }}>
                            <Select
                              options={resolverOptions}
                              value={act.config?.resolver || 'users-by-role'}
                              onChange={(val: any) => onActionConfigChange(aIdx, 'resolver', val)}
                            />
                          </div>
                        </div>

                        {(act.config?.resolver === 'team-by-id' || act.config?.resolver === 'users-by-team') ? (
                          <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                              Target Team *
                            </label>
                            <div style={{ maxWidth: '480px' }}>
                              <Select
                                options={teamOptions}
                                value={act.config?.team_id || ''}
                                onChange={(val: any) => onActionConfigChange(aIdx, 'team_id', val)}
                                placeholder="Select Target Team..."
                              />
                            </div>
                          </div>
                        ) : (
                          <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                              Target Role *
                            </label>
                            <div style={{ maxWidth: '480px' }}>
                              <Select
                                options={roleOptions}
                                value={act.config?.role || ''}
                                onChange={(val: any) => onActionConfigChange(aIdx, 'role', val)}
                                placeholder="Select Target Role..."
                              />
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {act.output_topic === 'NOTIFICATION_TRIGGERED' && (
                      <>
                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                            Dynamic Resolver
                          </label>
                          <div style={{ maxWidth: '480px' }}>
                            <Select
                              options={resolverOptions}
                              value={act.config?.resolver || 'users-by-role'}
                              onChange={(val: any) => onActionConfigChange(aIdx, 'resolver', val)}
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                            Target Role *
                          </label>
                          <div style={{ maxWidth: '480px' }}>
                            <Select
                              options={roleOptions}
                              value={act.config?.role || ''}
                              onChange={(val: any) => onActionConfigChange(aIdx, 'role', val)}
                              placeholder="Select Target Role to Notify..."
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                            Notification Title Template
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. New Ticket: {{title}}"
                            value={act.config?.title || ''}
                            onChange={(e) => onActionConfigChange(aIdx, 'title', e.target.value)}
                            style={{ width: '100%', maxWidth: '480px', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                            Notification Body Template
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Ticket #{{ticket_id}} was created"
                            value={act.config?.body || ''}
                            onChange={(e) => onActionConfigChange(aIdx, 'body', e.target.value)}
                            style={{ width: '100%', maxWidth: '480px', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
                          />
                        </div>
                      </>
                    )}

                    {act.output_topic === 'WEBHOOK_DISPATCH' && (
                      <>
                        <div style={{ gridColumn: '1 / -1' }}>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                            Webhook Target URL *
                          </label>
                          <input
                            type="text"
                            placeholder="https://api.external.com/webhook"
                            value={act.config?.url || ''}
                            onChange={(e) => onActionConfigChange(aIdx, 'url', e.target.value)}
                            style={{ width: '100%', maxWidth: '980px', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                            HMAC SHA-256 Secret (Optional)
                          </label>
                          <input
                            type="password"
                            placeholder="Secret for X-Rule-Signature"
                            value={act.config?.secret || ''}
                            onChange={(e) => onActionConfigChange(aIdx, 'secret', e.target.value)}
                            style={{ width: '100%', maxWidth: '480px', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
