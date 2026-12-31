import React from 'react';
import { ConfirmModal, useIsMobile } from '@geeksman/core-ui';
import { useRuleFormPage } from '../hooks/useRuleFormPage';
import { RuleFormPageDesktop } from './RuleFormPage.desktop';
import { RuleFormPageMobile } from './RuleFormPage.mobile';

export const RuleFormPage: React.FC = () => {
  const isMobile = useIsMobile();
  const {
    isEdit,
    formData,
    updateForm,
    capabilities,
    roles,
    teams,
    tagInput,
    setTagInput,
    saving,
    showExitModal,
    setShowExitModal,
    handleAddTag,
    handleRemoveTag,
    handleAddConditionGroup,
    handleRemoveConditionGroup,
    handleAddCondition,
    handleRemoveCondition,
    handleConditionChange,
    handleAddAction,
    handleRemoveAction,
    handleActionChange,
    handleActionConfigChange,
    handleSave,
    handleCancel,
    handleConfirmExit,
  } = useRuleFormPage();

  const viewProps = {
    isEdit,
    formData,
    setFormData: updateForm,
    capabilities,
    roles,
    teams,
    tagInput,
    setTagInput,
    onAddTag: handleAddTag,
    onRemoveTag: handleRemoveTag,
    onAddConditionGroup: handleAddConditionGroup,
    onRemoveConditionGroup: handleRemoveConditionGroup,
    onAddCondition: handleAddCondition,
    onRemoveCondition: handleRemoveCondition,
    onConditionChange: handleConditionChange,
    onAddAction: handleAddAction,
    onRemoveAction: handleRemoveAction,
    onActionChange: handleActionChange,
    onActionConfigChange: handleActionConfigChange,
    onSave: handleSave,
    onCancel: handleCancel,
    saving,
  };

  return (
    <>
      {isMobile ? <RuleFormPageMobile {...viewProps} /> : <RuleFormPageDesktop {...viewProps} />}

      {showExitModal && (
        <ConfirmModal
          isOpen={true}
          title="Discard Unsaved Changes?"
          message="You have unsaved changes in this rule. Leaving now will discard all modifications."
          confirmText="Discard & Leave"
          cancelText="Continue Editing"
          variant="danger"
          onConfirm={handleConfirmExit}
          onCancel={() => setShowExitModal(false)}
        />
      )}
    </>
  );
};
