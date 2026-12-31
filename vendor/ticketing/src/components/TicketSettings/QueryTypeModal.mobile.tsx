import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { X } from 'lucide-react';
import type { QueryTypeModalProps } from './QueryTypeModal';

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

export const QueryTypeModalMobile: React.FC<QueryTypeModalProps> = ({
  showQueryModal,
  setShowQueryModal,
  editingQuery,
  queryName,
  setQueryName,
  queryDesc,
  setQueryDesc,
  queryLevel,
  setQueryLevel,
  querySortOrder,
  setQuerySortOrder,
  queryIsActive,
  setQueryIsActive,
  queryBrandIds,
  setQueryBrandIds,
  savingQuery,
  supportLevels,
  availableBrands,
  brandsLoading,
  handleSaveQuery,
}) => {
  if (!showQueryModal) return null;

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
            {editingQuery ? 'Edit Query Type' : 'Add New Query Type'}
          </h3>
          <button
            type="button"
            onClick={() => setShowQueryModal(false)}
            style={{ background: 'none', border: 'none', padding: '4px', cursor: 'pointer', color: '#94a3b8' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSaveQuery} style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div>
            <label style={labelStyle}>
              Query Type Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. POS Terminal & Hardware"
              value={queryName}
              onChange={(e) => setQueryName(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Description</label>
            <input
              type="text"
              placeholder="e.g. Issues concerning POS printers, barcode scanners, etc."
              value={queryDesc}
              onChange={(e) => setQueryDesc(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={labelStyle}>Query Level</label>
              <Select
                options={supportLevels.map((lvl) => ({
                  value: lvl.code,
                  label: `${lvl.code} - ${lvl.name}`,
                }))}
                value={queryLevel}
                onChange={(val) => setQueryLevel(String(val || ''))}
                placeholder={supportLevels.length === 0 ? 'No levels' : 'Select Level'}
              />
            </div>

            <div>
              <label style={labelStyle}>Sort Order</label>
              <input
                type="number"
                value={querySortOrder}
                onChange={(e) => setQuerySortOrder(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600, color: '#334155' }}>
            <input
              type="checkbox"
              checked={queryIsActive}
              onChange={(e) => setQueryIsActive(e.target.checked)}
              style={{ accentColor: '#2563eb', width: '18px', height: '18px' }}
            />
            Active
          </label>

          <div>
            <label style={labelStyle}>Applicable Brands (empty = all)</label>
            <Select
              options={availableBrands.map((b) => ({ value: b.id, label: b.name }))}
              value={queryBrandIds}
              onChange={(val) => {
                if (Array.isArray(val)) {
                  setQueryBrandIds(val.map(String));
                } else if (val === '' || val == null) {
                  setQueryBrandIds([]);
                } else {
                  const strVal = String(val);
                  setQueryBrandIds((prev) =>
                    prev.includes(strVal) ? prev.filter((id) => id !== strVal) : [...prev, strVal]
                  );
                }
              }}
              multi
              placeholder={brandsLoading ? 'Loading brands...' : 'Select brands...'}
              disabled={brandsLoading}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <Button variant="secondary" onClick={() => setShowQueryModal(false)} type="button" style={{ flex: 1 }}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={savingQuery} style={{ flex: 1 }}>
              {savingQuery ? 'Saving...' : 'Save Query Type'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
