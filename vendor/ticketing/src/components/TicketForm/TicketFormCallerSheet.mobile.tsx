import React from 'react';
import { Button } from '@geeksman/core-ui';

interface TicketFormMobileCallerModalProps {
  showAddCallerModal: boolean;
  setShowAddCallerModal: (v: boolean) => void;
  newCallerName: string;
  setNewCallerName: (v: string) => void;
  newCallerPhone: string;
  setNewCallerPhone: (v: string) => void;
  newCallerEmail: string;
  setNewCallerEmail: (v: string) => void;
  newCallerDesignation: string;
  setNewCallerDesignation: (v: string) => void;
  newCallerDepartment: string;
  setNewCallerDepartment: (v: string) => void;
  addingCaller: boolean;
  handleQuickAddCaller: () => void;
  labelStyle: React.CSSProperties;
  inputStyle: React.CSSProperties;
}

export const TicketFormMobileCallerModal: React.FC<TicketFormMobileCallerModalProps> = ({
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
  labelStyle,
  inputStyle,
}) => {
  if (!showAddCallerModal) return null;

  return (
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
  );
};
