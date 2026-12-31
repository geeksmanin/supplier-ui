import React, { useState } from 'react';
import { INDIAN_STATES_GST_OPTIONS, findMatchingStateOption } from '@geeksman/core-ui';
import { fetchPostalCodeDetails } from '../../../services/postalService';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import { OrganisationFormPageProps } from '../OrganisationFormPage.types';

export function useOrganisationFormDesktopDrafts(props: OrganisationFormPageProps) {
  const {
    additionalAddresses = [],
    setAdditionalAddresses,
    addressTypeOptions,
    documentTypeOptions,
    setDocumentAttachments,
    setAddressTypeOptions,
    setDocumentTypeOptions,
    stateOptions,
    masterCreateConfig,
    setMasterCreateConfig,
    setBusinessCategoryOptions,
    setGroupOptions,
    setIndustryOptions,
    setCategoryOptions,
    setTypeOptions,
    setConstitutionOptions,
    onRefreshMasters,
  } = props;

  const { createItem } = usePicklistMaster();

  const [showAddAddrTypeModal, setShowAddAddrTypeModal] = useState(false);
  const [newAddrTypeName, setNewAddrTypeName] = useState('');
  const [addingAddrType, setAddingAddrType] = useState(false);

  const [showAddDocTypeModal, setShowAddDocTypeModal] = useState(false);
  const [newDocTypeName, setNewDocTypeName] = useState('');
  const [addingDocType, setAddingDocType] = useState(false);

  const [draftAddrType, setDraftAddrType] = useState('');
  const [draftAddrLine, setDraftAddrLine] = useState('');
  const [draftAddrLine2, setDraftAddrLine2] = useState('');
  const [draftAddrDistrict, setDraftAddrDistrict] = useState('');
  const [draftAddrCity, setDraftAddrCity] = useState('');
  const [draftAddrState, setDraftAddrState] = useState('');
  const [draftAddrPin, setDraftAddrPin] = useState('');
  const [availableAreas, setAvailableAreas] = useState<string[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const [loadingPostal, setLoadingPostal] = useState(false);
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null);

  const [draftDocName, setDraftDocName] = useState('');
  const [draftDocType, setDraftDocType] = useState('');
  const [draftDocNumber, setDraftDocNumber] = useState('');
  const [draftDocFile, setDraftDocFile] = useState<File | null>(null);

  const effectiveStateOptions = stateOptions && stateOptions.length > 0 ? stateOptions : INDIAN_STATES_GST_OPTIONS;

  const handleCreateAddrType = async () => {
    if (!newAddrTypeName.trim()) return;
    setAddingAddrType(true);
    try {
      const code = newAddrTypeName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_');
      await createItem('/contacts/address-types', { code, name: newAddrTypeName.trim(), status: 'ACTIVE' });
      const newOpt = { value: newAddrTypeName.trim(), label: newAddrTypeName.trim() };
      if (setAddressTypeOptions) setAddressTypeOptions(prev => [...prev, newOpt]);
      setDraftAddrType(newAddrTypeName.trim());
      setNewAddrTypeName('');
      setShowAddAddrTypeModal(false);
    } finally {
      setAddingAddrType(false);
    }
  };

  const handleCreateDocType = async () => {
    if (!newDocTypeName.trim()) return;
    setAddingDocType(true);
    try {
      const code = newDocTypeName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_');
      await createItem('/contacts/document-types', { code, name: newDocTypeName.trim(), status: 'ACTIVE' });
      const newOpt = { value: newDocTypeName.trim(), label: newDocTypeName.trim() };
      if (setDocumentTypeOptions) setDocumentTypeOptions(prev => [...prev, newOpt]);
      setDraftDocType(newDocTypeName.trim());
      setNewDocTypeName('');
      setShowAddDocTypeModal(false);
    } finally {
      setAddingDocType(false);
    }
  };

  const handlePincodeChange = async (pinValue: string) => {
    const cleanPin = pinValue.replace(/\D/g, '').slice(0, 6);
    setDraftAddrPin(cleanPin);
    if (cleanPin.length !== 6) {
      setAvailableAreas([]);
      setAvailableDistricts([]);
      return;
    }
    setLoadingPostal(true);
    try {
      const details = await fetchPostalCodeDetails(cleanPin);
      if (details) {
        if (details.districts && details.districts.length > 0) {
          setAvailableDistricts(details.districts);
          setDraftAddrDistrict(details.districts[0]);
        } else if (details.city) {
          setDraftAddrDistrict(details.city);
        }
        if (details.city) setDraftAddrCity(details.city);
        if (details.state) {
          const matched = findMatchingStateOption(details.state, effectiveStateOptions);
          setDraftAddrState(matched ? matched.value : details.state);
        }
        if (details.areas && details.areas.length > 0) {
          setAvailableAreas(details.areas);
          if (!draftAddrLine2) setDraftAddrLine2(details.areas[0]);
        }
      }
    } finally {
      setLoadingPostal(false);
    }
  };

  const handleEditAddress = (index: number) => {
    const addr = additionalAddresses[index];
    if (!addr) return;
    setEditingAddressIndex(index);
    setDraftAddrType(addr.type || '');
    setDraftAddrLine(addr.line1 || '');
    setDraftAddrLine2(addr.line2 || '');
    setDraftAddrDistrict(addr.district || '');
    setDraftAddrCity(addr.city || '');
    setDraftAddrState(addr.state || '');
    setDraftAddrPin(addr.pinCode || '');
    if (addr.district && !availableDistricts.includes(addr.district)) {
      setAvailableDistricts(prev => [addr.district!, ...prev]);
    } else if (addr.city && !availableDistricts.includes(addr.city)) {
      setAvailableDistricts(prev => [addr.city, ...prev]);
    }
    if (addr.line2 && !availableAreas.includes(addr.line2)) {
      setAvailableAreas(prev => [addr.line2, ...prev]);
    }
  };

  const handleCancelAddressEdit = () => {
    setEditingAddressIndex(null);
    setDraftAddrType('');
    setDraftAddrLine('');
    setDraftAddrLine2('');
    setDraftAddrDistrict('');
    setDraftAddrCity('');
    setDraftAddrState('');
    setDraftAddrPin('');
  };

  const handleSaveAddress = () => {
    if (!draftAddrLine.trim()) return;
    const selectedType = draftAddrType || (addressTypeOptions && addressTypeOptions.length > 0 ? addressTypeOptions[0].value : 'General Address');
    if (editingAddressIndex !== null) {
      if (setAdditionalAddresses) {
        setAdditionalAddresses(prev =>
          prev.map((item, idx) =>
            idx !== editingAddressIndex
              ? item
              : {
                  ...item,
                  type: selectedType,
                  line1: draftAddrLine.trim(),
                  line2: draftAddrLine2.trim(),
                  district: draftAddrDistrict.trim(),
                  city: draftAddrCity.trim(),
                  state: draftAddrState.trim(),
                  pinCode: draftAddrPin.trim(),
                }
          )
        );
      }
      setEditingAddressIndex(null);
    } else if (setAdditionalAddresses) {
      setAdditionalAddresses(prev => [
        ...prev,
        {
          id: String(Date.now()),
          type: selectedType,
          line1: draftAddrLine.trim(),
          line2: draftAddrLine2.trim(),
          district: draftAddrDistrict.trim(),
          city: draftAddrCity.trim(),
          state: draftAddrState.trim(),
          pinCode: draftAddrPin.trim(),
        },
      ]);
    }
    setDraftAddrType('');
    setDraftAddrLine('');
    setDraftAddrLine2('');
    setDraftAddrDistrict('');
    setDraftAddrCity('');
    setDraftAddrState('');
    setDraftAddrPin('');
  };

  const handleRemoveAddress = (index: number) => {
    if (setAdditionalAddresses) setAdditionalAddresses(prev => prev.filter((_, i) => i !== index));
    if (editingAddressIndex === index) handleCancelAddressEdit();
    else if (editingAddressIndex !== null && editingAddressIndex > index) setEditingAddressIndex(editingAddressIndex - 1);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setDraftDocFile(file);
      if (!draftDocName) setDraftDocName(file.name);
    }
  };

  const handleAddDocument = () => {
    if (!draftDocName.trim() && !draftDocFile) return;
    const fileName = draftDocFile ? draftDocFile.name : draftDocName.trim();
    const fileSizeFormatted = draftDocFile ? `${(draftDocFile.size / 1024).toFixed(1)} KB` : 'N/A';
    const selectedDocType = draftDocType || (documentTypeOptions && documentTypeOptions.length > 0 ? documentTypeOptions[0].value : 'Document');
    if (setDocumentAttachments) {
      setDocumentAttachments(prev => [
        ...prev,
        {
          id: String(Date.now()),
          name: fileName,
          docType: selectedDocType,
          fileSize: fileSizeFormatted,
          number: draftDocNumber,
          uploadedAt: new Date().toISOString().split('T')[0],
        },
      ]);
    }
    setDraftDocName('');
    setDraftDocNumber('');
    setDraftDocFile(null);
  };

  const handleRemoveDocument = (index: number) => {
    if (setDocumentAttachments) setDocumentAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const resetDraftFields = () => {
    handleCancelAddressEdit();
    setAvailableAreas([]);
    setAvailableDistricts([]);
    setDraftDocName('');
    setDraftDocType('');
    setDraftDocNumber('');
    setDraftDocFile(null);
  };

  const handleMasterCreateSuccess = async (newItem: any) => {
    if (!masterCreateConfig) return;
    const resolvedName = newItem.name || newItem.id;
    const appendOpt = (setter?: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>) => {
      if (!setter) return;
      setter(prev => (prev.some(o => o.value === resolvedName) ? prev : [...prev, { value: resolvedName, label: resolvedName }]));
    };
    if (masterCreateConfig.type === 'business-categories') appendOpt(setBusinessCategoryOptions);
    else if (masterCreateConfig.type === 'organisation-groups') appendOpt(setGroupOptions);
    else if (masterCreateConfig.type === 'industries') appendOpt(setIndustryOptions);
    else if (masterCreateConfig.type === 'organisation-categories') appendOpt(setCategoryOptions);
    else if (masterCreateConfig.type === 'organisation-types') appendOpt(setTypeOptions);
    else if (masterCreateConfig.type === 'constitution-types') appendOpt(setConstitutionOptions);
    masterCreateConfig.onSuccess(resolvedName);
    if (onRefreshMasters) await onRefreshMasters();
    if (setMasterCreateConfig) setMasterCreateConfig({ ...masterCreateConfig, isOpen: false });
  };

  const parentSelectProps = { parentSelectConfig: (props as any)['asyncParentConfig'] };

  return {
    parentSelectProps,
    showAddAddrTypeModal, setShowAddAddrTypeModal, newAddrTypeName, setNewAddrTypeName, addingAddrType, handleCreateAddrType,
    showAddDocTypeModal, setShowAddDocTypeModal, newDocTypeName, setNewDocTypeName, addingDocType, handleCreateDocType,
    draftAddrType, setDraftAddrType, draftAddrLine, setDraftAddrLine, draftAddrLine2, setDraftAddrLine2,
    draftAddrDistrict, setDraftAddrDistrict, draftAddrCity, setDraftAddrCity, draftAddrState, setDraftAddrState,
    draftAddrPin, availableAreas, availableDistricts, loadingPostal, effectiveStateOptions,
    editingAddressIndex, handlePincodeChange, handleEditAddress, handleCancelAddressEdit, handleSaveAddress, handleRemoveAddress,
    draftDocName, setDraftDocName, draftDocType, setDraftDocType, draftDocNumber, setDraftDocNumber, draftDocFile,
    handleFileChange, handleAddDocument, handleRemoveDocument, resetDraftFields, handleMasterCreateSuccess,
  };
}
