import React, { useCallback } from 'react';
import type { OrganisationListDrawersProps } from './OrganisationListDrawers.types';

export function useOrganisationListDrawers(props: OrganisationListDrawersProps) {
  const {
    selectedOrg,
    licType,
    licHeading,
    licNumber,
    licProduct,
    licValidUpto,
    licIssueDate,
    licStatus,
    licAttachmentName,
    setLicAttachmentName,
    setLicensesMap,
    logActivity,
    showToast,
    setShowLicenseDrawer,
    masterCreateConfig,
    setMasterCreateConfig,
    masterCodeExists,
    handleCreateMaster,
  } = props;

  const handleIssueLicenseSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedOrg) return;
      const newLic = {
        id: `l_${selectedOrg.id}_${licNumber || Date.now()}`,
        orgId: selectedOrg.id,
        licenseType: licType,
        licenseHeading: licHeading,
        licenseNumber: licNumber || 'LIC-' + selectedOrg.code + '-' + Date.now().toString().slice(-4),
        assignedProduct: licProduct,
        validUpto: licValidUpto || new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
        issueDate: licIssueDate,
        status: licStatus,
        attachmentName: licAttachmentName || undefined,
      };
      setLicensesMap((prev: any) => ({ ...prev, [selectedOrg.id]: [...(prev[selectedOrg.id] || []), newLic] }));
      logActivity(selectedOrg.id, 'License Renewed', `Created license number: ${newLic.licenseNumber}`);
      showToast('License key registered successfully', 'success');
      setLicAttachmentName('');
      setShowLicenseDrawer(false);
    },
    [
      selectedOrg,
      licType,
      licHeading,
      licNumber,
      licProduct,
      licValidUpto,
      licIssueDate,
      licStatus,
      licAttachmentName,
      setLicensesMap,
      logActivity,
      showToast,
      setLicAttachmentName,
      setShowLicenseDrawer,
    ]
  );

  const handleMasterCreateSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!masterCreateConfig?.name?.trim() || !masterCreateConfig?.code?.trim()) return;
      if (masterCodeExists) return;
      const payload: any = {
        code: masterCreateConfig.code,
        name: masterCreateConfig.name,
        description: masterCreateConfig.description,
        sort_order: masterCreateConfig.sort_order,
        status: masterCreateConfig.status,
      };
      if (masterCreateConfig.type === 'document-types' || masterCreateConfig.type === 'address-types') {
        payload.owner_entity = 'ORGANISATION';
      }
      const newId = await handleCreateMaster(masterCreateConfig.type, payload);
      if (newId) {
        masterCreateConfig.onSuccess(newId);
      }
      setMasterCreateConfig(null);
    },
    [masterCreateConfig, masterCodeExists, handleCreateMaster, setMasterCreateConfig]
  );

  return {
    handleIssueLicenseSubmit,
    handleMasterCreateSubmit,
  };
}
