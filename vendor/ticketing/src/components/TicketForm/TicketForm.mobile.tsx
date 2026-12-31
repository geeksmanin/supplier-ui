import React, { useState } from 'react';
import {
  ArrowLeft,
  Save,
  Users,
  Sparkles,
} from 'lucide-react';
import { Button, ImageUpload, Select, DraftBanner } from '@geeksman/core-ui';
import type { SubqueryType } from '../../types/ticket';
import type { TicketFormSubProps } from './TicketForm.types';
import { TicketFormMobileOmniSearch } from './TicketFormMobileOmniSearch';
import { TicketFormMobileCustomerCard } from './TicketFormMobileCustomerCard';
import { TicketFormMobileDetailsCard } from './TicketFormMobileDetailsCard';
import { TicketFormMobileCallerModal } from './TicketFormCallerSheet.mobile';

export const TicketFormMobile: React.FC<TicketFormSubProps> = (props) => {
  const {
    isEdit,
    hideHeader,
    saving,
    error,
    handleSave,
    handleCancel,
    queryTypes,
    users,
    teams,
    selectedQueryTypeId,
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
  } = props;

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

      {showOmniInput && (
        <TicketFormMobileOmniSearch
          omniRef={omniRef}
          omniSearchQuery={omniSearchQuery}
          setOmniSearchQuery={setOmniSearchQuery}
          omniLoading={omniLoading}
          showOmniDropdown={showOmniDropdown}
          setShowOmniDropdown={setShowOmniDropdown}
          setShowOmniInput={setShowOmniInput}
          omniResults={omniResults}
          handleSelectOmniSubscription={handleSelectOmniSubscription}
          handleSelectOmniOrder={handleSelectOmniOrder}
          handleSelectOmniOrg={handleSelectOmniOrg}
        />
      )}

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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
      >
        <TicketFormMobileCustomerCard
          props={props}
          cardStyle={cardStyle}
          sectionTitleStyle={sectionTitleStyle}
          labelStyle={labelStyle}
          inputStyle={inputStyle}
        />

        <TicketFormMobileDetailsCard
          props={props}
          subqueryTypes={subqueryTypes}
          cardStyle={cardStyle}
          sectionTitleStyle={sectionTitleStyle}
          labelStyle={labelStyle}
          inputStyle={inputStyle}
        />

        <div style={cardStyle}>
          <div style={sectionTitleStyle}>
            <Users size={14} color="#2563eb" />
            3. Assignment &amp; Attachments
          </div>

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

      <TicketFormMobileCallerModal
        showAddCallerModal={showAddCallerModal}
        setShowAddCallerModal={setShowAddCallerModal}
        newCallerName={newCallerName}
        setNewCallerName={setNewCallerName}
        newCallerPhone={newCallerPhone}
        setNewCallerPhone={setNewCallerPhone}
        newCallerEmail={newCallerEmail}
        setNewCallerEmail={setNewCallerEmail}
        newCallerDesignation={newCallerDesignation}
        setNewCallerDesignation={setNewCallerDesignation}
        newCallerDepartment={newCallerDepartment}
        setNewCallerDepartment={setNewCallerDepartment}
        addingCaller={addingCaller}
        handleQuickAddCaller={handleQuickAddCaller}
        labelStyle={labelStyle}
        inputStyle={inputStyle}
      />
    </div>
  );
};
