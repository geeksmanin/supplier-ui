import React from 'react';
import { Button } from '@geeksman/core-ui';
import { Check } from 'lucide-react';
import { REFERENCE_TYPE_OPTIONS, type FilterTabManagerProps } from './FilterTabManager.types';

interface FilterTabModalMobileProps extends FilterTabManagerProps {
  toggleQueryType: (id: string) => void;
  toggleReferenceType: (val: string) => void;
}

export const FilterTabModalMobile: React.FC<FilterTabModalMobileProps> = ({
  showModal,
  setShowModal,
  editingTab,
  name,
  setName,
  slug,
  setSlug,
  color,
  setColor,
  selectedQueryTypeIds,
  selectedReferenceTypes,
  sortOrder,
  setSortOrder,
  isActive,
  setIsActive,
  saving,
  handleSave,
  COLOR_PRESETS,
  queryTypes,
  toggleQueryType,
  toggleReferenceType,
}) => {
  return (
    <>
      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'flex-end',
            zIndex: 1000,
            backdropFilter: 'blur(3px)',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderTopLeftRadius: '16px',
              borderTopRightRadius: '16px',
              width: '100%',
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: '1.25rem',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                {editingTab ? 'Edit Filter Tab' : 'Add Filter Tab'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{ border: 'none', background: 'transparent', fontSize: '1.25rem', color: '#94a3b8' }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.25rem' }}>
                  Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Purchase"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editingTab) {
                      setSlug(e.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_'));
                    }
                  }}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.25rem' }}>
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. purchase_queue"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem', fontFamily: 'monospace', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                  Badge Color
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setColor(preset.value)}
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        backgroundColor: preset.value,
                        border: color === preset.value ? '2px solid #0f172a' : '2px solid transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                      }}
                    >
                      {color === preset.value && <Check size={12} />}
                    </button>
                  ))}
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    style={{ width: '28px', height: '28px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.25rem' }}>
                  Query Types
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', maxHeight: '100px', overflowY: 'auto', padding: '0.4rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: '#fafafa' }}>
                  {queryTypes.map((qt) => (
                    <button
                      key={qt.id}
                      type="button"
                      onClick={() => toggleQueryType(qt.id)}
                      style={{
                        padding: '0.2rem 0.5rem',
                        borderRadius: '9999px',
                        fontSize: '0.725rem',
                        fontWeight: 600,
                        border: selectedQueryTypeIds.includes(qt.id) ? '1px solid #2563eb' : '1px solid #cbd5e1',
                        backgroundColor: selectedQueryTypeIds.includes(qt.id) ? '#eff6ff' : '#ffffff',
                        color: selectedQueryTypeIds.includes(qt.id) ? '#1d4ed8' : '#475569',
                      }}
                    >
                      {qt.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.25rem' }}>
                  Reference Types
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', maxHeight: '100px', overflowY: 'auto', padding: '0.4rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: '#fafafa' }}>
                  {REFERENCE_TYPE_OPTIONS.map((rt) => (
                    <button
                      key={rt.value}
                      type="button"
                      onClick={() => toggleReferenceType(rt.value)}
                      style={{
                        padding: '0.2rem 0.5rem',
                        borderRadius: '9999px',
                        fontSize: '0.725rem',
                        fontWeight: 600,
                        border: selectedReferenceTypes.includes(rt.value) ? '1px solid #059669' : '1px solid #cbd5e1',
                        backgroundColor: selectedReferenceTypes.includes(rt.value) ? '#ecfdf5' : '#ffffff',
                        color: selectedReferenceTypes.includes(rt.value) ? '#047857' : '#475569',
                      }}
                    >
                      {rt.value}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ width: '45%' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.25rem' }}>
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    style={{ width: '100%', padding: '0.45rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box' }}
                  />
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.825rem', fontWeight: 600, color: '#334155' }}>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                  />
                  Active
                </label>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)} style={{ flex: 1 }}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={saving} style={{ flex: 1 }}>
                  {saving ? 'Saving...' : editingTab ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
    </>
  );
};
