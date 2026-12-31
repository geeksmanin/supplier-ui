import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import type { QueryTypeModalProps } from './QueryTypeModal';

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

export const QueryTypeModalDesktop: React.FC<QueryTypeModalProps> = ({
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
          {editingQuery ? 'Edit Query Type' : 'Add New Query Type'}
        </h3>

        <form onSubmit={handleSaveQuery} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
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

            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingTop: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                <input
                  type="checkbox"
                  checked={queryIsActive}
                  onChange={(e) => setQueryIsActive(e.target.checked)}
                  style={{ accentColor: '#2563eb', width: '16px', height: '16px' }}
                />
                Active
              </label>
            </div>
          </div>

          <div>
            <label style={labelStyle}>
              Applicable Brands
              <span style={{ fontWeight: 400, color: '#64748b', marginLeft: '4px' }}>(leave empty = applies to all brands)</span>
            </label>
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
              placeholder={brandsLoading ? 'Loading brands...' : 'Select brands this query applies to...'}
              disabled={brandsLoading}
            />
            {queryBrandIds.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.4rem' }}>
                {queryBrandIds.map((bid) => {
                  const brand = availableBrands.find((b) => b.id === bid);
                  return (
                    <span
                      key={bid}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#1d4ed8',
                        backgroundColor: '#dbeafe',
                        border: '1px solid #bfdbfe',
                        padding: '2px 7px',
                        borderRadius: '4px',
                      }}
                    >
                      {brand?.name || bid}
                      <button
                        type="button"
                        onClick={() => setQueryBrandIds((prev) => prev.filter((id) => id !== bid))}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#93c5fd', padding: 0, lineHeight: 1 }}
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
            <Button variant="secondary" onClick={() => setShowQueryModal(false)} type="button">
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={savingQuery}>
              {savingQuery ? 'Saving...' : 'Save Query Type'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
