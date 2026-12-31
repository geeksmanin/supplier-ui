import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ConfirmModal, useToast, UIRegistry, apiClient } from '@geeksman/core-ui';
import { RuleDefinition, CapabilityResponse, ConditionGroup, RuleAction } from '../types/rule';
import { ruleService } from '../services/ruleService';
import { RuleFormPageDesktop } from './RuleFormPage.desktop';
import { RuleFormPageMobile } from './RuleFormPage.mobile';

export const RuleFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth < 768);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 1. Initial Default State (Location 1 of 3-Location Field Parity)
  const initialFormState: RuleDefinition = {
    name: '',
    description: '',
    trigger_topic: 'TICKET_CREATED',
    condition_groups: [],
    tags: [],
    actions: [],
    is_active: true,
    priority: 0,
  };

  const [formData, setFormData] = useState<RuleDefinition>(initialFormState);
  const [capabilities, setCapabilities] = useState<CapabilityResponse>({ triggers: [], actions: [], resolvers: [] });
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  const [teams, setTeams] = useState<{ id: string; name: string }[]>([]);
  const [tagInput, setTagInput] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [showExitModal, setShowExitModal] = useState<boolean>(false);

  // Load capabilities, roles & existing rule data
  useEffect(() => {
    const init = async () => {
      try {
        const [caps, rolesList, teamsRes] = await Promise.all([
          ruleService.getCapabilities(),
          (UIRegistry.getCoreDataBridge().fetchRoles?.() ?? Promise.resolve([])).catch(() => []),
          apiClient.get('/hr/teams').catch(() => ({ data: { data: [] } })),
        ]);
        setCapabilities(caps);
        setRoles(Array.isArray(rolesList) ? rolesList : []);
        setTeams(teamsRes.data?.data || []);

        if (isEdit && id) {
          const rule = await ruleService.getRuleById(id);
          if (rule) {
            // 2. Edit Fetch Mapper (Location 2 of 3-Location Field Parity)
            setFormData({
              id: rule.id,
              name: rule.name || '',
              description: rule.description || '',
              trigger_topic: rule.trigger_topic || 'TICKET_CREATED',
              condition_groups: rule.condition_groups || [],
              tags: rule.tags || [],
              actions: (rule.actions || []).map((act) => ({
                id: act.id,
                output_topic: act.output_topic || 'CONVERSATION_PARTICIPANT_ADD',
                exec_order: act.exec_order || 0,
                stop_on_failure: Boolean(act.stop_on_failure),
                config: act.config || {},
              })),
              is_active: rule.is_active !== undefined ? rule.is_active : true,
              priority: rule.priority || 0,
            });
          }
        }
      } catch (err: any) {
        showToast(err?.message || 'Failed to load rule data', 'error');
      }
    };
    init();
  }, [id, isEdit]);

  // Dirty form protection with beforeunload listener
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const updateForm = (updater: (prev: RuleDefinition) => RuleDefinition) => {
    setIsDirty(true);
    setFormData(updater);
  };

  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    const tag = tagInput.trim().replace(/^#/, '');
    if (!formData.tags.includes(tag)) {
      updateForm((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
    }
    setTagInput('');
  };

  const handleRemoveTag = (idx: number) => {
    updateForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== idx),
    }));
  };

  const handleAddConditionGroup = () => {
    const newGroup: ConditionGroup = {
      logic: 'AND',
      conditions: [{ field: '', operator: '=', value: '' }],
    };
    updateForm((prev) => ({
      ...prev,
      condition_groups: [...prev.condition_groups, newGroup],
    }));
  };

  const handleRemoveConditionGroup = (gIdx: number) => {
    updateForm((prev) => ({
      ...prev,
      condition_groups: prev.condition_groups.filter((_, i) => i !== gIdx),
    }));
  };

  const handleAddCondition = (gIdx: number) => {
    updateForm((prev) => {
      const nextGroups = [...prev.condition_groups];
      nextGroups[gIdx].conditions.push({ field: '', operator: '=', value: '' });
      return { ...prev, condition_groups: nextGroups };
    });
  };

  const handleRemoveCondition = (gIdx: number, cIdx: number) => {
    updateForm((prev) => {
      const nextGroups = [...prev.condition_groups];
      nextGroups[gIdx].conditions = nextGroups[gIdx].conditions.filter((_, i) => i !== cIdx);
      return { ...prev, condition_groups: nextGroups };
    });
  };

  const handleConditionChange = (gIdx: number, cIdx: number, field: string, value: string) => {
    updateForm((prev) => {
      const nextGroups = [...prev.condition_groups];
      (nextGroups[gIdx].conditions[cIdx] as any)[field] = value;
      return { ...prev, condition_groups: nextGroups };
    });
  };

  const handleAddAction = () => {
    const newAction: RuleAction = {
      output_topic: 'CONVERSATION_PARTICIPANT_ADD',
      exec_order: formData.actions.length,
      stop_on_failure: false,
      config: {
        resolver: 'users-by-role',
        role: 'SUPPORT_MANAGER',
        entity_name: 'ticket',
        entity_id_field: 'ticket_id',
      },
    };
    updateForm((prev) => ({
      ...prev,
      actions: [...prev.actions, newAction],
    }));
  };

  const handleRemoveAction = (aIdx: number) => {
    updateForm((prev) => ({
      ...prev,
      actions: prev.actions.filter((_, i) => i !== aIdx).map((a, i) => ({ ...a, exec_order: i })),
    }));
  };

  const handleActionChange = (aIdx: number, key: string, value: any) => {
    updateForm((prev) => {
      const nextActions = [...prev.actions];
      (nextActions[aIdx] as any)[key] = value;
      return { ...prev, actions: nextActions };
    });
  };

  const handleActionConfigChange = (aIdx: number, configKey: string, value: any) => {
    updateForm((prev) => {
      const nextActions = [...prev.actions];
      nextActions[aIdx].config = {
        ...nextActions[aIdx].config,
        [configKey]: value,
      };
      return { ...prev, actions: nextActions };
    });
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showToast('Please enter a rule name', 'error');
      return;
    }
    if (!formData.trigger_topic) {
      showToast('Please select a trigger event topic', 'error');
      return;
    }

    setSaving(true);
    try {
      // 3. Save Payload Mapper (Location 3 of 3-Location Field Parity)
      const payload: RuleDefinition = {
        name: formData.name.trim(),
        description: formData.description?.trim() || '',
        trigger_topic: formData.trigger_topic,
        condition_groups: formData.condition_groups,
        tags: formData.tags,
        actions: formData.actions.map((a, idx) => ({
          output_topic: a.output_topic,
          exec_order: idx,
          stop_on_failure: Boolean(a.stop_on_failure),
          config: a.config || {},
        })),
        is_active: formData.is_active,
        priority: Number(formData.priority) || 0,
      };

      let savedRule: RuleDefinition;
      if (isEdit && id) {
        savedRule = await ruleService.updateRule(id, payload);
        showToast('Rule updated successfully', 'success');
      } else {
        savedRule = await ruleService.createRule(payload);
        showToast('Rule created successfully', 'success');
      }

      setIsDirty(false);
      const returnSearch = new URLSearchParams(searchParams);
      if (savedRule?.id) returnSearch.set('highlightedId', savedRule.id);
      navigate(`/rules?${returnSearch.toString()}`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to save rule', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      setShowExitModal(true);
    } else {
      navigate(`/rules?${searchParams.toString()}`);
    }
  };

  return (
    <>
      {isMobile ? (
        <RuleFormPageMobile
          isEdit={isEdit}
          formData={formData}
          setFormData={(updater) => updateForm(updater as any)}
          capabilities={capabilities}
          roles={roles}
          teams={teams}
          tagInput={tagInput}
          setTagInput={setTagInput}
          onAddTag={handleAddTag}
          onRemoveTag={handleRemoveTag}
          onAddConditionGroup={handleAddConditionGroup}
          onRemoveConditionGroup={handleRemoveConditionGroup}
          onAddCondition={handleAddCondition}
          onRemoveCondition={handleRemoveCondition}
          onConditionChange={handleConditionChange}
          onAddAction={handleAddAction}
          onRemoveAction={handleRemoveAction}
          onActionChange={handleActionChange}
          onActionConfigChange={handleActionConfigChange}
          onSave={handleSave}
          onCancel={handleCancel}
          saving={saving}
        />
      ) : (
        <RuleFormPageDesktop
          isEdit={isEdit}
          formData={formData}
          setFormData={(updater) => updateForm(updater as any)}
          capabilities={capabilities}
          roles={roles}
          teams={teams}
          tagInput={tagInput}
          setTagInput={setTagInput}
          onAddTag={handleAddTag}
          onRemoveTag={handleRemoveTag}
          onAddConditionGroup={handleAddConditionGroup}
          onRemoveConditionGroup={handleRemoveConditionGroup}
          onAddCondition={handleAddCondition}
          onRemoveCondition={handleRemoveCondition}
          onConditionChange={handleConditionChange}
          onAddAction={handleAddAction}
          onRemoveAction={handleRemoveAction}
          onActionChange={handleActionChange}
          onActionConfigChange={handleActionConfigChange}
          onSave={handleSave}
          onCancel={handleCancel}
          saving={saving}
        />
      )}

      {/* Dirty Form Protection Warning Modal */}
      {showExitModal && (
        <ConfirmModal
          isOpen={true}
          title="Discard Unsaved Changes?"
          message="You have unsaved changes in this rule. Leaving now will discard all modifications."
          confirmText="Discard & Leave"
          cancelText="Continue Editing"
          variant="danger"
          onConfirm={() => {
            setIsDirty(false);
            setShowExitModal(false);
            navigate(`/rules?${searchParams.toString()}`);
          }}
          onCancel={() => setShowExitModal(false)}
        />
      )}
    </>
  );
};
