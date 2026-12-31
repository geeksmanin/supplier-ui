import React from 'react';
import { Building2, Plus, Tag, Check } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import type { SelectOption } from '@geeksman/core-ui';
import type { TicketFormSubProps } from './TicketForm.types';

const REFERENCE_TYPES: SelectOption[] = [
  { value: 'general', label: 'General / Direct' },
  { value: 'purchase_order', label: 'Purchase Order' },
  { value: 'sales_order', label: 'Sales Order' },
  { value: 'subscription', label: 'Subscription / License' },
  { value: 'quotation', label: 'Quotation' },
];

interface TicketFormMobileCustomerCardProps {
  props: TicketFormSubProps;
  cardStyle: React.CSSProperties;
  sectionTitleStyle: React.CSSProperties;
  labelStyle: React.CSSProperties;
  inputStyle: React.CSSProperties;
}

export const TicketFormMobileCustomerCard: React.FC<TicketFormMobileCustomerCardProps> = ({
  props,
  cardStyle,
  sectionTitleStyle,
  labelStyle,
  inputStyle,
}) => {
  const {
    organisations,
    setOrganisations,
    selectedOrgId,
    handleOrganisationChange,
    orgContacts,
    contactsLoading,
    setShowAddCallerModal,
    callerId,
    handleCallerSelect,
    callerName,
    callerPhone,
    callerEmail,
    callerDesignation,
    referenceType,
    setReferenceType,
    referenceId,
    setReferenceId,
    referenceLoading,
    salesOrderOptions,
    allSubscriptionOptions,
    quotationOptions,
    subscriptionId,
    setSubscriptionId,
    setSubscriptionName,
    brandsLoading,
    availableBrands,
    selectedBrandIds,
    setSelectedBrandIds,
  } = props;

  return (
    <div style={cardStyle}>
      <div style={sectionTitleStyle}>
        <Building2 size={14} color="#2563eb" />
        1. Customer &amp; Caller Context
      </div>

      <div>
        <label style={labelStyle}>Organisation / Customer *</label>
        <Select
          options={[
            { value: '', label: '-- Select Organisation --' },
            ...organisations.map((org) => ({
              value: org.id,
              label: org.code ? `${org.name} (${org.code})` : org.name,
            })),
          ]}
          value={selectedOrgId}
          onChange={(val) => handleOrganisationChange(String(val))}
          placeholder="Search Organisation..."
          async={{
            url: '/contacts/organisations',
            searchParam: 'search',
            debounceMs: 400,
            transform: (data: any) => {
              const list = data?.data || [];
              setOrganisations((prev) => {
                const next = [...prev];
                list.forEach((org: any) => {
                  if (!next.some((o) => o.id === org.id)) next.push(org);
                });
                return next;
              });
              return list.map((org: any) => ({
                value: org.id,
                label: org.code ? `${org.name} (${org.code})` : org.name,
              }));
            },
          }}
        />
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
          <label style={{ ...labelStyle, marginBottom: 0 }}>
            Caller Contact {contactsLoading && '(Loading...)'}
          </label>
          {selectedOrgId && (
            <button
              type="button"
              onClick={() => setShowAddCallerModal(true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px',
                padding: 0,
              }}
            >
              <Plus size={12} /> Add Contact
            </button>
          )}
        </div>
        <Select
          options={
            !selectedOrgId
              ? [{ value: '', label: '-- Select Organisation First --' }]
              : contactsLoading
              ? [{ value: '', label: 'Loading linked contacts...' }]
              : [
                  { value: '', label: '-- Select Caller Contact --' },
                  ...orgContacts.map((c) => ({
                    value: c.id,
                    label: c.designation ? `${c.name} (${c.designation})` : c.name,
                  })),
                ]
          }
          value={callerId}
          onChange={(val) => handleCallerSelect(String(val))}
          placeholder="Select Contact Person"
          disabled={!selectedOrgId || contactsLoading}
        />
      </div>

      {callerId && (callerName || callerPhone || callerEmail || callerDesignation) && (
        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            padding: '0.45rem 0.6rem',
            fontSize: '0.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
          }}
        >
          <div style={{ fontWeight: 600, color: '#0f172a' }}>
            {callerName || 'Caller'} {callerDesignation ? `(${callerDesignation})` : ''}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', color: '#64748b', fontSize: '0.72rem' }}>
            {callerPhone && <span>📞 {callerPhone}</span>}
            {callerEmail && <span>✉️ {callerEmail}</span>}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '0.5rem' }}>
        <div>
          <label style={labelStyle}>Reference</label>
          <Select
            options={REFERENCE_TYPES}
            value={referenceType}
            onChange={(val) => {
              const newType = String(val);
              setReferenceType(newType);
              setReferenceId('');
            }}
          />
        </div>

        <div>
          <label style={labelStyle}>
            {referenceType === 'sales_order'
              ? 'Sales Order'
              : referenceType === 'subscription'
              ? 'Subscription'
              : referenceType === 'quotation'
              ? 'Quotation'
              : 'Doc #'}
          </label>

          {referenceType === 'sales_order' ? (
            <Select
              options={[
                { value: '', label: referenceLoading ? 'Loading...' : '-- Select Order --' },
                ...salesOrderOptions,
              ]}
              value={referenceId}
              onChange={(val) => setReferenceId(String(val))}
              disabled={referenceLoading}
            />
          ) : referenceType === 'subscription' ? (
            <Select
              options={[
                { value: '', label: referenceLoading ? 'Loading...' : '-- Select License --' },
                ...allSubscriptionOptions,
              ]}
              value={referenceId || subscriptionId}
              onChange={(val) => {
                const strVal = String(val);
                setReferenceId(strVal);
                setSubscriptionId(strVal);
                const opt = allSubscriptionOptions.find((o) => o.value === strVal);
                if (opt) setSubscriptionName(opt.label);
              }}
              disabled={referenceLoading}
            />
          ) : referenceType === 'quotation' ? (
            <Select
              options={[
                { value: '', label: referenceLoading ? 'Loading...' : '-- Select Quotation --' },
                ...quotationOptions,
              ]}
              value={referenceId}
              onChange={(val) => setReferenceId(String(val))}
              disabled={referenceLoading}
            />
          ) : (
            <input
              type="text"
              value={referenceId}
              onChange={(e) => setReferenceId(e.target.value)}
              placeholder="e.g. DOC-123"
              style={inputStyle}
            />
          )}
        </div>
      </div>

      <div>
        <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Tag size={12} color="#64748b" /> Brands
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.15rem' }}>
          {brandsLoading ? (
            <span className="animate-pulse" style={{ width: '80px', height: '24px', borderRadius: '5px', backgroundColor: '#e2e8f0', display: 'inline-block' }} />
          ) : availableBrands.length === 0 ? (
            <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>No brands available</span>
          ) : (
            availableBrands.map((b) => {
              const isSelected = selectedBrandIds.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelectedBrandIds((prev) =>
                      isSelected ? prev.filter((id) => id !== b.id) : [...prev, b.id]
                    );
                  }}
                  style={{
                    padding: '0.2rem 0.5rem',
                    borderRadius: '5px',
                    fontSize: '0.72rem',
                    fontWeight: isSelected ? 700 : 500,
                    backgroundColor: isSelected ? '#eff6ff' : '#f8fafc',
                    color: isSelected ? '#1d4ed8' : '#475569',
                    border: isSelected ? '1.5px solid #3b82f6' : '1px solid #cbd5e1',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                  }}
                >
                  <span>{b.name}</span>
                  {isSelected && <Check size={10} />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
