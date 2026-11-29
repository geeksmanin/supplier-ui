import React, { useState, useEffect, useCallback } from 'react';
import { useMediaQuery, useBranch } from '@geeksman/core-ui';
import { usePurchaseAgentSettings, PurchaseAgentSettings } from '../../../hooks/usePurchaseAgentSettings';
import { PurchaseAgentSettingsDrawerDesktop } from './PurchaseAgentSettingsDrawer.desktop';
import { PurchaseAgentSettingsDrawerMobile } from './PurchaseAgentSettingsDrawer.mobile';
import { PurchaseAgentSettingsDrawerViewProps } from './PurchaseAgentSettingsDrawer.types';

export interface PurchaseAgentSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  branchCode?: string;
}

export const PurchaseAgentSettingsDrawer: React.FC<PurchaseAgentSettingsDrawerProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const branchContext = useBranch?.();
  const availableBranches = branchContext?.availableBranches || [];
  const currentContextBranch = branchContext?.activeBranch || 'HQ';
  const [activeBranch, setActiveBranch] = useState<string>(props.branchCode || currentContextBranch);

  const branchOptions = availableBranches.length > 0
    ? availableBranches.map((b) => ({ value: b.code, label: `${b.name} (${b.code})` }))
    : [{ value: activeBranch || 'HQ', label: activeBranch || 'Head Office (HQ)' }];

  const { settings, saving, updateSettings, fetchSettings } = usePurchaseAgentSettings(activeBranch);
  const [formData, setFormData] = useState<PurchaseAgentSettings>(settings);

  useEffect(() => {
    if (props.branchCode) {
      setActiveBranch(props.branchCode);
    } else if (currentContextBranch) {
      setActiveBranch(currentContextBranch);
    }
  }, [props.branchCode, currentContextBranch]);

  useEffect(() => {
    fetchSettings(true);
  }, [activeBranch, fetchSettings]);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings, props.isOpen]);

  const handleSave = useCallback(async () => {
    const success = await updateSettings(formData);
    if (success) {
      props.onClose();
    }
  }, [updateSettings, formData, props.onClose]);

  if (!props.isOpen) return null;

  const viewProps: PurchaseAgentSettingsDrawerViewProps = {
    isOpen: props.isOpen,
    onClose: props.onClose,
    activeBranch,
    onBranchChange: setActiveBranch,
    branchOptions,
    formData,
    setFormData,
    saving,
    onSave: () => { handleSave(); },
  };

  return isDesktop ? (
    <PurchaseAgentSettingsDrawerDesktop {...viewProps} />
  ) : (
    <PurchaseAgentSettingsDrawerMobile {...viewProps} />
  );
};

export default PurchaseAgentSettingsDrawer;
export * from './PurchaseAgentSettingsFormFields';
export * from './PurchaseAgentSettingsDrawer.types';
