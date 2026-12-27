import { useState, useEffect, useRef } from 'react';
import { apiClient } from '../api/client';
import { useToast } from './Toast/Toast';
import { useShortcutAction, useShortcutScope } from '../shortcuts';
import type { QuickMasterModalProps } from './QuickMasterModal.types';

export function useQuickMasterModal({
  isOpen,
  onClose,
  title,
  endpoint,
  initialName = '',
  extraPayload = {},
  onValidateCode,
  onSuccess,
}: QuickMasterModalProps) {
  const { showToast } = useToast();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);

  const [name, setName] = useState(initialName);
  const [autoGenerateCode, setAutoGenerateCode] = useState(true);
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [validatingCode, setValidatingCode] = useState(false);
  const [codeExists, setCodeExists] = useState(false);
  const [hasValidatedCode, setHasValidatedCode] = useState(false);

  const generateCodeFromName = (val: string) =>
    val.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_').replace(/_+/g, '_').substring(0, 50);

  // Guarded open-edge reset so parent re-renders never wipe user input
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      setName(initialName || '');
      setAutoGenerateCode(true);
      setCode('');
      setDescription('');
      setCodeExists(false);
      setValidatingCode(false);
      setHasValidatedCode(false);
      setTimeout(() => {
        nameInputRef.current?.focus();
        nameInputRef.current?.select();
      }, 50);
    } else if (!isOpen) {
      wasOpenRef.current = false;
    }
  }, [isOpen, initialName]);

  useEffect(() => {
    const trimmedCode = code.trim();
    if (!isOpen || autoGenerateCode || !trimmedCode || !onValidateCode) {
      setCodeExists(false);
      setValidatingCode(false);
      setHasValidatedCode(false);
      return;
    }
    const timer = setTimeout(async () => {
      setValidatingCode(true);
      try {
        const exists = await onValidateCode(trimmedCode);
        setCodeExists(Boolean(exists));
        setHasValidatedCode(true);
      } catch {
        setCodeExists(false);
      } finally {
        setValidatingCode(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [code, autoGenerateCode, onValidateCode, isOpen]);

  useShortcutScope('modal:quick-master', isOpen);
  useShortcutAction('modal.quick_master.close', onClose, {
    scope: 'modal:quick-master',
    defaultShortcut: 'escape',
    label: 'Close Quick Master',
    allowInInput: true,
    enabled: isOpen,
  });

  const handleToggleAutoGenerate = (checked: boolean) => {
    setAutoGenerateCode(checked);
    if (checked) {
      setCode('');
    } else if (!code.trim()) {
      setCode(generateCodeFromName(name));
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      showToast('Name is required', 'error');
      return;
    }
    if (!autoGenerateCode && !code.trim()) {
      showToast('Code is required when auto-generation is disabled', 'error');
      return;
    }
    if (!autoGenerateCode && codeExists) {
      showToast('Code already exists. Please choose a unique code.', 'error');
      return;
    }

    setSaving(true);
    try {
      const finalCode = autoGenerateCode ? '' : code.trim();
      const payload = {
        name: name.trim(),
        code: finalCode,
        auto_generate_code: autoGenerateCode,
        description: description.trim(),
        status: 'ACTIVE',
        sort_order: 1,
        ...extraPayload,
      };
      const res = await apiClient.post(endpoint, payload);
      const created = res.data?.data || {};
      const newId = created.id || created.ID || created.code || payload.name;
      const newName = created.name || payload.name;

      showToast(`${title} created successfully`, 'success');
      onSuccess({
        id: String(newId),
        name: String(newName),
        code: String(created.code || finalCode),
      });
      onClose();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || `Failed to create ${title}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  return {
    nameInputRef,
    name,
    setName,
    description,
    setDescription,
    autoGenerateCode,
    handleToggleAutoGenerate,
    code,
    setCode,
    saving,
    validatingCode,
    codeExists,
    hasValidatedCode,
    handleSave,
  };
}
