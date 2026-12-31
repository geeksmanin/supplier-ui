import React from 'react';
import { Button } from '@geeksman/core-ui';
import { Plus, Edit2, Trash2, ShieldAlert, Award, Search } from 'lucide-react';
import type { SupportLevelManagerProps } from './SupportLevelManager.types';
import { SupportLevelModalDesktop } from './SupportLevelModal.desktop';

export const SupportLevelManagerDesktop: React.FC<SupportLevelManagerProps> = (props) => {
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Header Card */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#ffffff',
          padding: '1.25rem 1.5rem',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        }}
      >
        <div>
          <h2
            style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              margin: 0,
              color: '#0f172a',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <Award size={22} color="#2563eb" /> Support Levels Master
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
            Define custom support tiers (e.g. L1, L2, L3, L4, NOC, VIP Escalation) to organize queries and automate staff routing.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '9px' }} />
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search levels..."
              style={{
                padding: '0.45rem 0.75rem 0.45rem 2rem',
                fontSize: '0.85rem',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                outline: 'none',
                width: '200px',
              }}
            />
          </div>
          <Button onClick={handleOpenCreate} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Plus size={16} /> + Add Support Level
          </Button>
        </div>
      </div>

      {/* Main Grid View */}
      {loading ? (
        <div className="animate-pulse" style={{ height: '80px', borderRadius: '12px', backgroundColor: '#e2e8f0' }} />
      ) : filteredLevels.length === 0 ? (
        <div
          style={{
            padding: '3.5rem 1.5rem',
            textAlign: 'center',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px dashed #cbd5e1',
          }}
        >
          <ShieldAlert size={40} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 0.5rem', color: '#334155' }}>
            {searchVal ? 'No Matching Levels' : 'No Support Levels Configured'}
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 1rem' }}>
            {searchVal ? 'Try adjusting your search criteria' : 'Create support levels to organize tickets and assign staff accordingly.'}
          </p>
          {!searchVal && <Button onClick={handleOpenCreate}>+ Create First Level</Button>}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1rem' }}>
          {filteredLevels.map((lvl) => {
            const cardColor = lvl.color || '#2563eb';
            return (
              <div
                key={lvl.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.15rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.85rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                  transition: 'box-shadow 0.15s ease, transform 0.15s ease',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span
                        style={{
                          padding: '3px 9px',
                          backgroundColor: `${cardColor}18`,
                          color: cardColor,
                          border: `1.5px solid ${cardColor}`,
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 800,
                          letterSpacing: '0.04em',
                        }}
                      >
                        {lvl.code}
                      </span>
                      <span style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>{lvl.name}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(lvl)}
                        title="Edit Level"
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          padding: '4px 8px',
                          cursor: 'pointer',
                          color: '#475569',
                        }}
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(lvl.id)}
                        title="Delete Level"
                        style={{
                          background: '#fff1f2',
                          border: '1px solid #fecdd3',
                          borderRadius: '6px',
                          padding: '4px 8px',
                          cursor: 'pointer',
                          color: '#e11d48',
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {lvl.description ? (
                    <p style={{ margin: '0 0 0.5rem', fontSize: '0.83rem', color: '#64748b', lineHeight: 1.45 }}>
                      {lvl.description}
                    </p>
                  ) : (
                    <p style={{ margin: '0 0 0.5rem', fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>
                      No description provided
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '1px solid #f1f5f9',
                    paddingTop: '0.6rem',
                    fontSize: '0.78rem',
                    color: '#64748b',
                  }}
                >
                  <span style={{ fontWeight: 600 }}>Sort Order: {lvl.sort_order || 0}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: lvl.is_active ? '#10b981' : '#94a3b8' }} />
                    {lvl.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <SupportLevelModalDesktop {...props} />

      {deleteId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '1rem',
          }}
        >
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '1.5rem', maxWidth: '400px', width: '100%' }}>
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>Delete Support Level?</h3>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.85rem', color: '#64748b' }}>
              Are you sure you want to remove this support level? Tickets currently linked to this level will retain their text identifier.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
              <Button variant="danger" onClick={() => handleDelete(deleteId)}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
