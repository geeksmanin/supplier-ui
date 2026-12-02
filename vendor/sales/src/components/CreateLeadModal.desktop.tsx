import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { CreateLeadModalSubProps } from './CreateLeadModal.types';

export const CreateLeadModalDesktop: React.FC<CreateLeadModalSubProps> = ({
  isOpen,
  onClose,
  title,
  setTitle,
  description,
  setDescription,
  value,
  setValue,
  email,
  setEmail,
  phone,
  setPhone,
  company,
  setCompany,
  stage,
  setStage,
  organisations,
  selectedOrgId,
  setSelectedOrgId,
  submitting,
  contactPerson,
  setContactPerson,
  pincode,
  setPincode,
  source,
  setSource,
  industry,
  setIndustry,
  businessType,
  setBusinessType,
  product,
  setProduct,
  media,
  setMedia,
  uploadingMedia,
  getMediaUrl,
  handleMediaUpload,
  handleSubmit,
  cameraInputRef,
  galleryInputRef,
}) => {
  if (!isOpen) return null;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'flex-end', zIndex: 1000 }}>
      <div style={{
        backgroundColor: '#ffffff',
        padding: '2rem 1.75rem',
        width: '500px',
        height: '100vh',
        overflowY: 'auto',
        boxShadow: '-8px 0 32px rgba(15, 23, 42, 0.15)',
        borderLeft: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, system-ui, sans-serif',
        boxSizing: 'border-box'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>Create CRM Lead</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Name / Contact Person</label>
            <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="e.g. John Doe" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Lead Title (Optional)</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Pharma Deal - Q3" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Description</label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter details..." />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Estimated Value (₹)</label>
            <Input type="number" value={value} onChange={(e) => setValue(Number(e.target.value))} placeholder="0" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Associated Customer Organization</label>
            <Select
              value={selectedOrgId}
              onChange={(val) => setSelectedOrgId(val as string)}
              options={[
                { value: '', label: 'Select existing organization' },
                ...organisations.map(org => ({ value: String(org.id), label: org.name }))
              ]}
            />
          </div>

          {!selectedOrgId && (
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Company / Organization Name</label>
              <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Acme Corp" />
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Email</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. buyer@company.com" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Mobile No *</label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              borderRadius: '8px',
              backgroundColor: '#ffffff',
              border: `1px solid ${phone.length === 10 ? '#22c55e' : '#cbd5e1'}`,
              padding: '0 0.875rem',
              boxSizing: 'border-box',
              width: '100%',
              marginBottom: '1rem'
            }}>
              <span style={{ fontSize: '0.9rem', color: '#64748b', userSelect: 'none', marginRight: '0.25rem', fontWeight: 600 }}>+91</span>
              <input
                type="text"
                value={phone}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setPhone(val);
                }}
                placeholder="10-digit number"
                style={{
                  flex: 1,
                  padding: '0.625rem 0',
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.9rem',
                  color: phone.length === 10 ? '#22c55e' : '#111827',
                  backgroundColor: 'transparent'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Pin Code</label>
            <Input 
              value={pincode} 
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                setPincode(val);
              }} 
              placeholder="6-digit pincode" 
              style={{ color: pincode.length === 6 ? '#22c55e' : 'inherit' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Lead Source</label>
            <Input value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g. Pharma Expo-2026" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Industry</label>
            <Input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. Pharmaceutical" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Business Type</label>
            <Input value={businessType} onChange={(e) => setBusinessType(e.target.value)} placeholder="e.g. None" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Product</label>
            <Input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="e.g. Existing User or Type Text" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>Attachments / Visiting Cards</label>
            
            {media.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                {media.map((url, i) => (
                  <div key={i} style={{ position: 'relative' }}>
                    <img
                      src={getMediaUrl(url)}
                      alt={`Attachment ${i + 1}`}
                      style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    />
                    <button
                      type="button"
                      onClick={() => setMedia(media.filter((_, idx) => idx !== i))}
                      style={{ position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px', borderRadius: '50%', border: 'none', backgroundColor: '#ef4444', color: '#fff', fontSize: '0.7rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: 'none' }}
                onChange={(e) => handleMediaUpload(e.target.files)}
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*,.pdf"
                multiple
                style={{ display: 'none' }}
                onChange={(e) => handleMediaUpload(e.target.files)}
              />
              <Button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={uploadingMedia}
                variant="secondary"
                style={{ flex: 1, fontSize: '0.8rem' }}
              >
                📸 Take Photo
              </Button>
              <Button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                disabled={uploadingMedia}
                variant="secondary"
                style={{ flex: 1, fontSize: '0.8rem' }}
              >
                📁 Select File
              </Button>
            </div>
            {uploadingMedia && <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem', display: 'block' }}>Uploading...</span>}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Initial Stage</label>
            <Select
              value={stage}
              onChange={(val) => setStage(val as string)}
              options={[
                { value: 'PROSPECTING', label: 'Prospecting' },
                { value: 'QUALIFICATION', label: 'Qualification' },
                { value: 'PROPOSAL', label: 'Proposal' },
                { value: 'NEGOTIATION', label: 'Negotiation' },
                { value: 'CLOSED_WON', label: 'Closed Won' },
                { value: 'CLOSED_LOST', label: 'Closed Lost' },
              ]}
            />
          </div>

          <div style={{ marginTop: 'auto', display: 'flex', gap: '0.75rem', paddingBottom: '1rem' }}>
            <Button type="button" onClick={onClose} variant="secondary" style={{ flex: 1 }}>Cancel</Button>
            <Button type="submit" disabled={submitting} variant="primary" style={{ flex: 1 }}>
              {submitting ? 'Creating...' : 'Create Lead'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
