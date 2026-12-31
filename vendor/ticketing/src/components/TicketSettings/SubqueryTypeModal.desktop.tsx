import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import type { SubqueryTypeModalProps } from './SubqueryTypeModal';

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.5rem 0.75rem',
  fontSize: '0.85rem',
  border: '1px solid #cbd5e1',
  borderRadius: '7px',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: 600,
  color: '#334155',
  marginBottom: '4px',
};

export const SubqueryTypeModalDesktop: React.FC<SubqueryTypeModalProps> = ({
  showSubqueryModal,
  setShowSubqueryModal,
  editingSubquery,
  subqueryName,
  setSubqueryName,
  subqueryDesc,
  setSubqueryDesc,
  subqueryLevel,
  setSubqueryLevel,
  subquerySortOrder,
  setSubquerySortOrder,
  subqueryIsActive,
  setSubqueryIsActive,
  savingSubquery,
  supportLevels,
  handleSaveSubquery,
}) => {
  if (!showSubqueryModal) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          width: '460px',
          maxWidth: '92vw',
          padding: '1.5rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
        }}
      >
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 1rem 0', color: '#0f172a' }}>
          {editingSubquery ? 'Edit Subquery' : 'Add New Subquery'}
        </h3>

        <form onSubmit={handleSaveSubquery} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div>
            <label style={labelStyle}>
              Subquery Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Printer Driver & Setup"
              value={subqueryName}
              onChange={(e) => setSubqueryName(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Description</label>
            <input
              type="text"
              placeholder="e.g. Configuration of USB or network ESC/POS thermal printers"
              value={subqueryDesc}
              onChange={(e) => setSubqueryDesc(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={labelStyle}>Subquery Level</label>
              <Select
                options={supportLevels.map((lvl) => ({
                  value: lvl.code,
                  label: `${lvl.code} - ${lvl.name}`,
                }))}
                value={subqueryLevel}
                onChange={(val) => setSubqueryLevel(String(val || ''))}
                placeholder={supportLevels.length === 0 ? 'No levels' : 'Select Level'}
              />
            </div>

            <div>
              <label style={labelStyle}>Sort Order</label>
              <input
                type="number"
                value={subquerySortOrder}
                onChange={(e) => setSubquerySortOrder(Number(e.target.value))}
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingTop: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                <input
                  type="checkbox"
                  checked={subqueryIsActive}
                  onChange={(e) => setSubqueryIsActive(e.target.checked)}
                  style={{ accentColor: '#2563eb', width: '16px', height: '16px' }}
                />
                Active
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
            <Button variant="secondary" onClick={() => setShowSubqueryModal(false)} type="button">
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={savingSubquery}>
              {savingSubquery ? 'Saving...' : 'Save Subquery'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
