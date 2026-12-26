import React from 'react';
import { Building2, Layers, Tag, Users } from 'lucide-react';
import { ImageUpload, Select } from '@geeksman/core-ui';
import type { SelectOption } from '@geeksman/core-ui';
import type { TicketStatus, SubqueryType } from '../../types/ticket';
import type { TicketFormSubProps } from './TicketForm.types';
import { ticketFormStyles as s } from './TicketForm.styles';
import { SubscriptionResourcesCard } from './SubscriptionResourcesCard';
import { useSubscriptionResources } from '../../hooks/useSubscriptionResources';

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

const REFERENCE_TYPES: SelectOption[] = [
  { value: 'general', label: 'General / Direct' },
  { value: 'purchase_order', label: 'Purchase Order' },
  { value: 'sales_order', label: 'Sales Order' },
  { value: 'subscription', label: 'Subscription / License' },
  { value: 'quotation', label: 'Quotation' },
];

const PRIORITY_OPTIONS: SelectOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export const TicketFormContextSection: React.FC<TicketFormSubProps> = (props) => {
  const {
    organisations, setOrganisations, orgContacts, contactsLoading, availableBrands, brandsLoading,
    selectedOrgId, handleOrganisationChange, callerId, handleCallerSelect,
    callerName, setCallerName, callerPhone, setCallerPhone, callerEmail, setCallerEmail, callerDesignation, setCallerDesignation,
    referenceType, setReferenceType, referenceId, setReferenceId, referenceLoading,
    salesOrderOptions, allSubscriptionOptions, quotationOptions, selectedBrandIds, setSelectedBrandIds,
    subscriptionId, setSubscriptionId, setSubscriptionName, setShowAddCallerModal,
  } = props;

  const selectedSubscriptionDetails = useSubscriptionResources(referenceType, referenceId || subscriptionId);

  return (
    <div>
      <div style={s.sectionTitle}>
        <Building2 size={16} color="#475569" />
        Customer &amp; Reference Context
      </div>

      <div style={{ ...s.gridFour, marginBottom: callerId && (callerName || callerPhone || callerEmail || callerDesignation) ? '0.4rem' : '0.65rem' }}>
        <div>
          <label style={s.label}>Organisation / Customer Account</label>
          <Select
            options={[{ value: '', label: '-- Select Organisation --' }, ...organisations.map((org) => ({ value: org.id, label: org.code ? `${org.name} (${org.code})` : org.name }))]}
            value={selectedOrgId}
            onChange={(val) => handleOrganisationChange(String(val))}
            placeholder="Search or select Organisation"
            async={{
              url: '/contacts/organisations',
              searchParam: 'search',
              debounceMs: 400,
              transform: (data: any) => {
                const list = data?.data || [];
                setOrganisations((prev) => {
                  const next = [...prev];
                  list.forEach((org: any) => { if (!next.some((o) => o.id === org.id)) next.push(org); });
                  return next;
                });
                return list.map((org: any) => ({ value: org.id, label: org.code ? `${org.name} (${org.code})` : org.name }));
              },
            }}
          />
        </div>

        <div>
          <label style={s.label}>Caller Contact Person {contactsLoading && '(Loading...)'}</label>
          <Select
            options={
              !selectedOrgId ? [{ value: '', label: '-- Select Organisation First --' }]
                : contactsLoading ? [{ value: '', label: 'Loading linked contacts...' }]
                  : [{ value: '', label: '-- Select Caller Contact --' }, ...orgContacts.map((c) => ({ value: c.id, label: c.designation ? `${c.name} (${c.designation})` : c.name }))]
            }
            value={callerId}
            onChange={(val) => handleCallerSelect(String(val))}
            placeholder="Select Contact Person"
            disabled={!selectedOrgId || contactsLoading}
            onCreateOption={selectedOrgId ? () => setShowAddCallerModal(true) : undefined}
            createOptionText="Add New Caller Contact"
          />
        </div>

        <div>
          <label style={s.label}>Reference Type</label>
          <Select options={REFERENCE_TYPES} value={referenceType} onChange={(val) => { setReferenceType(String(val)); setReferenceId(''); }} />
        </div>

        <div>
          <label style={s.label}>
            {referenceType === 'sales_order' ? 'Select Sales Order' : referenceType === 'subscription' ? 'Select Subscription / Plan' : referenceType === 'quotation' ? 'Select Quotation' : 'Reference Document #'}
          </label>
          {referenceType === 'sales_order' ? (
            <Select options={[{ value: '', label: referenceLoading ? 'Loading orders...' : salesOrderOptions.length === 0 ? '-- No Sales Orders Found --' : '-- Select Sales Order --' }, ...salesOrderOptions]} value={referenceId} onChange={(val) => setReferenceId(String(val))} placeholder="Select Sales Order..." disabled={referenceLoading} />
          ) : referenceType === 'subscription' ? (
            <Select
              options={[{ value: '', label: referenceLoading ? 'Loading subscriptions...' : allSubscriptionOptions.length === 0 ? '-- No Subscriptions Found --' : '-- Select Subscription / License --' }, ...allSubscriptionOptions]}
              value={referenceId || subscriptionId}
              onChange={(val) => {
                const strVal = String(val);
                setReferenceId(strVal);
                setSubscriptionId(strVal);
                const opt = allSubscriptionOptions.find((o) => o.value === strVal);
                if (opt) setSubscriptionName(opt.label);
              }}
              placeholder="Select Subscription..."
              disabled={referenceLoading}
            />
          ) : referenceType === 'quotation' ? (
            <Select options={[{ value: '', label: referenceLoading ? 'Loading quotations...' : quotationOptions.length === 0 ? '-- No Quotations Found --' : '-- Select Quotation --' }, ...quotationOptions]} value={referenceId} onChange={(val) => setReferenceId(String(val))} placeholder="Select Quotation..." disabled={referenceLoading} />
          ) : (
            <input type="text" value={referenceId} onChange={(e) => setReferenceId(e.target.value)} placeholder="e.g. DOC-12345" style={s.input} />
          )}
        </div>
      </div>

      {referenceType === 'subscription' && selectedSubscriptionDetails && (
        <SubscriptionResourcesCard subscription={selectedSubscriptionDetails} testId="staff-ticket-sub-resources" />
      )}

      {callerId && (callerName || callerPhone || callerEmail || callerDesignation) && (
        <div style={s.callerBox}>
          <div><label style={s.callerLabel}>Caller Name</label><input type="text" value={callerName} onChange={(e) => setCallerName(e.target.value)} style={s.callerInput} /></div>
          <div><label style={s.callerLabel}>Phone Number</label><input type="text" value={callerPhone} onChange={(e) => setCallerPhone(e.target.value)} style={s.callerInput} /></div>
          <div><label style={s.callerLabel}>Email Address</label><input type="email" value={callerEmail} onChange={(e) => setCallerEmail(e.target.value)} style={s.callerInput} /></div>
          <div><label style={s.callerLabel}>Designation</label><input type="text" value={callerDesignation} onChange={(e) => setCallerDesignation(e.target.value)} style={s.callerInput} /></div>
        </div>
      )}

      <div style={{ marginTop: '0.4rem' }}>
        <label style={{ ...s.label, display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Tag size={13} color="#64748b" /> Associated Brands</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.2rem' }}>
          {brandsLoading ? (
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <span className="animate-pulse" style={{ width: '72px', height: '24px', borderRadius: '6px', backgroundColor: '#e2e8f0' }} />
              <span className="animate-pulse" style={{ width: '88px', height: '24px', borderRadius: '6px', backgroundColor: '#e2e8f0' }} />
            </div>
          ) : availableBrands.length === 0 ? (
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>No brands found</span>
          ) : (
            availableBrands.map((b) => {
              const isSelected = selectedBrandIds.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBrandIds((prev) => (isSelected ? prev.filter((id) => id !== b.id) : [...prev, b.id]))}
                  style={{ ...s.brandChip, fontWeight: isSelected ? 700 : 500, backgroundColor: isSelected ? '#eff6ff' : '#f8fafc', color: isSelected ? '#1d4ed8' : '#475569', border: isSelected ? '1.5px solid #3b82f6' : '1px solid #cbd5e1' }}
                >
                  <span>{b.name}</span>
                  {isSelected && <span style={{ fontSize: '0.65rem', fontWeight: 800 }}>✓</span>}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export const TicketFormDetailsSection: React.FC<TicketFormSubProps> = (props) => {
  const {
    mode, queryTypes, queryTypesLoading, supportLevels, users, teams,
    selectedQueryTypeId, handleQueryTypeChange, selectedSubqueryTypeId, setSelectedSubqueryTypeId,
    level, setLevel, title, setTitle, description, setDescription, handleDescriptionPaste, pastingImage,
    status, setStatus, priority, setPriority, ticketType, setTicketType,
    assigneeId, setAssigneeId, teamId, setTeamId, imageUrls, setImageUrls,
  } = props;
  const currentQueryType = queryTypes.find((t) => t.id === selectedQueryTypeId);
  const subqueryTypes: SubqueryType[] = currentQueryType?.subqueries || [];

  return (
    <div style={s.twoColLayout}>
      <div style={s.colStack}>
        <div style={s.sectionTitle}><Layers size={16} color="#475569" /> Query Details &amp; Classification</div>
        <div style={s.threeCol}>
          <div>
            <label style={s.label}>Query Type <span style={{ color: '#ef4444' }}>*</span></label>
            <Select options={[{ value: '', label: queryTypesLoading ? 'Loading...' : '-- Select Query Type --' }, ...queryTypes.map((q) => ({ value: q.id, label: q.name }))]} value={selectedQueryTypeId} onChange={(val) => handleQueryTypeChange(String(val))} disabled={queryTypesLoading} />
          </div>
          <div>
            <label style={s.label}>Subquery Type</label>
            <Select options={[{ value: '', label: '-- Select Subquery --' }, ...subqueryTypes.map((sq) => ({ value: sq.id, label: sq.name }))]} value={selectedSubqueryTypeId} onChange={(val) => setSelectedSubqueryTypeId(String(val))} disabled={!selectedQueryTypeId || subqueryTypes.length === 0} />
          </div>
          <div>
            <label style={s.label}>Support Level</label>
            <Select options={[{ value: '', label: '-- Default Level --' }, ...supportLevels.map((l) => ({ value: l.code || l.name, label: l.name }))]} value={level} onChange={(val) => setLevel(String(val))} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: mode === 'edit' ? '1fr 1fr 1fr' : '1fr 1fr', gap: '0.65rem' }}>
          <div><label style={s.label}>Priority</label><Select options={PRIORITY_OPTIONS} value={priority} onChange={(val) => setPriority(String(val))} /></div>
          <div>
            <label style={s.label}>Ticket Channel / Type</label>
            <Select options={[{ value: '', label: 'General / Auto' }, { value: 'support_chat', label: 'Support Chat / Web' }, { value: 'purchase_order', label: 'Purchase Order' }, { value: 'order_chat', label: 'Sales Order' }, { value: 'enquiry', label: 'Enquiry' }, { value: 'email', label: 'Email' }, { value: 'phone_call', label: 'Phone Call / Helpline' }, { value: 'in_person', label: 'In-Person / Onsite' }]} value={ticketType || ''} onChange={(val) => setTicketType(String(val))} />
          </div>
          {mode === 'edit' && (
            <div><label style={s.label}>Status</label><Select options={STATUS_OPTIONS} value={status} onChange={(val) => setStatus(val as TicketStatus)} /></div>
          )}
        </div>

        <div>
          <label style={s.label}>Ticket Title <span style={{ color: '#ef4444' }}>*</span></label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. License Activation Issue - POS Terminal #4" required style={s.input} />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
            <label style={{ ...s.label, marginBottom: 0 }}>Detailed Query / Issue Description</label>
            <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
              {pastingImage ? <span style={{ color: '#2563eb', fontWeight: 600 }}>Uploading pasted image...</span> : 'Paste (Ctrl+V / Cmd+V) screenshot to auto-attach'}
            </span>
          </div>
          <textarea rows={5} value={description} onChange={(e) => setDescription(e.target.value)} onPaste={handleDescriptionPaste} placeholder="Provide detailed information, error messages, or steps... (You can paste screenshots directly here)" style={{ ...s.input, height: 'auto', padding: '0.55rem 0.75rem', fontFamily: 'inherit', resize: 'vertical' }} />
        </div>
      </div>

      <div style={s.colStack}>
        <div style={s.sectionTitle}><Users size={16} color="#475569" /> Assignment &amp; Attachments</div>
        <div style={s.twoCol}>
          <div><label style={s.label}>Assigned Team</label><Select options={[{ value: '', label: '-- None (Unassigned) --' }, ...teams.map((t) => ({ value: t.id, label: t.name }))]} value={teamId} onChange={(val) => setTeamId(String(val))} /></div>
          <div><label style={s.label}>Assigned Staff Member</label><Select options={[{ value: '', label: '-- Auto / Unassigned --' }, ...users.map((u) => ({ value: u.id, label: u.name }))]} value={assigneeId} onChange={(val) => setAssigneeId(String(val))} /></div>
        </div>
        <div>
          <label style={s.label}>Attachments &amp; Screenshots</label>
          <ImageUpload folder="tickets" value={imageUrls} onChange={setImageUrls} maxFiles={5} multiple />
        </div>
      </div>
    </div>
  );
};
