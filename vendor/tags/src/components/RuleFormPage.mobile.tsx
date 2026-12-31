import React from 'react';
import { Select } from '@geeksman/core-ui';
import { RuleFormProps } from './RuleFormPage.types';
import { mobileStyles as styles } from './RuleFormPage.mobile.styles';

const OPERATOR_OPTIONS = [
  { value: '=', label: '=' },
  { value: '>', label: '>' },
  { value: '<', label: '<' },
  { value: 'in', label: 'in' },
];

export const RuleFormPageMobile: React.FC<RuleFormProps> = ({
  isEdit,
  formData,
  setFormData,
  capabilities,
  roles = [],
  teams = [],
  onAddConditionGroup,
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

  const resolverOptions = (
    Array.isArray(capabilities?.resolvers)
      ? capabilities.resolvers
      : Object.keys(capabilities?.resolvers || {}).map((key) => ({ key }))
  ).map((r: any) => ({ value: r.key, label: r.key }));

  const teamOptions = (teams || []).map((t) => ({
    value: t.id,
    label: t.name || t.id,
  }));

  return (
    <div style={styles.page}>
      <h1 style={styles.pageTitle}>
        {isEdit ? 'Edit Automation Rule' : 'New Automation Rule'}
      </h1>

      <div style={styles.sectionsStack}>
        <div style={styles.card}>
          <label style={styles.label}>Rule Name *</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Complaint Auto-Join"
            style={styles.input}
          />

          <div style={styles.fieldGap}>
            <label style={styles.label}>Trigger Event *</label>
            <Select
              options={triggerOptions}
              value={formData.trigger_topic}
              onChange={(val: any) => setFormData({ ...formData, trigger_topic: val })}
              placeholder="Select trigger..."
            />
          </div>

          <div style={styles.checkboxRow}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              />
              Active & Enabled
            </label>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionTitle}>Conditions</span>
            <button type="button" onClick={onAddConditionGroup} style={styles.linkBtn}>
              + Add Group
            </button>
          </div>

          {formData.condition_groups.map((grp, gIdx) => (
            <div key={gIdx} style={styles.subCard}>
              {grp.conditions.map((cond, cIdx) => (
                <div key={cIdx} style={styles.conditionGroup}>
                  <input
                    type="text"
                    placeholder="Field name"
                    value={cond.field}
                    onChange={(e) => onConditionChange(gIdx, cIdx, 'field', e.target.value)}
                    style={styles.inputCompact}
                  />
                  <div style={styles.conditionRow}>
                    <Select
                      value={cond.operator}
                      onChange={(val) => onConditionChange(gIdx, cIdx, 'operator', String(val))}
                      options={OPERATOR_OPTIONS}
                      style={styles.operatorSelect}
                    />
                    <input
                      type="text"
                      placeholder="Value"
                      value={cond.value}
                      onChange={(e) => onConditionChange(gIdx, cIdx, 'value', e.target.value)}
                      style={styles.inputFlex}
                    />
                    <button
                      type="button"
                      onClick={() => onRemoveCondition(gIdx, cIdx)}
                      style={styles.removeConditionBtn}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => onAddCondition(gIdx)} style={styles.addConditionBtn}>
                + Add Condition Rule
              </button>
            </div>
          ))}
        </div>

        <div style={styles.card}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionTitle}>Actions</span>
            <button type="button" onClick={onAddAction} style={styles.linkBtn}>
              + Add Step
            </button>
          </div>

          {formData.actions.map((act, aIdx) => (
            <div key={aIdx} style={styles.subCard}>
              <div style={styles.actionHeader}>
                <span style={styles.actionStepTitle}>Step {aIdx + 1}</span>
                <button type="button" onClick={() => onRemoveAction(aIdx)} style={styles.deleteActionBtn}>
                  Delete
                </button>
              </div>

              <Select
                options={actionOptions}
                value={act.output_topic}
                onChange={(val: any) => onActionChange(aIdx, 'output_topic', val)}
                placeholder="Select action..."
              />

              {(act.output_topic === 'CONVERSATION_PARTICIPANT_ADD' ||
                act.output_topic === 'THREAD_PARTICIPANT_ADD') && (
                <div style={styles.actionFieldsStack}>
                  <label style={styles.smallLabel}>Dynamic Resolver</label>
                  <Select
                    options={resolverOptions}
                    value={act.config?.resolver || 'users-by-role'}
                    onChange={(val: any) => onActionConfigChange(aIdx, 'resolver', val)}
                  />
                  {act.config?.resolver === 'team-by-id' || act.config?.resolver === 'users-by-team' ? (
                    <>
                      <label style={styles.smallLabel}>Target Team *</label>
                      <Select
                        options={teamOptions}
                        value={act.config?.team_id || ''}
                        onChange={(val: any) => onActionConfigChange(aIdx, 'team_id', val)}
                        placeholder="Select Target Team..."
                      />
                    </>
                  ) : (
                    <>
                      <label style={styles.smallLabel}>Target Role *</label>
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
                <div style={styles.actionFieldsStack}>
                  <div>
                    <label style={styles.smallLabelSpaced}>Target Role *</label>
                    <Select
                      options={roleOptions}
                      value={act.config?.role || ''}
                      onChange={(val: any) => onActionConfigChange(aIdx, 'role', val)}
                      placeholder="Select Target Role to Notify..."
                    />
                  </div>
                  <div>
                    <label style={styles.smallLabelSpaced}>Title Template</label>
                    <input
                      type="text"
                      placeholder="e.g. New Ticket: {{title}}"
                      value={act.config?.title || ''}
                      onChange={(e) => onActionConfigChange(aIdx, 'title', e.target.value)}
                      style={styles.inputCompact}
                    />
                  </div>
                  <div>
                    <label style={styles.smallLabelSpaced}>Body Template</label>
                    <input
                      type="text"
                      placeholder="e.g. Ticket #{{ticket_id}} was created"
                      value={act.config?.body || ''}
                      onChange={(e) => onActionConfigChange(aIdx, 'body', e.target.value)}
                      style={styles.inputCompact}
                    />
                  </div>
                </div>
              )}

              {act.output_topic === 'WEBHOOK_DISPATCH' && (
                <div style={styles.webhookWrap}>
                  <label style={styles.smallLabelSpaced}>Webhook Target URL *</label>
                  <input
                    type="text"
                    placeholder="https://webhook-url"
                    value={act.config?.url || ''}
                    onChange={(e) => onActionConfigChange(aIdx, 'url', e.target.value)}
                    style={styles.inputCompact}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div style={styles.bottomBar}>
        <button type="button" onClick={onCancel} style={styles.cancelBtn}>
          Cancel
        </button>
        <button type="button" onClick={onSave} disabled={saving} style={styles.saveBtn}>
          {saving ? 'Saving...' : 'Save Rule'}
        </button>
      </div>
    </div>
  );
};
