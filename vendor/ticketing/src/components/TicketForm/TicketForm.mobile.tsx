import React, { useState } from 'react';
import {
  ArrowLeft,
  Save,
  Building2,
  Layers,
  Tag,
  Users,
  Paperclip,
  Phone,
  Mail,
  Briefcase,
  User,
  Search,
  Key,
  FileText,
  Sparkles,
  AlertCircle,
  Plus,
  Check,
  RotateCcw,
  MessageSquare,
} from 'lucide-react';
import { Button, ImageUpload, Select, DraftBanner } from '@geeksman/core-ui';
import type { SelectOption } from '@geeksman/core-ui';
import type { TicketStatus, SubqueryType } from '../../types/ticket';
import type { TicketFormSubProps } from './TicketForm.types';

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

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', color: '#64748b', bg: '#f1f5f9' },
  { value: 'normal', label: 'Normal', color: '#2563eb', bg: '#eff6ff' },
  { value: 'high', label: 'High', color: '#d97706', bg: '#fef3c7' },
  { value: 'urgent', label: 'Urgent', color: '#dc2626', bg: '#fee2e2' },
];

const CHANNEL_OPTIONS = [
  { value: '', label: 'General' },
  { value: 'support_chat', label: 'Chat' },
  { value: 'email', label: 'Email' },
  { value: 'phone_call', label: 'Phone' },
  { value: 'in_person', label: 'Onsite' },
];

export const TicketFormMobile: React.FC<TicketFormSubProps> = ({
  mode,
  isEdit,
  hideHeader,
  saving,
  error,
  handleSave,
  handleCancel,

  queryTypes,
  queryTypesLoading,
  supportLevels,
  organisations,
  setOrganisations,
  orgContacts,
  contactsLoading,
  availableBrands,
  brandsLoading,
  users,
  teams,

  selectedOrgId,
  handleOrganisationChange,
  callerId,
  handleCallerSelect,
  callerName,
  setCallerName,
  callerPhone,
  setCallerPhone,
  callerEmail,
  setCallerEmail,
  callerDesignation,
  setCallerDesignation,

  referenceType,
  setReferenceType,
  referenceId,
  setReferenceId,
  referenceLoading,
  salesOrderOptions,
  allSubscriptionOptions,
  quotationOptions,
  selectedBrandIds,
  setSelectedBrandIds,

  selectedQueryTypeId,
  handleQueryTypeChange,
  selectedSubqueryTypeId,
  setSelectedSubqueryTypeId,
  level,
  setLevel,
  title,
  setTitle,
  description,
  setDescription,
  handleDescriptionPaste,
  pastingImage,
  status,
  setStatus,
  priority,
  setPriority,
  ticketType,
  setTicketType,

  subscriptionId,
  setSubscriptionId,
  subscriptionName,
  setSubscriptionName,
  assigneeId,
  setAssigneeId,
  teamId,
  setTeamId,
  imageUrls,
  setImageUrls,

  showAddCallerModal,
  setShowAddCallerModal,
  newCallerName,
  setNewCallerName,
  newCallerPhone,
  setNewCallerPhone,
  newCallerEmail,
  setNewCallerEmail,
  newCallerDesignation,
  setNewCallerDesignation,
  newCallerDepartment,
  setNewCallerDepartment,
  addingCaller,
  handleQuickAddCaller,

  omniSearchQuery,
  setOmniSearchQuery,
  omniLoading,
  showOmniDropdown,
  setShowOmniDropdown,
  omniResults,
  omniRef,
  handleSelectOmniSubscription,
  handleSelectOmniOrder,
  handleSelectOmniOrg,

  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
}) => {
  const currentQueryType = queryTypes.find((t) => t.id === selectedQueryTypeId);
  const subqueryTypes: SubqueryType[] = currentQueryType?.subqueries || [];
  const [showOmniInput, setShowOmniInput] = useState(false);

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    padding: '0.85rem',
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    width: '100%',
    boxSizing: 'border-box',
  };

  const sectionTitleStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '0.8rem',
    fontWeight: 700,
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '0.2rem',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.45rem 0.65rem',
    fontSize: '0.825rem',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    outline: 'none',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    color: '#0f172a',
  };

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100%',
        backgroundColor: '#f8fafc',
        padding: '0.65rem 0.75rem 6.5rem 0.75rem',
        boxSizing: 'border-box',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      {/* ── Mobile Sticky Top Navigation Bar ── */}
      {!hideHeader && (
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 40,
            backgroundColor: 'rgba(248, 250, 252, 0.95)',
            backdropFilter: 'blur(8px)',
            borderBottom: '1px solid #e2e8f0',
            padding: '0.4rem 0',
            marginBottom: '0.65rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <button
            type="button"
            onClick={handleCancel}
            style={{
              background: 'none',
              border: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              color: '#2563eb',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <ArrowLeft size={16} /> Back
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <button
              type="button"
              onClick={() => setShowOmniInput(!showOmniInput)}
              style={{
                background: showOmniInput ? '#dbeafe' : '#f1f5f9',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                padding: '0.2rem 0.5rem',
                fontSize: '0.72rem',
                fontWeight: 600,
                color: showOmniInput ? '#1d4ed8' : '#475569',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                cursor: 'pointer',
              }}
            >
              <Sparkles size={12} color="#2563eb" />
              <span>Omni Search</span>
            </button>

            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '0.15rem 0.5rem',
                borderRadius: '5px',
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                border: '1px solid #bfdbfe',
                textTransform: 'uppercase',
              }}
            >
              {isEdit ? 'Edit Ticket' : 'Support'}
            </span>
          </div>
        </div>
      )}

      {/* ── Expandable Mobile Omni-Search Bar ── */}
      {showOmniInput && (
        <div
          ref={omniRef}
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #93c5fd',
            borderRadius: '8px',
            padding: '0.5rem',
            marginBottom: '0.75rem',
            boxShadow: '0 2px 6px rgba(37, 99, 235, 0.08)',
          }}
        >
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={14} color="#2563eb" style={{ position: 'absolute', left: '8px' }} />
            <input
              type="text"
              value={omniSearchQuery}
              onChange={(e) => {
                setOmniSearchQuery(e.target.value);
                if (!showOmniDropdown) setShowOmniDropdown(true);
              }}
              onFocus={() => {
                if (omniSearchQuery.length >= 2) setShowOmniDropdown(true);
              }}
              placeholder="Search License #, Sales Order, Phone, Customer..."
              style={{
                width: '100%',
                padding: '0.35rem 0.5rem 0.35rem 1.8rem',
                fontSize: '0.78rem',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                outline: 'none',
                backgroundColor: '#f8fafc',
                boxSizing: 'border-box',
              }}
            />
            {omniLoading && (
              <span style={{ position: 'absolute', right: '8px', fontSize: '0.68rem', color: '#64748b' }}>
                Searching...
              </span>
            )}
          </div>

          {/* Results Dropdown on Mobile */}
          {showOmniDropdown && omniSearchQuery.trim().length >= 2 && (
            <div
              style={{
                marginTop: '0.4rem',
                borderTop: '1px solid #f1f5f9',
                maxHeight: '220px',
                overflowY: 'auto',
                paddingTop: '0.3rem',
              }}
            >
              {omniResults.subscriptions.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#2563eb', padding: '0.15rem 0.25rem', textTransform: 'uppercase' }}>
                    🔑 Licenses ({omniResults.subscriptions.length})
                  </div>
                  {omniResults.subscriptions.map((sub) => (
                    <div
                      key={sub.id}
                      onClick={() => {
                        handleSelectOmniSubscription(sub);
                        setShowOmniDropdown(false);
                        setShowOmniInput(false);
                      }}
                      style={{
                        padding: '0.35rem 0.5rem',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '0.78rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: '#eff6ff',
                        marginBottom: '0.25rem',
                      }}
                    >
                      <span style={{ fontWeight: 700, color: '#1e293b' }}>{sub.license_number}</span>
                      <span style={{ fontSize: '0.7rem', color: '#475569' }}>{sub.customer_name || sub.subscription_name}</span>
                    </div>
                  ))}
                </div>
              )}

              {omniResults.orders.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#059669', padding: '0.15rem 0.25rem', textTransform: 'uppercase' }}>
                    📦 Sales Orders ({omniResults.orders.length})
                  </div>
                  {omniResults.orders.map((ord) => (
                    <div
                      key={ord.id}
                      onClick={() => {
                        handleSelectOmniOrder(ord);
                        setShowOmniDropdown(false);
                        setShowOmniInput(false);
                      }}
                      style={{
                        padding: '0.35rem 0.5rem',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '0.78rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: '#ecfdf5',
                        marginBottom: '0.25rem',
                      }}
                    >
                      <span style={{ fontWeight: 700, color: '#1e293b' }}>{ord.order_number || ord.code}</span>
                      <span style={{ fontSize: '0.7rem', color: '#475569' }}>{ord.customer_name}</span>
                    </div>
                  ))}
                </div>
              )}

              {omniResults.organisations.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#7c3aed', padding: '0.15rem 0.25rem', textTransform: 'uppercase' }}>
                    🏢 Customers ({omniResults.organisations.length})
                  </div>
                  {omniResults.organisations.map((org) => (
                    <div
                      key={org.id}
                      onClick={() => {
                        handleSelectOmniOrg(org);
                        setShowOmniDropdown(false);
                        setShowOmniInput(false);
                      }}
                      style={{
                        padding: '0.35rem 0.5rem',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '0.78rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: '#f5f3ff',
                        marginBottom: '0.25rem',
                      }}
                    >
                      <span style={{ fontWeight: 700, color: '#1e293b' }}>{org.name}</span>
                      {org.phone && <span style={{ fontSize: '0.7rem', color: '#64748b' }}>📞 {org.phone}</span>}
                    </div>
                  ))}
                </div>
              )}

              {omniResults.subscriptions.length === 0 &&
                omniResults.orders.length === 0 &&
                omniResults.organisations.length === 0 &&
                !omniLoading && (
                  <div style={{ padding: '0.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.75rem' }}>
                    No results found
                  </div>
                )}
            </div>
          )}
        </div>
      )}

      {/* ── Unsaved Draft Banner ── */}
      {hasDraft && (
        <div style={{ marginBottom: '0.75rem' }}>
          <DraftBanner
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDiscard={handleDismissDraft}
          />
        </div>
      )}

      {error && (
        <div
          style={{
            padding: '0.5rem 0.75rem',
            backgroundColor: '#fef2f2',
            border: '1px solid #fee2e2',
            borderRadius: '6px',
            color: '#b91c1c',
            marginBottom: '0.75rem',
            fontSize: '0.78rem',
            fontWeight: 500,
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {/* ── Main Mobile Stacked Form Content ── */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
      >
        {/* CARD 1: CUSTOMER & CALLER */}
        <div style={cardStyle}>
          <div style={sectionTitleStyle}>
            <Building2 size={14} color="#2563eb" />
            1. Customer &amp; Caller Context
          </div>

          {/* Organisation */}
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

          {/* Caller Contact */}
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

          {/* Caller Profile Card */}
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

          {/* Reference Type & ID */}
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

          {/* Associated Brands Chips */}
          <div>
            <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Tag size={12} color="#64748b" /> Brands
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.15rem' }}>
              {brandsLoading ? (
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Loading brands...</span>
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

        {/* CARD 2: ISSUE DETAILS & CLASSIFICATION */}
        <div style={cardStyle}>
          <div style={sectionTitleStyle}>
            <Layers size={14} color="#2563eb" />
            2. Issue Details &amp; Classification
          </div>

          {/* Query Type & Subquery */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div>
              <label style={labelStyle}>
                Query Type <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Select
                options={[
                  { value: '', label: queryTypesLoading ? 'Loading...' : '-- Select Query Type --' },
                  ...queryTypes.map((q) => ({ value: q.id, label: q.name })),
                ]}
                value={selectedQueryTypeId}
                onChange={(val) => handleQueryTypeChange(String(val))}
                disabled={queryTypesLoading}
              />
            </div>

            <div>
              <label style={labelStyle}>Subquery Type</label>
              <Select
                options={[
                  { value: '', label: '-- Select Subquery --' },
                  ...subqueryTypes.map((sq) => ({ value: sq.id, label: sq.name })),
                ]}
                value={selectedSubqueryTypeId}
                onChange={(val) => setSelectedSubqueryTypeId(String(val))}
                disabled={!selectedQueryTypeId || subqueryTypes.length === 0}
              />
            </div>
          </div>

          {/* Priority Pills */}
          <div>
            <label style={labelStyle}>Priority</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.35rem' }}>
              {PRIORITY_OPTIONS.map((p) => {
                const isSelected = priority === p.value;
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPriority(p.value)}
                    style={{
                      padding: '0.3rem 0.2rem',
                      borderRadius: '5px',
                      fontSize: '0.72rem',
                      fontWeight: isSelected ? 700 : 500,
                      backgroundColor: isSelected ? p.bg : '#ffffff',
                      color: isSelected ? p.color : '#475569',
                      border: isSelected ? `1.5px solid ${p.color}` : '1px solid #cbd5e1',
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Support Level & Channel */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div>
              <label style={labelStyle}>Support Level</label>
              <Select
                options={[
                  { value: '', label: '-- Default Level --' },
                  ...supportLevels.map((l) => ({ value: l.code || l.name, label: l.name })),
                ]}
                value={level}
                onChange={(val) => setLevel(String(val))}
              />
            </div>

            <div>
              <label style={labelStyle}>Channel</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.35rem' }}>
                {CHANNEL_OPTIONS.map((c) => {
                  const isSelected = ticketType === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setTicketType(c.value)}
                      style={{
                        padding: '0.45rem 0.2rem',
                        borderRadius: '5px',
                        fontSize: '0.72rem',
                        fontWeight: isSelected ? 700 : 500,
                        backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                        color: isSelected ? '#2563eb' : '#475569',
                        border: isSelected ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                        cursor: 'pointer',
                        textAlign: 'center',
                      }}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Status (Edit Mode) */}
          {mode === 'edit' && (
            <div>
              <label style={labelStyle}>Ticket Status</label>
              <Select
                options={STATUS_OPTIONS}
                value={status}
                onChange={(val) => setStatus(val as TicketStatus)}
              />
            </div>
          )}

          {/* Title */}
          <div>
            <label style={labelStyle}>
              Ticket Title <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. License Activation Issue on POS"
              required
              style={inputStyle}
            />
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle}>Detailed Query / Issue Description</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onPaste={handleDescriptionPaste}
              placeholder="Describe the issue, error codes, steps to reproduce..."
              style={{
                ...inputStyle,
                height: 'auto',
                padding: '0.45rem 0.65rem',
                fontFamily: 'inherit',
                resize: 'vertical',
              }}
            />
            {pastingImage && (
              <span style={{ fontSize: '0.72rem', color: '#2563eb', fontWeight: 600, display: 'block', marginTop: '0.2rem' }}>
                Uploading pasted screenshot...
              </span>
            )}
          </div>
        </div>

        {/* CARD 3: ASSIGNMENT & ATTACHMENTS */}
        <div style={cardStyle}>
          <div style={sectionTitleStyle}>
            <Users size={14} color="#2563eb" />
            3. Assignment &amp; Attachments
          </div>

          {/* Team & Assignee */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div>
              <label style={labelStyle}>Assigned Team</label>
              <Select
                options={[
                  { value: '', label: '-- Unassigned --' },
                  ...teams.map((t) => ({ value: t.id, label: t.name })),
                ]}
                value={teamId}
                onChange={(val) => setTeamId(String(val))}
              />
            </div>

            <div>
              <label style={labelStyle}>Staff Member</label>
              <Select
                options={[
                  { value: '', label: '-- Auto / Unassigned --' },
                  ...users.map((u) => ({ value: u.id, label: u.name })),
                ]}
                value={assigneeId}
                onChange={(val) => setAssigneeId(String(val))}
              />
            </div>
          </div>

          {/* Photo & Screenshot Upload */}
          <div>
            <label style={labelStyle}>Screenshots &amp; Photos</label>
            <ImageUpload
              folder="tickets"
              value={imageUrls}
              onChange={setImageUrls}
              maxFiles={5}
              multiple
            />
          </div>
        </div>
      </form>

      {/* ── Sticky Mobile Bottom Action Bar ── */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderTop: '1px solid #e2e8f0',
          padding: '0.65rem 1rem env(safe-area-inset-bottom, 0.65rem) 1rem',
          display: 'flex',
          gap: '0.65rem',
          alignItems: 'center',
          zIndex: 50,
          boxShadow: '0 -3px 10px rgba(0, 0, 0, 0.05)',
        }}
      >
        <Button
          type="button"
          variant="secondary"
          onClick={handleCancel}
          style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={handleSave}
          disabled={saving}
          style={{
            flex: 2,
            padding: '0.5rem',
            fontSize: '0.85rem',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem',
          }}
        >
          <Save size={15} />
          {saving ? 'Saving...' : isEdit ? 'Update Ticket' : 'Create Ticket'}
        </Button>
      </div>

      {/* ── Quick Add Caller Modal Dialog (Mobile Optimized) ── */}
      {showAddCallerModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              padding: '1.25rem',
              borderRadius: '12px',
              maxWidth: '380px',
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e2e8f0',
            }}
          >
            <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              + Add Caller Contact
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.75rem', margin: '0 0 1rem 0' }}>
              Link new contact to selected Organisation.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <div>
                <label style={labelStyle}>
                  Full Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sarah Jenkins"
                  value={newCallerName}
                  onChange={(e) => setNewCallerName(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Phone Number</label>
                <input
                  type="text"
                  placeholder="e.g. +91 9876543210"
                  value={newCallerPhone}
                  onChange={(e) => setNewCallerPhone(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. sarah@company.com"
                  value={newCallerEmail}
                  onChange={(e) => setNewCallerEmail(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div>
                  <label style={labelStyle}>Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. Store Mgr"
                    value={newCallerDesignation}
                    onChange={(e) => setNewCallerDesignation(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Sales"
                    value={newCallerDepartment}
                    onChange={(e) => setNewCallerDepartment(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem' }}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowAddCallerModal(false)}
                disabled={addingCaller}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleQuickAddCaller}
                disabled={addingCaller}
                style={{ padding: '0.35rem 0.85rem', fontSize: '0.78rem' }}
              >
                {addingCaller ? 'Saving...' : 'Add & Select'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
