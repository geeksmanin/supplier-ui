import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { X } from 'lucide-react';
import type { SubqueryTypeModalProps } from './SubqueryTypeModal';

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.6rem 0.75rem',
  fontSize: '0.9rem',
  border: '1px solid #cbd5e1',
  borderRadius: '8px',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8rem',
  fontWeight: 600,
  color: '#334155',
  marginBottom: '4px',
};

export const SubqueryTypeModalMobile: React.FC<SubqueryTypeModalProps> = ({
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
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        zIndex: 10000,
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '18px',
          borderTopRightRadius: '18px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 -10px 25px rgba(0, 0, 0, 0.2)',
        }}
      >
        <div
          style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            backgroundColor: '#ffffff',
            zIndex: 1,
          }}
        >
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
            {editingSubquery ? 'Edit Subquery' : 'Add New Subquery'}
          </h3>
          <button
            type="button"
            onClick={() => setShowSubqueryModal(false)}
            style={{ background: 'none', border: 'none', padding: '4px', cursor: 'pointer', color: '#94a3b8' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSaveSubquery} style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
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
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600, color: '#334155' }}>
            <input
              type="checkbox"
              checked={subqueryIsActive}
              onChange={(e) => setSubqueryIsActive(e.target.checked)}
              style={{ accentColor: '#2563eb', width: '18px', height: '18px' }}
            />
            Active
          </label>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <Button variant="secondary" onClick={() => setShowSubqueryModal(false)} type="button" style={{ flex: 1 }}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={savingSubquery} style={{ flex: 1 }}>
              {savingSubquery ? 'Saving...' : 'Save Subquery'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
