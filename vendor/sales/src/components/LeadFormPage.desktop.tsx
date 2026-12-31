import React from 'react';
import { Button, Input, Select, DraftBanner, INDIAN_STATES_OPTIONS, BranchTeamStaffPicker } from '@geeksman/core-ui';
import { ArrowLeft, Save } from 'lucide-react';
import { LeadFormSubProps } from './LeadFormPage.types';
import { LeadFormExtraSections } from './LeadFormExtraSections';
import { STAGES, PRIORITIES, RATINGS, INDUSTRIES, BUSINESS_TYPES } from './LeadFormPage.constants';

export const LeadFormPageDesktop: React.FC<LeadFormSubProps> = ({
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
  onClearForm,
  cameraInputRef,
  galleryInputRef
}) => {
  const sectionDividerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.85rem',
    fontWeight: 700,
    color: '#0f172a',
    margin: '1.25rem 0 0.75rem 0',
    paddingBottom: '0.35rem',
    borderBottom: '1px solid #f1f5f9'
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '0.25rem'
  };

  return (
    <div style={{ padding: '1rem 1.5rem', width: '100%', boxSizing: 'border-box', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Top Header Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1rem',
        gap: '1rem',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              background: '#f1f5f9',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '0.4rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: '#475569',
              flexShrink: 0
            }}
            title="Back to Leads (Esc)"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
              {isView ? 'Lead Details' : isEdit ? 'Edit CRM Lead' : 'Create New CRM Lead'}
            </h1>
            <div style={{ fontSize: '0.725rem', color: '#64748b' }}>
              {isEdit ? `Record: ${formData.title || formData.contact_person || 'Untitled'}` : 'Capture a new sales opportunity or prospect'}
            </div>
          </div>
        </div>

        {/* Top Header Actions */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {!isEdit && !isView && (
            <Button
              variant="danger"
              type="button"
              onClick={onClearForm || onDismissDraft}
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', height: '34px' }}
            >
              Clear Form
            </Button>
          )}
          <Button
            variant="secondary"
            type="button"
            onClick={onCancel}
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', height: '34px' }}
          >
            Cancel
          </Button>
          {!isView && (
            <Button
              variant="primary"
              type="button"
              onClick={(e: any) => onSave(e)}
              disabled={saving || !formData.contact_person.trim()}
              style={{ padding: '0.35rem 0.9rem', fontSize: '0.8rem', height: '34px' }}
            >
              <Save size={14} style={{ marginRight: '4px' }} />
              {saving ? 'Saving...' : isEdit ? 'Update Lead' : 'Save & Create Lead (Ctrl+S)'}
            </Button>
          )}
        </div>
      </div>

      {/* Draft Banner (if unsaved draft detected) */}
      {!isEdit && hasDraft && (
        <div style={{ marginBottom: '1rem' }}>
          <DraftBanner
            draftTime={draftTime}
            onRestore={onRestoreDraft}
            onDiscard={onDismissDraft}
          />
        </div>
      )}

      {/* Unified Full-Width Form Card Container (Matching OrganisationFormPage) */}
      <form
        onSubmit={onSave}
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '1.25rem 1.5rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        {/* Section 1: Lead & Primary Contact Information */}
        <div style={{ ...sectionDividerStyle, marginTop: 0 }}>
          <span>👤</span> Lead & Contact Information
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem 1rem' }}>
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
              placeholder="e.g. Enterprise Cloud Migration Q3"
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
            <label style={labelStyle}>Company / Organisation Name</label>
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

        {/* Section 2: Opportunity & Deal Valuation */}
        <div style={sectionDividerStyle}>
          <span>💰</span> Deal Opportunity & Pipeline Valuation
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem 1rem' }}>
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

          <div>
            <label style={labelStyle}>Win Probability (%)</label>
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
            <label style={labelStyle}>Expected Close Date</label>
            <Input
              type="date"
              value={formData.expected_close_date}
              onChange={e => updateField('expected_close_date', e.target.value)}
              disabled={isView}
            />
          </div>
        </div>

        {/* Section: Branch, Team & Staff Assignment */}
        <div style={sectionDividerStyle}>
          <span>🏢</span> Branch, Team & Staff Assignment
        </div>

        <BranchTeamStaffPicker
          branchCode={formData.business_code}
          teamId={formData.assigned_team_id}
          staffId={formData.assigned_to_id}
          onBranchChange={val => updateField('business_code', val)}
          onTeamChange={val => updateField('assigned_team_id', val)}
          onStaffChange={val => updateField('assigned_to_id', val)}
          disabled={isView}
        />

        {/* Section 3: Business Classification & Location */}
        <div style={sectionDividerStyle}>
          <span>📍</span> Business Classification & Location
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem 1rem' }}>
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
            <label style={labelStyle}>Product / Solution of Interest</label>
            <Input
              value={formData.product}
              onChange={e => updateField('product', e.target.value)}
              placeholder="e.g. ERP License + Inventory Module"
              disabled={isView}
            />
          </div>

          <div>
            <label style={labelStyle}>Pincode</label>
            <Input
              value={formData.pincode}
              onChange={e => updateField('pincode', e.target.value)}
              placeholder="e.g. 400001 (autofills state & city)"
              maxLength={6}
              disabled={isView}
            />
          </div>

          <div>
            <label style={labelStyle}>State</label>
            <Select
              placeholder="Select or type State"
              options={INDIAN_STATES_OPTIONS}
              value={formData.state}
              onChange={val => updateField('state', Array.isArray(val) ? val[0] : String(val))}
              onCreateOption={val => updateField('state', val.trim())}
              createOptionText={term => `Use: "${term}"`}
              disabled={isView}
            />
          </div>

          <div>
            <label style={labelStyle}>City</label>
            <Input
              value={formData.city}
              onChange={e => updateField('city', e.target.value)}
              placeholder="e.g. Mumbai"
              disabled={isView}
            />
          </div>

          <div>
            <label style={labelStyle}>Country</label>
            <Input
              value={formData.country || 'India'}
              onChange={e => updateField('country', e.target.value)}
              placeholder="e.g. India"
              disabled={isView}
            />
          </div>
        </div>

        <LeadFormExtraSections
          variant="desktop"
          formData={formData}
          updateField={updateField}
          isView={isView}
          uploadingMedia={uploadingMedia}
          galleryInputRef={galleryInputRef}
          cameraInputRef={cameraInputRef}
          handleFileUpload={handleFileUpload}
          handleRemoveMedia={handleRemoveMedia}
          labelStyle={labelStyle}
          sectionStyle={sectionDividerStyle}
        />
      </form>
    </div>
  );
};
