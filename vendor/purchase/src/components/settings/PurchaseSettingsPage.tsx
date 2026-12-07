import React, { useState, useEffect, useCallback } from 'react';
import { useMediaQuery, useBranch } from '@geeksman/core-ui';
import { usePurchaseAgentSettings, PurchaseAgentSettings } from '../../hooks/usePurchaseAgentSettings';
import { PurchaseSettingsPageDesktop } from './PurchaseSettingsPage.desktop';
import { PurchaseSettingsPageMobile } from './PurchaseSettingsPage.mobile';

export const PurchaseSettingsPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const branchContext = useBranch?.();
  const availableBranches = branchContext?.availableBranches || [];
  const currentContextBranch = branchContext?.activeBranch || 'HQ';
  const [activeBranch, setActiveBranch] = useState<string>(currentContextBranch);

  const branchOptions = availableBranches.length > 0
    ? availableBranches.map((b) => ({ value: b.code, label: `${b.name} (${b.code})` }))
    : [{ value: activeBranch || 'HQ', label: activeBranch || 'Head Office (HQ)' }];

  const { settings, saving, loading, updateSettings, fetchSettings } = usePurchaseAgentSettings(activeBranch);
  const [formData, setFormData] = useState<PurchaseAgentSettings>(settings);

  useEffect(() => {
    if (currentContextBranch) {
      setActiveBranch(currentContextBranch);
    }
  }, [currentContextBranch]);

  useEffect(() => {
    fetchSettings(true);
  }, [activeBranch, fetchSettings]);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleSave = useCallback(async () => {
    await updateSettings(formData);
  }, [updateSettings, formData]);

  const commonProps = {
    activeBranch,
    onBranchChange: setActiveBranch,
    branchOptions,
    formData,
    setFormData,
    saving,
    loading: loading || false,
    onSave: handleSave,
  };

  return isDesktop
    ? <PurchaseSettingsPageDesktop {...commonProps} />
    : <PurchaseSettingsPageMobile {...commonProps} />;
};

export default PurchaseSettingsPage;
