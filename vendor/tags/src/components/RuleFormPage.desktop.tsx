import React from 'react';
import { RuleFormProps } from './RuleFormPage.types';
import { desktopStyles as styles } from './RuleFormPage.styles';
import { RuleFormGeneralSection } from './RuleFormGeneralSection';
import { RuleFormConditionsSection } from './RuleFormConditionsSection';
import { RuleFormTagsSection } from './RuleFormTagsSection';
import { RuleFormActionsSection } from './RuleFormActionsSection';

export const RuleFormPageDesktop: React.FC<RuleFormProps> = ({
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
    <div style={styles.page}>
      <div style={styles.stickyHeader}>
        <div>
          <div style={styles.breadcrumb}>
            <span style={styles.breadcrumbLink} onClick={onCancel}>Automations</span>
            <span>/</span>
            <span style={styles.breadcrumbCurrent}>{isEdit ? 'Edit Rule' : 'New Rule'}</span>
          </div>
          <h1 style={styles.pageTitle}>
            {isEdit ? `Edit Rule: ${formData.name}` : 'Create Automation Rule'}
          </h1>
        </div>

        <div style={styles.headerActions}>
          <button type="button" onClick={onCancel} style={styles.cancelBtn}>
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            style={{ ...styles.saveBtn, cursor: saving ? 'not-allowed' : 'pointer' }}
          >
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Rule'}
          </button>
        </div>
      </div>

      <div style={styles.mainContainer}>
        <RuleFormGeneralSection
          formData={formData}
          setFormData={setFormData}
          triggerOptions={triggerOptions}
        />

        <RuleFormConditionsSection
          conditionGroups={formData.condition_groups}
          onAddConditionGroup={onAddConditionGroup}
          onRemoveConditionGroup={onRemoveConditionGroup}
          onAddCondition={onAddCondition}
          onRemoveCondition={onRemoveCondition}
          onConditionChange={onConditionChange}
        />

        <RuleFormTagsSection
          tags={formData.tags}
          tagInput={tagInput}
          setTagInput={setTagInput}
          onAddTag={onAddTag}
          onRemoveTag={onRemoveTag}
        />

        <RuleFormActionsSection
          actions={formData.actions}
          actionOptions={actionOptions}
          resolverOptions={resolverOptions}
          roleOptions={roleOptions}
          teamOptions={teamOptions}
          onAddAction={onAddAction}
          onRemoveAction={onRemoveAction}
          onActionChange={onActionChange}
          onActionConfigChange={onActionConfigChange}
        />
      </div>
    </div>
  );
};
