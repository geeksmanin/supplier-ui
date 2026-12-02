import React, { useState } from 'react';
import { FileText, Edit2, Check, X, Upload, Paperclip } from 'lucide-react';
import { useBusinessProfileAgent } from '../../../hooks/useBusinessProfileAgent';
import { StatutoryLicenseCardProps } from './types';
import './ProfileAgentCards.css';

export const StatutoryLicenseCardMobile: React.FC<StatutoryLicenseCardProps> = ({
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
    <div className="profile-card-container">
      <div className="profile-card-header">
        <div className="profile-card-header-left" style={{ gap: '10px' }}>
          <div
            className="profile-card-icon-wrap profile-card-icon-statutory"
            style={{ width: '40px', height: '40px', borderRadius: '10px' }}
          >
            <FileText size={20} />
          </div>
          <div>
            <h5 className="profile-card-title" style={{ fontSize: '15px' }}>Statutory & Compliance</h5>
            <span className="profile-card-subtitle">Tax numbers & trade licenses</span>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="profile-card-btn-action"
            style={{ minHeight: '44px', padding: '0 8px', fontSize: '13px' }}
          >
            <Edit2 size={15} /> Edit
          </button>
        )}
      </div>

      {!isEditing ? (
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="profile-card-stat-box" style={{ padding: '10px 12px' }}>
              <span className="profile-card-stat-label">GSTIN</span>
              <span className="profile-card-stat-val profile-card-stat-mono" style={{ fontSize: '14px' }}>
                {effectiveData.gstin || '—'}
              </span>
            </div>
            <div className="profile-card-stat-box" style={{ padding: '10px 12px' }}>
              <span className="profile-card-stat-label">PAN</span>
              <span className="profile-card-stat-val profile-card-stat-mono" style={{ fontSize: '14px' }}>
                {effectiveData.pan || (effectiveData.gstin ? effectiveData.gstin.substring(2, 12) : '—')}
              </span>
            </div>
            <div className="profile-card-stat-box" style={{ padding: '10px 12px' }}>
              <span className="profile-card-stat-label">Drug License No.</span>
              <span className="profile-card-stat-val" style={{ fontSize: '13px' }}>
                {effectiveData.drug_license_no || 'Not Registered'}
              </span>
            </div>
            <div className="profile-card-stat-box" style={{ padding: '10px 12px' }}>
              <span className="profile-card-stat-label">FSSAI No.</span>
              <span className="profile-card-stat-val" style={{ fontSize: '13px' }}>
                {effectiveData.fssai_no || 'Not Registered'}
              </span>
            </div>
          </div>

          {documents.length > 0 && (
            <div className="profile-card-docs-wrap">
              <span className="profile-card-stat-label" style={{ fontWeight: 600, marginBottom: '8px' }}>
                Attached Certificates ({documents.length})
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {documents.map((doc, idx) => (
                  <div key={idx} className="profile-card-chip" style={{ padding: '8px 10px', fontSize: '12px' }}>
                    <Paperclip size={14} />
                    <span>{doc.document_type}: {doc.file_name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div style={{ marginTop: '10px' }}>
          <div className="profile-card-form-group">
            <label className="profile-card-label" style={{ fontSize: '12px', marginBottom: '4px' }}>GSTIN</label>
            <input
              type="text"
              className="profile-card-input profile-card-input-mobile"
              value={gstin}
              maxLength={15}
              placeholder="15-digit GSTIN"
              onChange={(e) => setGstin(e.target.value.toUpperCase())}
            />
          </div>

          <div className="profile-card-form-group">
            <label className="profile-card-label" style={{ fontSize: '12px', marginBottom: '4px' }}>PAN</label>
            <input
              type="text"
              className="profile-card-input profile-card-input-mobile"
              value={pan}
              maxLength={10}
              placeholder="10-digit PAN"
              onChange={(e) => setPan(e.target.value.toUpperCase())}
            />
          </div>

          <div className="profile-card-form-group">
            <label className="profile-card-label" style={{ fontSize: '12px', marginBottom: '4px' }}>Drug License No.</label>
            <input
              type="text"
              className="profile-card-input profile-card-input-mobile"
              value={drugLicense}
              placeholder="Form 20B/21B"
              onChange={(e) => setDrugLicense(e.target.value)}
            />
          </div>

          <div className="profile-card-form-group">
            <label className="profile-card-label" style={{ fontSize: '12px', marginBottom: '4px' }}>FSSAI No.</label>
            <input
              type="text"
              className="profile-card-input profile-card-input-mobile"
              value={fssai}
              placeholder="14-digit FSSAI"
              onChange={(e) => setFssai(e.target.value)}
            />
          </div>

          <div className="profile-card-form-group">
            <label className="profile-card-label" style={{ fontSize: '12px', marginBottom: '4px' }}>MSME / Udyam No.</label>
            <input
              type="text"
              className="profile-card-input profile-card-input-mobile"
              value={msme}
              placeholder="e.g. UDYAM-MH-12-0000000"
              onChange={(e) => setMsme(e.target.value)}
            />
          </div>

          <div className="profile-card-item-box" style={{ marginBottom: '14px' }}>
            <span className="profile-card-label" style={{ fontSize: '12px', marginBottom: '8px' }}>
              Upload License Certificate
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="profile-card-upload-label profile-card-upload-label-mobile">
                <Upload size={16} />
                <span>GST Certificate (PDF/Image)</span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleFileChange(e, 'GST_CERTIFICATE')}
                />
              </label>

              <label
                className="profile-card-upload-label profile-card-upload-label-mobile profile-card-upload-label-green"
              >
                <Upload size={16} />
                <span>Drug License (PDF/Image)</span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleFileChange(e, 'DRUG_LICENSE')}
                />
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="profile-card-btn-cancel profile-card-btn-cancel-mobile"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <X size={15} /> Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="profile-card-btn-save profile-card-btn-mobile"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <Check size={15} /> Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
