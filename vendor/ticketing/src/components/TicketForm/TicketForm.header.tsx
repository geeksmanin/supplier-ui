import React from 'react';
import { ArrowLeft, Save, Building2, Key, FileText, Sparkles } from 'lucide-react';
import { Button } from '@geeksman/core-ui';
import type { TicketFormSubProps } from './TicketForm.types';
import { ticketFormStyles as s } from './TicketForm.styles';

export const TicketFormHeader: React.FC<
  Pick<
    TicketFormSubProps,
    | 'saving'
    | 'handleSave'
    | 'handleCancel'
    | 'omniSearchQuery'
    | 'setOmniSearchQuery'
    | 'omniLoading'
    | 'showOmniDropdown'
    | 'setShowOmniDropdown'
    | 'omniResults'
    | 'omniRef'
    | 'handleSelectOmniSubscription'
    | 'handleSelectOmniOrder'
    | 'handleSelectOmniOrg'
  >
> = ({
  saving,
  handleSave,
  handleCancel,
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
}) => (
  <div style={s.topBar}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
      <button type="button" onClick={handleCancel} style={s.backButton} title="Back to Tickets (Esc)">
        <ArrowLeft size={16} />
        <span>Back to Tickets</span>
      </button>
    </div>

    <div ref={omniRef} style={s.omniWrapper}>
      <div style={s.omniInputRow}>
        <div style={s.omniIcon}><Sparkles size={16} /></div>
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
          placeholder="⚡ Fast Omni-Search: Type Subscription License #, Sales Order #, Phone, or Customer..."
          style={s.omniInput}
        />
        {omniLoading && (
          <span
            aria-label="Searching"
            className="animate-pulse"
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', width: '56px', height: '12px', borderRadius: '6px', backgroundColor: '#cbd5e1' }}
          />
        )}
      </div>

      {showOmniDropdown && omniSearchQuery.trim().length >= 2 && (
        <div style={s.omniDropdown}>
          <div style={s.omniHeader}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Omni Search Matches
            </span>
            <button type="button" onClick={() => setShowOmniDropdown(false)} style={{ background: 'none', border: 'none', fontSize: '0.75rem', color: '#94a3b8', cursor: 'pointer' }}>
              Close ✕
            </button>
          </div>

          {omniResults.subscriptions.length > 0 && (
            <div style={{ marginTop: '0.4rem' }}>
              <div style={s.omniGroupTitle}>🔑 Subscription Licenses ({omniResults.subscriptions.length})</div>
              {omniResults.subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  onClick={() => handleSelectOmniSubscription(sub)}
                  style={s.omniItemRow}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#eff6ff')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Key size={14} color="#2563eb" />
                    <span style={{ fontWeight: 700, color: '#1e293b' }}>{sub.license_number || 'License'}</span>
                    {sub.subscription_name && <span style={{ color: '#64748b', fontSize: '0.78rem' }}>({sub.subscription_name})</span>}
                  </div>
                  {sub.customer_name && <span style={{ fontSize: '0.75rem', color: '#475569', fontWeight: 600, backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{sub.customer_name}</span>}
                </div>
              ))}
            </div>
          )}

          {omniResults.orders.length > 0 && (
            <div style={{ marginTop: '0.4rem' }}>
              <div style={{ ...s.omniGroupTitle, color: '#059669' }}>📄 Sales Orders ({omniResults.orders.length})</div>
              {omniResults.orders.map((ord) => (
                <div
                  key={ord.id}
                  onClick={() => handleSelectOmniOrder(ord)}
                  style={s.omniItemRow}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ecfdf5')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FileText size={14} color="#059669" />
                    <span style={{ fontWeight: 700, color: '#1e293b' }}>{ord.order_number}</span>
                  </div>
                  {ord.customer_name && <span style={{ fontSize: '0.75rem', color: '#475569', fontWeight: 600, backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{ord.customer_name}</span>}
                </div>
              ))}
            </div>
          )}

          {omniResults.organisations.length > 0 && (
            <div style={{ marginTop: '0.4rem' }}>
              <div style={{ ...s.omniGroupTitle, color: '#7c3aed' }}>🏢 Customers / Organisations ({omniResults.organisations.length})</div>
              {omniResults.organisations.map((org) => (
                <div
                  key={org.id}
                  onClick={() => handleSelectOmniOrg(org)}
                  style={s.omniItemRow}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f5f3ff')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Building2 size={14} color="#7c3aed" />
                    <span style={{ fontWeight: 700, color: '#1e293b' }}>{org.name}</span>
                    {org.code && <span style={{ color: '#64748b', fontSize: '0.75rem' }}>({org.code})</span>}
                  </div>
                  {org.phone && <span style={{ fontSize: '0.75rem', color: '#64748b' }}>📞 {org.phone}</span>}
                </div>
              ))}
            </div>
          )}

          {omniResults.subscriptions.length === 0 && omniResults.orders.length === 0 && omniResults.organisations.length === 0 && !omniLoading && (
            <div style={{ padding: '1rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.82rem' }}>
              No matching subscriptions, orders, or customers found.
            </div>
          )}
        </div>
      )}
    </div>

    <div style={s.actionRow}>
      <Button type="button" variant="secondary" onClick={handleCancel} style={s.actionBtn}>Cancel</Button>
      <Button type="button" variant="primary" onClick={handleSave} disabled={saving} style={s.saveBtn}>
        <Save size={14} style={{ marginRight: '4px' }} />
        {saving ? 'Saving...' : 'Save Ticket (Ctrl+S)'}
      </Button>
    </div>
  </div>
);

export const QuickAddCallerDialog: React.FC<
  Pick<
    TicketFormSubProps,
    | 'showAddCallerModal'
    | 'setShowAddCallerModal'
    | 'newCallerName'
    | 'setNewCallerName'
    | 'newCallerPhone'
    | 'setNewCallerPhone'
    | 'newCallerEmail'
    | 'setNewCallerEmail'
    | 'newCallerDesignation'
    | 'setNewCallerDesignation'
    | 'newCallerDepartment'
    | 'setNewCallerDepartment'
    | 'addingCaller'
    | 'handleQuickAddCaller'
  >
> = ({
  showAddCallerModal, setShowAddCallerModal, newCallerName, setNewCallerName,
  newCallerPhone, setNewCallerPhone, newCallerEmail, setNewCallerEmail,
  newCallerDesignation, setNewCallerDesignation, newCallerDepartment, setNewCallerDepartment,
  addingCaller, handleQuickAddCaller,
}) => {
  if (!showAddCallerModal) return null;
  return (
    <div style={s.modalBackdrop}>
      <div style={s.modalPanel}>
        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>+ Add New Caller Contact</h3>
        <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '1.25rem' }}>Create a new contact person and link them to the selected Organisation.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div><label style={s.label}>Full Name <span style={{ color: '#ef4444' }}>*</span></label><input type="text" placeholder="e.g. Sarah Jenkins" value={newCallerName} onChange={(e) => setNewCallerName(e.target.value)} style={s.input} /></div>
          <div><label style={s.label}>Phone Number</label><input type="text" placeholder="e.g. +91 9876543210" value={newCallerPhone} onChange={(e) => setNewCallerPhone(e.target.value)} style={s.input} /></div>
          <div><label style={s.label}>Email Address</label><input type="email" placeholder="e.g. sarah@company.com" value={newCallerEmail} onChange={(e) => setNewCallerEmail(e.target.value)} style={s.input} /></div>
          <div style={s.twoCol}>
            <div><label style={s.label}>Designation</label><input type="text" placeholder="e.g. Store Manager" value={newCallerDesignation} onChange={(e) => setNewCallerDesignation(e.target.value)} style={s.input} /></div>
            <div><label style={s.label}>Department</label><input type="text" placeholder="e.g. Operations / Sales" value={newCallerDepartment} onChange={(e) => setNewCallerDepartment(e.target.value)} style={s.input} /></div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <Button type="button" variant="secondary" onClick={() => setShowAddCallerModal(false)} disabled={addingCaller} style={s.actionBtn}>Cancel</Button>
          <Button type="button" variant="primary" onClick={handleQuickAddCaller} disabled={addingCaller} style={s.saveBtn}>{addingCaller ? 'Saving...' : 'Add & Select'}</Button>
        </div>
      </div>
    </div>
  );
};
