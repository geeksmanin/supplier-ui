import React from 'react';
import { Button, Input, Select, DraftBanner, INDIAN_STATES_OPTIONS, BranchTeamStaffPicker } from '@geeksman/core-ui';
import { LeadFormSubProps } from './LeadFormPage.types';

const STAGES = [
  { value: 'PROSPECTING', label: 'Prospecting' },
  { value: 'QUALIFICATION', label: 'Qualification' },
  { value: 'PROPOSAL', label: 'Proposal' },
  { value: 'NEGOTIATION', label: 'Negotiation' },
  { value: 'CLOSED_WON', label: 'Closed Won' },
  { value: 'CLOSED_LOST', label: 'Closed Lost' }
];

const PRIORITIES = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' }
];

const RATINGS = [
  { value: 'HOT', label: '🔥 Hot' },
  { value: 'WARM', label: '⚡ Warm' },
  { value: 'COLD', label: '❄️ Cold' }
];

const SOURCES = [
  { value: 'Website', label: 'Website / Inbound' },
  { value: 'Referral', label: 'Referral' },
  { value: 'Cold Call', label: 'Cold Call / Outbound' },
  { value: 'Social Media', label: 'Social Media' },
  { value: 'Exhibition', label: 'Trade Show / Exhibition' },
  { value: 'Partner', label: 'Channel Partner' },
  { value: 'Advertisement', label: 'Advertisement' },
  { value: 'Other', label: 'Other' }
];

const INDUSTRIES = [
  { value: 'Technology', label: 'Technology / IT' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Healthcare', label: 'Healthcare & Pharma' },
  { value: 'Retail', label: 'Retail & E-commerce' },
  { value: 'Construction', label: 'Construction & Real Estate' },
  { value: 'Financial Services', label: 'Financial Services' },
  { value: 'Education', label: 'Education' },
  { value: 'Services', label: 'Professional Services' },
  { value: 'Other', label: 'Other' }
];

const BUSINESS_TYPES = [
  { value: 'B2B', label: 'B2B (Business to Business)' },
  { value: 'B2C', label: 'B2C (Business to Consumer)' },
  { value: 'Enterprise', label: 'Enterprise' },
  { value: 'SMB', label: 'SMB / Small Business' }
];

export const LeadFormPageMobile: React.FC<LeadFormSubProps> = ({
  formData,
  updateField,
  organisations,
  isEdit,
  isView,
  saving,
  onSave,
  onCancel,
  uploadingMedia,
  handleFileUpload,
  handleRemoveMedia,
  hasDraft,
  draftTime,
  onRestoreDraft,
  onDismissDraft,
  cameraInputRef,
  galleryInputRef
}) => {
  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.875rem',
  };

  const sectionHeaderStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '0.9rem',
    fontWeight: 700,
    color: '#0f172a',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    borderBottom: '1px solid #f1f5f9',
    paddingBottom: '0.5rem',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#475569',
    marginBottom: '0.25rem',
  };

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '6rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Mobile Top App Bar */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.25rem',
              color: '#475569',
              cursor: 'pointer',
              padding: '0.25rem'
            }}
          >
            &larr;
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
              {isView ? 'Lead Details' : isEdit ? 'Edit Lead' : 'Create Lead'}
            </h1>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Draft Banner (if unsaved draft detected) */}
        {!isEdit && hasDraft && (
          <DraftBanner
            draftTime={draftTime}
            onRestore={onRestoreDraft}
            onDiscard={onDismissDraft}
          />
        )}

        <form onSubmit={onSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Card 1: Contact Information */}
          <div style={cardStyle}>
            <h2 style={sectionHeaderStyle}>
              <span>👤</span> Contact Information
            </h2>

            <div>
              <label style={labelStyle}>Contact Person / Name <span style={{ color: '#ef4444' }}>*</span></label>
              <Input
                value={formData.contact_person}
                onChange={e => updateField('contact_person', e.target.value)}
                placeholder="e.g. Rahul Sharma"
                required
                disabled={isView}
              />
            </div>

            <div>
              <label style={labelStyle}>Lead / Deal Title</label>
              <Input
                value={formData.title}
                onChange={e => updateField('title', e.target.value)}
                placeholder="e.g. Enterprise Cloud Deal"
                disabled={isView}
              />
            </div>

            <div>
              <label style={labelStyle}>Associated Customer Organisation</label>
              <Select
                value={formData.customer_id}
                onChange={val => {
                  updateField('customer_id', String(val));
                  const matched = organisations.find(o => String(o.id) === String(val));
                  if (matched && !formData.company) {
                    updateField('company', matched.name);
                  }
                }}
                options={[
                  { value: '', label: 'None / Standalone Prospect' },
                  ...organisations.map(o => ({ value: String(o.id), label: `${o.name} (${o.code || 'Org'})` }))
                ]}
                disabled={isView}
              />
            </div>

            <div>
              <label style={labelStyle}>Company Name</label>
              <Input
                value={formData.company}
                onChange={e => updateField('company', e.target.value)}
                placeholder="e.g. Acme Health Corp"
                disabled={isView}
              />
            </div>

            <div>
              <label style={labelStyle}>Phone Number</label>
              <Input
                type="tel"
                value={formData.phone}
                onChange={e => updateField('phone', e.target.value)}
                placeholder="e.g. 9876543210"
                disabled={isView}
              />
            </div>

            <div>
              <label style={labelStyle}>WhatsApp Number</label>
              <Input
                type="tel"
                value={formData.whatsapp}
                onChange={e => updateField('whatsapp', e.target.value)}
                placeholder="e.g. 9876543210"
                disabled={isView}
              />
            </div>

            <div>
              <label style={labelStyle}>Email Address</label>
              <Input
                type="email"
                value={formData.email}
                onChange={e => updateField('email', e.target.value)}
                placeholder="e.g. rahul@acme.com"
                disabled={isView}
              />
            </div>
          </div>

          {/* Card 2: Deal & Pipeline */}
          <div style={cardStyle}>
            <h2 style={sectionHeaderStyle}>
              <span>💰</span> Deal Opportunity
            </h2>

            <div>
              <label style={labelStyle}>Estimated Deal Value (₹)</label>
              <Input
                type="number"
                min="0"
                step="1"
                value={formData.value || ''}
                onChange={e => updateField('value', Math.max(0, parseFloat(e.target.value) || 0))}
                placeholder="0"
                disabled={isView}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={labelStyle}>Pipeline Stage</label>
                <Select
                  value={formData.stage}
                  onChange={val => updateField('stage', String(val))}
                  options={STAGES}
                  disabled={isView}
                />
              </div>
              <div>
                <label style={labelStyle}>Priority</label>
                <Select
                  value={formData.priority}
                  onChange={val => updateField('priority', String(val))}
                  options={PRIORITIES}
                  disabled={isView}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={labelStyle}>Lead Rating</label>
                <Select
                  value={formData.rating}
                  onChange={val => updateField('rating', String(val))}
                  options={RATINGS}
                  disabled={isView}
                />
              </div>
              <div>
                <label style={labelStyle}>Probability (%)</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.probability || ''}
                  onChange={e => updateField('probability', Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)))}
                  placeholder="100"
                  disabled={isView}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Expected Close Date</label>
              <Input
                type="date"
                value={formData.expected_close_date}
                onChange={e => updateField('expected_close_date', e.target.value)}
                disabled={isView}
              />
            </div>
          </div>

          {/* Card: Branch, Team & Staff Assignment */}
          <div style={cardStyle}>
            <h2 style={sectionHeaderStyle}>
              <span>🏢</span> Branch, Team & Staff Assignment
            </h2>
            <BranchTeamStaffPicker
              branchCode={formData.business_code}
              teamId={formData.assigned_team_id}
              staffId={formData.assigned_to_id}
              onBranchChange={val => updateField('business_code', val)}
              onTeamChange={val => updateField('assigned_team_id', val)}
              onStaffChange={val => updateField('assigned_to_id', val)}
              disabled={isView}
              layout="vertical"
            />
          </div>

          {/* Card 3: Requirements & Notes */}
          <div style={cardStyle}>
            <h2 style={sectionHeaderStyle}>
              <span>📝</span> Requirements & Notes
            </h2>

            <div>
              <label style={labelStyle}>Requirement Summary</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={e => updateField('description', e.target.value)}
                placeholder="Enter client needs, timeline, or notes..."
                disabled={isView}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.8rem',
                  fontFamily: 'inherit',
                  outline: 'none',
                  resize: 'vertical',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Card 4: Classification & Location */}
          <div style={cardStyle}>
            <h2 style={sectionHeaderStyle}>
              <span>🏢</span> Classification & Location
            </h2>

            <div>
              <label style={labelStyle}>Industry</label>
              <Select
                value={formData.industry}
                onChange={val => updateField('industry', String(val))}
                options={INDUSTRIES}
                disabled={isView}
              />
            </div>

            <div>
              <label style={labelStyle}>Business Type</label>
              <Select
                value={formData.business_type}
                onChange={val => updateField('business_type', String(val))}
                options={BUSINESS_TYPES}
                disabled={isView}
              />
            </div>

            <div>
              <label style={labelStyle}>Product / Solution Interest</label>
              <Input
                value={formData.product}
                onChange={e => updateField('product', e.target.value)}
                placeholder="e.g. ERP + Inventory"
                disabled={isView}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={labelStyle}>Pincode</label>
                <Input
                  value={formData.pincode}
                  onChange={e => updateField('pincode', e.target.value)}
                  placeholder="Pincode"
                  maxLength={6}
                  disabled={isView}
                />
              </div>
              <div>
                <label style={labelStyle}>State</label>
                <div style={{ minWidth: 0 }}>
                  <Select
                    placeholder="State"
                    options={INDIAN_STATES_OPTIONS}
                    value={formData.state}
                    onChange={val => updateField('state', Array.isArray(val) ? val[0] : String(val))}
                    onCreateOption={val => updateField('state', val.trim())}
                    createOptionText={term => `Use: "${term}"`}
                    disabled={isView}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={labelStyle}>City</label>
                <Input
                  value={formData.city}
                  onChange={e => updateField('city', e.target.value)}
                  placeholder="City"
                  disabled={isView}
                />
              </div>
              <div>
                <label style={labelStyle}>Country</label>
                <Input
                  value={formData.country || 'India'}
                  onChange={e => updateField('country', e.target.value)}
                  placeholder="Country"
                  disabled={isView}
                />
              </div>
            </div>
          </div>

          {/* Card 5: Source */}
          <div style={cardStyle}>
            <h2 style={sectionHeaderStyle}>
              <span>🎯</span> Source & Attribution
            </h2>

            <div>
              <label style={labelStyle}>Lead Source</label>
              <Select
                value={formData.source}
                onChange={val => updateField('source', String(val))}
                options={SOURCES}
                disabled={isView}
              />
            </div>

            <div>
              <label style={labelStyle}>UTM Campaign</label>
              <Input
                value={formData.utm_campaign}
                onChange={e => updateField('utm_campaign', e.target.value)}
                placeholder="e.g. google_q3_search"
                disabled={isView}
              />
            </div>
          </div>

          {/* Card 6: Attachments */}
          <div style={cardStyle}>
            <h2 style={sectionHeaderStyle}>
              <span>📎</span> Attachments
            </h2>

            {!isView && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  ref={galleryInputRef}
                  type="file"
                  multiple
                  accept="image/*,application/pdf"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />

                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={uploadingMedia}
                  style={{ flex: 1, fontSize: '0.8rem' }}
                >
                  {uploadingMedia ? 'Uploading...' : '📁 Gallery / Files'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={uploadingMedia}
                  style={{ fontSize: '0.8rem' }}
                >
                  📷 Camera
                </Button>
              </div>
            )}

            {formData.media.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))', gap: '0.5rem', marginTop: '0.5rem' }}>
                {formData.media.map((url, idx) => (
                  <div key={idx} style={{ position: 'relative', width: '70px', height: '70px', borderRadius: '6px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                    <img src={url} alt={`Media ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    {!isView && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMedia(idx)}
                        style={{
                          position: 'absolute',
                          top: '2px',
                          right: '2px',
                          backgroundColor: 'rgba(239, 68, 68, 0.9)',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '50%',
                          width: '18px',
                          height: '18px',
                          cursor: 'pointer',
                          fontSize: '0.7rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0
                        }}
                      >
                        &times;
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Sticky Bottom Bar */}
      {!isView && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '0.75rem 1rem',
          display: 'flex',
          gap: '0.75rem',
          zIndex: 100,
          boxShadow: '0 -4px 12px rgba(15, 23, 42, 0.08)'
        }}>
          <Button onClick={onCancel} variant="secondary" style={{ flex: 1 }}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={(e: any) => onSave(e)}
            variant="primary"
            disabled={saving || !formData.contact_person.trim()}
            style={{ flex: 1.5 }}
          >
            {saving ? 'Saving...' : isEdit ? 'Update Lead' : 'Save Lead'}
          </Button>
        </div>
      )}
    </div>
  );
};
