import React from 'react';
import { Button } from '@geeksman/core-ui';
import { Plus, Edit2, Trash2, ShieldAlert, SlidersHorizontal, Search } from 'lucide-react';
import { REFERENCE_TYPE_OPTIONS, type FilterTabManagerProps } from './FilterTabManager.types';
import { FilterTabModalDesktop } from './FilterTabModal.desktop';

const cardBoxStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
};

const thStyle: React.CSSProperties = { padding: '0.85rem 1.25rem' };
const tdStyle: React.CSSProperties = { padding: '0.85rem 1.25rem' };
const tagChipStyle: React.CSSProperties = {
  fontSize: '0.725rem',
  backgroundColor: '#f1f5f9',
  color: '#334155',
  padding: '0.15rem 0.45rem',
  borderRadius: '4px',
  border: '1px solid #e2e8f0',
};
const refChipStyle: React.CSSProperties = {
  fontSize: '0.725rem',
  backgroundColor: '#eef2ff',
  color: '#4338ca',
  padding: '0.15rem 0.45rem',
  borderRadius: '4px',
  border: '1px solid #c7d2fe',
};
const emptyMutedStyle: React.CSSProperties = { fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' };
const chipWrapStyle: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '0.35rem' };
const iconActionBtnStyle: React.CSSProperties = {
  padding: '0.35rem',
  borderRadius: '6px',
  border: '1px solid #cbd5e1',
  backgroundColor: '#ffffff',
  color: '#475569',
  cursor: 'pointer',
};

export const FilterTabManagerDesktop: React.FC<FilterTabManagerProps> = (props) => {
  const {
  tabs,
  queryTypes,
  loading,
  searchVal,
  setSearchVal,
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
  setSelectedQueryTypeIds,
  selectedReferenceTypes,
  setSelectedReferenceTypes,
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
  const filteredTabs = tabs.filter(
    (t) =>
      t.name.toLowerCase().includes(searchVal.toLowerCase()) ||
      t.slug.toLowerCase().includes(searchVal.toLowerCase())
  );

  const toggleQueryType = (id: string) => {
    setSelectedQueryTypeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleReferenceType = (type: string) => {
    setSelectedReferenceTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
  };

  const getQueryTypeName = (id: string) => {
    const qt = queryTypes.find((q) => q.id === id);
    return qt ? qt.name : id;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Header Card */}
      <div
        style={{
          ...cardBoxStyle,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1.25rem 1.5rem',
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
            <SlidersHorizontal size={22} color="#2563eb" /> Filter Tabs &amp; Dynamic Queues
          </h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#64748b' }}>
            Configure dynamic filter pills and queue tabs mapped to specific query types or reference types.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenCreate} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Plus size={16} /> Add Filter Tab
        </Button>
      </div>

      {/* Filter Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          backgroundColor: '#ffffff',
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
        }}
      >
        <div style={{ position: 'relative', flex: 1, maxWidth: '360px' }}>
          <Search
            size={16}
            color="#94a3b8"
            style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Search filter tabs..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem 0.5rem 2.25rem',
              fontSize: '0.875rem',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Tabs List Table */}
      <div style={{ ...cardBoxStyle, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 600 }}>
              <th style={{ ...thStyle, width: '60px' }}>Order</th>
              <th style={thStyle}>Tab Name &amp; Slug</th>
              <th style={thStyle}>Badge Preview</th>
              <th style={thStyle}>Mapped Query Types</th>
              <th style={thStyle}>Mapped Reference Types</th>
              <th style={{ ...thStyle, width: '100px' }}>Status</th>
              <th style={{ ...thStyle, width: '120px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                  <div className="animate-pulse" style={{ height: '24px', borderRadius: '6px', backgroundColor: '#e2e8f0' }} />
                </td>
              </tr>
            ) : filteredTabs.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                  No filter tabs configured yet.
                </td>
              </tr>
            ) : (
              filteredTabs.map((tab) => (
                <tr key={tab.id} id={`row-${tab.id}`} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.15s' }}>
                  <td style={{ ...tdStyle, color: '#64748b', fontWeight: 600 }}>
                    {tab.sort_order ?? 0}
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{tab.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>{tab.slug}</div>
                  </td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        backgroundColor: `${tab.color || '#059669'}15`,
                        color: tab.color || '#059669',
                        border: `1px solid ${tab.color || '#059669'}40`,
                      }}
                    >
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: tab.color || '#059669' }} />
                      {tab.name}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    {tab.query_type_ids && tab.query_type_ids.length > 0 ? (
                      <div style={chipWrapStyle}>
                        {tab.query_type_ids.map((qid) => (
                          <span key={qid} style={tagChipStyle}>
                            {getQueryTypeName(qid)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={emptyMutedStyle}>Any / None</span>
                    )}
                  </td>
                  <td style={tdStyle}>
                    {tab.reference_types && tab.reference_types.length > 0 ? (
                      <div style={chipWrapStyle}>
                        {tab.reference_types.map((rt) => (
                          <span key={rt} style={refChipStyle}>
                            {rt}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={emptyMutedStyle}>Any / None</span>
                    )}
                  </td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: tab.is_active ? '#ecfdf5' : '#f1f5f9',
                        color: tab.is_active ? '#059669' : '#64748b',
                      }}
                    >
                      {tab.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.35rem' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(tab)}
                        style={iconActionBtnStyle}
                        title="Edit Filter Tab"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(tab.id)}
                        style={{
                          padding: '0.35rem',
                          borderRadius: '6px',
                          border: '1px solid #fee2e2',
                          backgroundColor: '#fff5f5',
                          color: '#dc2626',
                          cursor: 'pointer',
                        }}
                        title="Delete Filter Tab"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      <FilterTabModalDesktop
        {...props}
        toggleQueryType={toggleQueryType}
        toggleReferenceType={toggleReferenceType}
      />

      {deleteId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1100,
            backdropFilter: 'blur(3px)',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '1.75rem',
              maxWidth: '420px',
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#dc2626', marginBottom: '1rem' }}>
              <ShieldAlert size={28} />
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Delete Filter Tab?</h3>
            </div>
            <p style={{ margin: '0 0 1.5rem', fontSize: '0.875rem', color: '#64748b' }}>
              Are you sure you want to delete this filter tab? Tickets will not be deleted, but this tab will no longer appear in the ticket views.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button type="button" variant="secondary" onClick={() => setDeleteId(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => handleDelete(deleteId)}
                style={{ backgroundColor: '#dc2626', borderColor: '#dc2626' }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
