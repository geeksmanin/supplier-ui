import React, { useState } from 'react';
import { useBusinessProfileAgent } from '../../../hooks/useBusinessProfileAgent';
import type { StatutoryLicenseCardProps } from './types';

export function useStatutoryLicenseCard({
  organisationId,
  data,
  initialData,
  onUpdate,
}: StatutoryLicenseCardProps) {
  const effectiveData = data || initialData || {};
  const { saveStatutory, loading } = useBusinessProfileAgent();
  const [isEditing, setIsEditing] = useState(false);
  const [gstin, setGstin] = useState(effectiveData.gstin || '');
  const [pan, setPan] = useState(effectiveData.pan || '');
  const [drugLicense, setDrugLicense] = useState(effectiveData.drug_license_no || '');
  const [fssai, setFssai] = useState(effectiveData.fssai_no || '');
  const [msme, setMsme] = useState(effectiveData.msme_no || '');
  const [documents, setDocuments] = useState(effectiveData.documents || []);

  const handleSave = async () => {
    const payload = {
      gstin: gstin.trim().toUpperCase(),
      pan: pan.trim().toUpperCase(),
      drug_license_no: drugLicense.trim(),
      fssai_no: fssai.trim(),
      msme_no: msme.trim(),
      documents,
    };
    await saveStatutory(organisationId, payload);
    if (onUpdate) {
      onUpdate({ ...data, ...payload });
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const newDoc = {
      document_type: docType,
      file_name: file.name,
      file_size: file.size,
      mime_type: file.type,
    };
    setDocuments((prev: any[]) => [...prev.filter((d: any) => d.document_type !== docType), newDoc]);
  };

  return {
    effectiveData,
    loading,
    isEditing,
    setIsEditing,
    gstin,
    setGstin,
    pan,
    setPan,
    drugLicense,
    setDrugLicense,
    fssai,
    setFssai,
    msme,
    setMsme,
    documents,
    setDocuments,
    handleSave,
    handleKeyDown,
    handleFileChange,
  };
}

export type UseStatutoryLicenseCardReturn = ReturnType<typeof useStatutoryLicenseCard>;
