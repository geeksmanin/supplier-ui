import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../../api/client';
import { useToast } from '../Toast/Toast';
import { useFormKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { saveStoredFormDefaults, getStoredFormDefaults } from '../../utils/defaultsStore';
import { FormDefaultFieldDefinition } from './FormDefaultsConfig.types';

export interface ActiveQuickMasterModal {
  isOpen: boolean;
  title: string;
  endpoint: string;
  initialName: string;
  masterTabUrl?: string;
  fieldKey: string;
  field: FormDefaultFieldDefinition;
}

export async function fetchFormConfiguration(formKey: string): Promise<any> {
  const res = await apiClient.get(`/form-configurations/${formKey}`);
  return res.data?.data?.config || null;
}

export async function saveFormConfiguration(formKey: string, config: any): Promise<any> {
  const res = await apiClient.put(`/form-configurations/${formKey}`, { config });
  return res.data?.data || res.data;
}

export function useFormDefaultsConfig(
  formKey: string,
  fields: FormDefaultFieldDefinition[],
  onSaveSuccess?: () => void
) {
  const { showToast } = useToast();
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [fieldOptions, setFieldOptions] = useState<Record<string, { value: string; label: string }[]>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<ActiveQuickMasterModal | null>(null);

  const loadOptionsForField = useCallback(async (field: FormDefaultFieldDefinition) => {
    if (field.options) {
      setFieldOptions(prev => ({ ...prev, [field.fieldKey]: field.options || [] }));
      return;
    }
    if (field.optionsLoader) {
      try {
        const opts = await field.optionsLoader();
        setFieldOptions(prev => ({ ...prev, [field.fieldKey]: opts }));
      } catch (err) {
        console.error(`Failed to load options for ${field.fieldKey}:`, err);
      }
      return;
    }
    if (field.picklistEndpoint) {
      try {
        const res = await apiClient.get(field.picklistEndpoint);
        const data = res.data?.data || [];
        const opts = (Array.isArray(data) ? data : []).map((item: any) => ({
          value: item.id || item.ID || item.code || item.name,
          label: item.name || item.label || item.display_name || item.title || item.code || item.id,
        }));
        setFieldOptions(prev => ({ ...prev, [field.fieldKey]: opts }));
      } catch (err) {
        console.error(`Failed to fetch picklist from ${field.picklistEndpoint}:`, err);
      }
    }
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all(fields.map(f => loadOptionsForField(f)));

      const cached = await getStoredFormDefaults(formKey);
      if (cached?.data) {
        setFormValues(cached.data);
      }

      try {
        const serverConfig = (await fetchFormConfiguration(formKey)) || {};
        if (serverConfig && Object.keys(serverConfig).length > 0) {
          setFormValues(serverConfig);
          await saveStoredFormDefaults(formKey, serverConfig);
        }
      } catch (err: any) {
        if (err.response?.status !== 404) {
          console.warn(`Failed to load form configurations for ${formKey}:`, err);
        }
      }
      setIsDirty(false);
    } catch (err) {
      console.error(`Failed to initialize form defaults for ${formKey}:`, err);
    } finally {
      setLoading(false);
    }
  }, [formKey, fields, loadOptionsForField]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveFormConfiguration(formKey, formValues);
      await saveStoredFormDefaults(formKey, formValues);

      window.dispatchEvent(
        new CustomEvent('form_defaults_updated', {
          detail: { formKey, config: formValues },
        })
      );

      setIsDirty(false);
      showToast('Form defaults saved successfully', 'success');
      onSaveSuccess?.();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save form defaults', 'error');
    } finally {
      setSaving(false);
    }
  };

  useFormKeyboardShortcuts({
    onSave: handleSave,
  });

  return {
    formValues,
    setFormValues,
    fieldOptions,
    loading,
    saving,
    isDirty,
    setIsDirty,
    activeModal,
    setActiveModal,
    loadOptionsForField,
    loadAllData,
    handleSave,
  };
}
