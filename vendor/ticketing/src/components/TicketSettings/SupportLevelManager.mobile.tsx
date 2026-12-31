import React from 'react';
import { Button } from '@geeksman/core-ui';
import { Plus, Edit2, Trash2, ShieldAlert, Award, Search } from 'lucide-react';
import type { SupportLevelManagerProps } from './SupportLevelManager.types';
import { SupportLevelModalMobile } from './SupportLevelModal.mobile';

export const SupportLevelManagerMobile: React.FC<SupportLevelManagerProps> = (props) => {
  const {
  levels,
  loading,
  searchVal,
  setSearchVal,
  showModal,
  setShowModal,
  editingLevel,
  name,
  setName,
  code,
  setCode,
  description,
  setDescription,
  color,
  setColor,
  sortOrder,
  setSortOrder,
  isActive,
  setIsActive,
  saving,
  deleteId,
  setDeleteId,
  handleOpenCreate,
  handleOpenEdit,
  handleSave,
  handleDelete,
  COLOR_PRESETS,
  } = props;
  const filteredLevels = levels.filter(
    (lvl) =>
      lvl.name.toLowerCase().includes(searchVal.toLowerCase()) ||
      lvl.code.toLowerCase().includes(searchVal.toLowerCase()) ||
      (lvl.description && lvl.description.toLowerCase().includes(searchVal.toLowerCase()))
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '3rem' }}>
      {/* Mobile Top Header & Search */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2
              style={{
                fontSize: '1.15rem',
                fontWeight: 800,
                margin: 0,
                color: '#0f172a',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Award size={20} color="#2563eb" /> Support Levels
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#64748b' }}>
              Dynamic ticket tiers &amp; escalation levels
            </p>
          </div>

          <Button
            onClick={handleOpenCreate}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontSize: '0.8rem',
              padding: '0.5rem 0.85rem',
            }}
          >
            <Plus size={15} /> Add Level
          </Button>
        </div>

        <div style={{ position: 'relative', width: '100%' }}>
          <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '10px' }} />
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search support levels..."
            style={{
              width: '100%',
              padding: '0.55rem 0.75rem 0.55rem 2.2rem',
              fontSize: '0.85rem',
              border: '1px solid #cbd5e1',
              borderRadius: '10px',
              outline: 'none',
              boxSizing: 'border-box',
              backgroundColor: '#ffffff',
            }}
          />
        </div>
      </div>

      {/* Levels Mobile Card Stack */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse" style={{ height: '84px', borderRadius: '12px', backgroundColor: '#e2e8f0' }} />
          ))}
        </div>
      ) : filteredLevels.length === 0 ? (
        <div
          style={{
            padding: '2.5rem 1rem',
            textAlign: 'center',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px dashed #cbd5e1',
          }}
        >
          <ShieldAlert size={36} color="#94a3b8" style={{ margin: '0 auto 0.5rem' }} />
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.25rem', color: '#334155' }}>
            {searchVal ? 'No Matching Levels' : 'No Support Levels'}
          </h3>
          <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 1rem' }}>
            {searchVal ? 'Try adjusting your search query' : 'Create support levels to organize tickets.'}
          </p>
          {!searchVal && (
            <Button onClick={handleOpenCreate} style={{ fontSize: '0.85rem' }}>
              + Add First Level
            </Button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filteredLevels.map((lvl) => {
            const cardColor = lvl.color || '#2563eb';
            return (
              <div
                key={lvl.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      style={{
                        padding: '3px 8px',
                        backgroundColor: `${cardColor}18`,
                        color: cardColor,
                        border: `1.5px solid ${cardColor}`,
                        borderRadius: '6px',
                        fontSize: '0.78rem',
                        fontWeight: 800,
                        letterSpacing: '0.04em',
                      }}
                    >
                      {lvl.code}
                    </span>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>{lvl.name}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(lvl)}
                      style={{
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        padding: '5px 9px',
                        cursor: 'pointer',
                        color: '#475569',
                      }}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(lvl.id)}
                      style={{
                        background: '#fff1f2',
                        border: '1px solid #fecdd3',
                        borderRadius: '6px',
                        padding: '5px 9px',
                        cursor: 'pointer',
                        color: '#e11d48',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {lvl.description && (
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', lineHeight: 1.4 }}>
                    {lvl.description}
                  </p>
                )}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '1px solid #f1f5f9',
                    paddingTop: '0.5rem',
                    fontSize: '0.75rem',
                    color: '#64748b',
                  }}
                >
                  <span>Sort Order: <strong>{lvl.sort_order || 0}</strong></span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: lvl.is_active ? '#10b981' : '#94a3b8',
                      }}
                    />
                    {lvl.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mobile Form Modal / Sheet */}
      <SupportLevelModalMobile {...props} />

      {deleteId && (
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
              padding: '1.5rem',
              width: '100%',
              boxShadow: '0 -10px 25px rgba(0, 0, 0, 0.2)',
            }}
          >
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
              Delete Support Level?
            </h3>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.82rem', color: '#64748b', lineHeight: 1.4 }}>
              Are you sure you want to remove this support level? Tickets linked to this level will retain their text identifier.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Button variant="secondary" onClick={() => setDeleteId(null)} style={{ flex: 1 }}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => handleDelete(deleteId)} style={{ flex: 1 }}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
