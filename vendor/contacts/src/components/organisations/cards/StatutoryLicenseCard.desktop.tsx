import React, { useState } from 'react';
import { FileText, Edit2, Check, X, Upload, Paperclip } from 'lucide-react';
import { useBusinessProfileAgent } from '../../../hooks/useBusinessProfileAgent';
import { StatutoryLicenseCardProps } from './types';
import './ProfileAgentCards.css';

export const StatutoryLicenseCardDesktop: React.FC<StatutoryLicenseCardProps> = ({
  organisationId,
  data,
  initialData,
  onUpdate,
}) => {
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
      uploaded_at: new Date().toISOString(),
    };
    const updatedDocs = [...documents.filter((d) => d.document_type !== docType), newDoc];
    setDocuments(updatedDocs);
  };

  return (
    <div className="profile-card-container" onKeyDown={isEditing ? handleKeyDown : undefined}>
      <div className="profile-card-header">
        <div className="profile-card-header-left">
          <div className="profile-card-icon-wrap profile-card-icon-statutory">
            <FileText size={18} />
          </div>
          <div>
            <h5 className="profile-card-title">Statutory & Compliance Licenses</h5>
            <span className="profile-card-subtitle">Tax numbers and trade licenses</span>
          </div>
        </div>

        {!isEditing && (
          <button type="button" onClick={() => setIsEditing(true)} className="profile-card-btn-action">
            <Edit2 size={13} /> Edit
          </button>
        )}
      </div>

      {!isEditing ? (
        <div>
          <div className="profile-card-grid-2">
            <div className="profile-card-stat-box">
              <span className="profile-card-stat-label">GSTIN</span>
              <span className="profile-card-stat-val profile-card-stat-mono">{effectiveData.gstin || '—'}</span>
            </div>
            <div className="profile-card-stat-box">
              <span className="profile-card-stat-label">PAN</span>
              <span className="profile-card-stat-val profile-card-stat-mono">
                {effectiveData.pan || (effectiveData.gstin ? effectiveData.gstin.substring(2, 12) : '—')}
              </span>
            </div>
            <div className="profile-card-stat-box">
              <span className="profile-card-stat-label">Drug License No.</span>
              <span className="profile-card-stat-val">{effectiveData.drug_license_no || 'Not Registered'}</span>
            </div>
            <div className="profile-card-stat-box">
              <span className="profile-card-stat-label">FSSAI No.</span>
              <span className="profile-card-stat-val">{effectiveData.fssai_no || 'Not Registered'}</span>
            </div>
          </div>

          {documents.length > 0 && (
            <div className="profile-card-docs-wrap">
              <span className="profile-card-stat-label" style={{ fontWeight: 600, marginBottom: '6px' }}>
                Attached Certificates ({documents.length})
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {documents.map((doc, idx) => (
                  <div key={idx} className="profile-card-chip">
                    <Paperclip size={12} />
                    <span>{doc.document_type}: {doc.file_name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div style={{ marginTop: '8px' }}>
          <div className="profile-card-grid-2" style={{ marginBottom: '8px' }}>
            <div>
              <label className="profile-card-label">GSTIN</label>
              <input
                type="text"
                className="profile-card-input profile-card-input-desktop"
                value={gstin}
                maxLength={15}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
              />
            </div>
            <div>
              <label className="profile-card-label">PAN</label>
              <input
                type="text"
                className="profile-card-input profile-card-input-desktop"
                value={pan}
                maxLength={10}
                onChange={(e) => setPan(e.target.value.toUpperCase())}
              />
            </div>
          </div>

          <div className="profile-card-grid-2" style={{ marginBottom: '8px' }}>
            <div>
              <label className="profile-card-label">Drug License No.</label>
              <input
                type="text"
                className="profile-card-input profile-card-input-desktop"
                value={drugLicense}
                placeholder="Form 20B/21B"
                onChange={(e) => setDrugLicense(e.target.value)}
              />
            </div>
            <div>
              <label className="profile-card-label">FSSAI No.</label>
              <input
                type="text"
                className="profile-card-input profile-card-input-desktop"
                value={fssai}
                placeholder="14-digit FSSAI"
                onChange={(e) => setFssai(e.target.value)}
              />
            </div>
          </div>

          <div className="profile-card-form-group">
            <label className="profile-card-label">MSME / Udyam No.</label>
            <input
              type="text"
              className="profile-card-input profile-card-input-desktop"
              value={msme}
              placeholder="e.g. UDYAM-MH-12-0000000"
              onChange={(e) => setMsme(e.target.value)}
            />
          </div>

          <div className="profile-card-item-box" style={{ marginBottom: '10px' }}>
            <span className="profile-card-label" style={{ marginBottom: '6px' }}>
              Upload License Certificate (PDF/Image)
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <label className="profile-card-upload-label">
                <Upload size={12} />
                <span>GST Certificate</span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleFileChange(e, 'GST_CERTIFICATE')}
                />
              </label>

              <label className="profile-card-upload-label profile-card-upload-label-green">
                <Upload size={12} />
                <span>Drug License</span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleFileChange(e, 'DRUG_LICENSE')}
                />
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="profile-card-btn-cancel profile-card-btn-cancel-desktop"
            >
              <X size={13} /> Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="profile-card-btn-save profile-card-btn-desktop"
            >
              <Check size={13} /> Save Licenses
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
