import React, { useState, useEffect, useRef } from 'react';
import { INDIAN_STATES_GST_OPTIONS, findMatchingStateOption, useToast } from '@geeksman/core-ui';
import { fetchPostalCodeDetails } from '../../../services/postalService';
import { ContactFormData, LinkedOrganisationItem } from './contactForm.types';

interface UseContactFormDraftSectionsParams {
  formData: ContactFormData;
  stateOptions: Array<{ value: string; label: string }>;
  addressTypeOptions: Array<{ value: string; label: string }>;
  setAddressTypeOptions: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  documentTypeOptions: Array<{ value: string; label: string }>;
  setDocumentTypeOptions: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  createItem: (endpoint: string, payload: any) => Promise<any>;
  handleChange: (fields: any) => void;
}

export function useContactFormDraftSections({
  formData,
  stateOptions,
  addressTypeOptions,
  setAddressTypeOptions,
  documentTypeOptions,
  setDocumentTypeOptions,
  createItem,
  handleChange,
}: UseContactFormDraftSectionsParams) {
  const { showToast } = useToast();
  const [draftAddrType, setDraftAddrType] = useState(formData.draft_address?.type || '');
  const [draftAddrLine, setDraftAddrLine] = useState(formData.draft_address?.line || '');
  const [draftAddrArea, setDraftAddrArea] = useState(formData.draft_address?.area || '');
  const [draftAddrDistrict, setDraftAddrDistrict] = useState(formData.draft_address?.district || '');
  const [draftAddrState, setDraftAddrState] = useState(formData.draft_address?.state || '');
  const [draftAddrCity, setDraftAddrCity] = useState(formData.draft_address?.city || '');
  const [draftAddrPin, setDraftAddrPin] = useState(formData.draft_address?.pincode || '');
  const [availableAreas, setAvailableAreas] = useState<string[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const [loadingPostal, setLoadingPostal] = useState(false);
  const lastDraftAddrRef = useRef<any>(formData.draft_address || null);
  const orgLabelCacheRef = useRef<Record<string, string>>({});

  const [draftDocType, setDraftDocType] = useState('');
  const [draftDocFile, setDraftDocFile] = useState<File | null>(null);
  const [draftDocName, setDraftDocName] = useState('');

  const [draftOrgId, setDraftOrgId] = useState('');
  const [draftOrgName, setDraftOrgName] = useState('');
  const [draftOrgDesignation, setDraftOrgDesignation] = useState('');
  const [draftOrgDepartment, setDraftOrgDepartment] = useState('');
  const [draftOrgIsPrimary, setDraftOrgIsPrimary] = useState(false);
  const [draftOrgIsPOC, setDraftOrgIsPOC] = useState(false);

  const [showAddAddrTypeModal, setShowAddAddrTypeModal] = useState(false);
  const [newAddrTypeName, setNewAddrTypeName] = useState('');
  const [addingAddrType, setAddingAddrType] = useState(false);
  const [showAddDocTypeModal, setShowAddDocTypeModal] = useState(false);
  const [newDocTypeName, setNewDocTypeName] = useState('');
  const [addingDocType, setAddingDocType] = useState(false);

  useEffect(() => {
    if (formData.draft_address && formData.draft_address !== lastDraftAddrRef.current) {
      lastDraftAddrRef.current = formData.draft_address;
      setDraftAddrPin(formData.draft_address.pincode || '');
      setDraftAddrDistrict(formData.draft_address.district || '');
      setDraftAddrCity(formData.draft_address.city || '');
      setDraftAddrState(formData.draft_address.state || '');
      setDraftAddrLine(formData.draft_address.line || '');
      setDraftAddrArea(formData.draft_address.area || '');
      setDraftAddrType(formData.draft_address.type || '');
    }
  }, [formData.draft_address]);

  const updateDraftAddress = (updates: Partial<{ type: string; line: string; area: string; district: string; city: string; state: string; pincode: string }>) => {
    const nextDraft = {
      type: draftAddrType,
      line: draftAddrLine,
      area: draftAddrArea,
      district: draftAddrDistrict,
      city: draftAddrCity,
      state: draftAddrState,
      pincode: draftAddrPin,
      ...updates
    };
    lastDraftAddrRef.current = nextDraft;
    handleChange({ draft_address: nextDraft });
  };

  const handlePincodeChange = async (pinValue: string) => {
    const cleanPin = pinValue.replace(/\D/g, '').slice(0, 6);
    setDraftAddrPin(cleanPin);
    updateDraftAddress({ pincode: cleanPin });

    if (cleanPin.length === 6) {
      setLoadingPostal(true);
      try {
        const details = await fetchPostalCodeDetails(cleanPin);
        if (details) {
          let updatedDistrict = draftAddrDistrict;
          let updatedCity = draftAddrCity;
          let updatedState = draftAddrState;
          let updatedArea = draftAddrArea;

          if (details.districts && details.districts.length > 0) {
            setAvailableDistricts(details.districts);
            setDraftAddrDistrict(details.districts[0]);
            updatedDistrict = details.districts[0];
          } else if (details.city) {
            setDraftAddrDistrict(details.city);
            updatedDistrict = details.city;
          }

          if (details.city) {
            setDraftAddrCity(details.city);
            updatedCity = details.city;
          }
          if (details.state) {
            const matched = findMatchingStateOption(details.state, stateOptions);
            const stVal = matched ? matched.value : details.state;
            setDraftAddrState(stVal);
            updatedState = stVal;
          }
          if (details.areas && details.areas.length > 0) {
            setAvailableAreas(details.areas);
            if (!draftAddrArea) {
              setDraftAddrArea(details.areas[0]);
              updatedArea = details.areas[0];
            }
          }
          updateDraftAddress({ pincode: cleanPin, district: updatedDistrict, city: updatedCity, state: updatedState, area: updatedArea });
        }
      } finally {
        setLoadingPostal(false);
      }
    } else {
      setAvailableAreas([]);
      setAvailableDistricts([]);
    }
  };

  const handleMobileAddressPincodeChange = async (idx: number, pinValue: string) => {
    const pin = pinValue.replace(/\D/g, '').slice(0, 6);
    const updated = [...formData.addresses];
    updated[idx].postal_code = pin;
    handleChange({ addresses: updated });
    if (pin.length === 6) {
      const details = await fetchPostalCodeDetails(pin);
      if (details) {
        const nextAddrs = [...formData.addresses];
        if (nextAddrs[idx]) {
          if (details.districts && details.districts.length > 0) {
            nextAddrs[idx].district = details.districts[0];
          } else if (details.city) {
            nextAddrs[idx].district = details.city;
          }
          if (details.city) nextAddrs[idx].city = details.city;
          if (details.state) {
            const matched = findMatchingStateOption(details.state, INDIAN_STATES_GST_OPTIONS);
            nextAddrs[idx].state = matched ? matched.value : details.state;
          }
          handleChange({ addresses: nextAddrs });
        }
      }
    }
  };

  const handleCreateAddrType = async () => {
    if (!newAddrTypeName.trim()) return;
    setAddingAddrType(true);
    try {
      const code = newAddrTypeName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_');
      await createItem('/contacts/address-types', { code, name: newAddrTypeName.trim(), status: 'ACTIVE' });
      const newOpt = { value: newAddrTypeName.trim(), label: newAddrTypeName.trim() };
      setAddressTypeOptions(prev => [...prev, newOpt]);
      setDraftAddrType(newAddrTypeName.trim());
      setNewAddrTypeName('');
      setShowAddAddrTypeModal(false);
    } catch (err) {
      console.error('Failed to create address type:', err);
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
      setDocumentTypeOptions(prev => [...prev, newOpt]);
      setDraftDocType(newDocTypeName.trim());
      setNewDocTypeName('');
      setShowAddDocTypeModal(false);
    } catch (err) {
      console.error('Failed to create document type:', err);
    } finally {
      setAddingDocType(false);
    }
  };

  const handleAddAddress = () => {
    if (!draftAddrLine.trim() && !draftAddrPin.trim()) return;
    const selectedType = draftAddrType || (addressTypeOptions.length > 0 ? addressTypeOptions[0].value : 'General Address');
    const newAddr = {
      id: String(Date.now()),
      type: selectedType,
      address_line1: draftAddrLine.trim(),
      address_line2: draftAddrArea.trim(),
      district: draftAddrDistrict.trim(),
      city: draftAddrCity.trim(),
      state: draftAddrState.trim(),
      postal_code: draftAddrPin.trim(),
      country: 'India',
      is_default: (formData.addresses || []).length === 0
    };
    const clearedDraft = { type: '', line: '', area: '', district: '', city: '', state: '', pincode: '' };
    lastDraftAddrRef.current = clearedDraft;
    handleChange({
      addresses: [...(formData.addresses || []), newAddr],
      draft_address: clearedDraft
    });
    setDraftAddrLine(''); setDraftAddrArea(''); setDraftAddrDistrict(''); setDraftAddrCity(''); setDraftAddrState(''); setDraftAddrPin('');
    setAvailableAreas([]); setAvailableDistricts([]);
  };

  const handleRemoveAddress = (idx: number) => {
    handleChange({ addresses: (formData.addresses || []).filter((_: any, i: number) => i !== idx) });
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
    const fileSize = draftDocFile ? `${(draftDocFile.size / 1024).toFixed(1)} KB` : 'N/A';
    const selectedDocType = draftDocType || (documentTypeOptions.length > 0 ? documentTypeOptions[0].value : 'Document');
    const newDoc = {
      id: String(Date.now()),
      name: fileName,
      document_type: selectedDocType,
      docType: selectedDocType,
      fileSize,
      file_id: '',
      uploadedAt: new Date().toISOString().split('T')[0]
    };
    handleChange({ documents: [...(formData.documents || []), newDoc] });
    setDraftDocName(''); setDraftDocFile(null);
  };

  const handleRemoveDocument = (idx: number) => {
    handleChange({ documents: (formData.documents || []).filter((_: any, i: number) => i !== idx) });
  };

  const handleAddLinkedOrg = () => {
    if (!draftOrgId) {
      showToast('Please select an Organisation first', 'error');
      return;
    }
    if (!draftOrgDesignation.trim()) {
      showToast('Please select a Designation before linking an organisation', 'error');
      return;
    }
    const name = draftOrgName || orgLabelCacheRef.current[draftOrgId] || draftOrgId;
    const newOrg = {
      organisation_id: draftOrgId,
      organisation_name: name,
      designation: draftOrgDesignation.trim(),
      department: draftOrgDepartment.trim(),
      is_primary: draftOrgIsPrimary,
      is_poc: draftOrgIsPOC
    };

    const existing = formData.linked_organisations || [];
    const existingIdx = existing.findIndex((item: LinkedOrganisationItem) => item.organisation_id === draftOrgId);
    const updated = existingIdx >= 0
      ? existing.map((item: LinkedOrganisationItem, i: number) => (i === existingIdx ? { ...item, ...newOrg } : item))
      : [...existing, newOrg];

    handleChange({ linked_organisations: updated });
    setDraftOrgId('');
    setDraftOrgName('');
    setDraftOrgDesignation('');
    setDraftOrgDepartment('');
    setDraftOrgIsPrimary(false);
    setDraftOrgIsPOC(false);
  };

  const handleUpdateLinkedOrg = (idx: number, updates: Partial<LinkedOrganisationItem>) => {
    const updated = (formData.linked_organisations || []).map((item: LinkedOrganisationItem, i: number) =>
      i === idx ? { ...item, ...updates } : item
    );
    handleChange({ linked_organisations: updated });
  };

  const handleRemoveLinkedOrg = (idx: number) => {
    handleChange({
      linked_organisations: (formData.linked_organisations || []).filter((_: LinkedOrganisationItem, i: number) => i !== idx)
    });
  };

  const resetSectionDrafts = () => {
    lastDraftAddrRef.current = { type: '', line: '', area: '', district: '', city: '', state: '', pincode: '' };
    setDraftAddrLine('');
    setDraftAddrArea('');
    setDraftAddrDistrict('');
    setDraftAddrCity('');
    setDraftAddrState('');
    setDraftAddrPin('');
    setDraftAddrType('');
    setAvailableAreas([]);
    setAvailableDistricts([]);
    setDraftDocName('');
    setDraftDocType('');
    setDraftDocFile(null);
  };

  return {
    draftAddrType,
    setDraftAddrType,
    draftAddrLine,
    setDraftAddrLine,
    draftAddrArea,
    setDraftAddrArea,
    draftAddrDistrict,
    setDraftAddrDistrict,
    draftAddrState,
    setDraftAddrState,
    draftAddrCity,
    setDraftAddrCity,
    draftAddrPin,
    availableAreas,
    setAvailableAreas,
    availableDistricts,
    loadingPostal,
    updateDraftAddress,
    handlePincodeChange,
    handleMobileAddressPincodeChange,
    orgLabelCacheRef,
    draftDocType,
    setDraftDocType,
    draftDocFile,
    draftDocName,
    setDraftDocName,
    draftOrgId,
    setDraftOrgId,
    draftOrgName,
    setDraftOrgName,
    draftOrgDesignation,
    setDraftOrgDesignation,
    draftOrgDepartment,
    setDraftOrgDepartment,
    draftOrgIsPrimary,
    setDraftOrgIsPrimary,
    draftOrgIsPOC,
    setDraftOrgIsPOC,
    showAddAddrTypeModal,
    setShowAddAddrTypeModal,
    newAddrTypeName,
    setNewAddrTypeName,
    addingAddrType,
    showAddDocTypeModal,
    setShowAddDocTypeModal,
    newDocTypeName,
    setNewDocTypeName,
    addingDocType,
    handleCreateAddrType,
    handleCreateDocType,
    handleAddAddress,
    handleRemoveAddress,
    handleFileChange,
    handleAddDocument,
    handleRemoveDocument,
    handleAddLinkedOrg,
    handleUpdateLinkedOrg,
    handleRemoveLinkedOrg,
    resetSectionDrafts,
  };
}
