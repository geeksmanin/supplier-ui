import React from 'react';
import { FileText, Edit2, Check, X, Upload, Paperclip } from 'lucide-react';
import { StatutoryLicenseCardProps } from './types';
import type { UseStatutoryLicenseCardReturn } from './useStatutoryLicenseCard';
import './ProfileAgentCards.css';

export const StatutoryLicenseCardMobileView: React.FC<StatutoryLicenseCardProps & { state: UseStatutoryLicenseCardReturn }> = ({
  state,
}) => {
  const {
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
    handleSave,
    handleFileChange,
  } = state;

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
