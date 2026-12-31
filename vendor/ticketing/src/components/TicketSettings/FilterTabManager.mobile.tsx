import React from 'react';
import { Button } from '@geeksman/core-ui';
import { Plus, Edit2, Trash2, ShieldAlert, SlidersHorizontal, Search } from 'lucide-react';
import { REFERENCE_TYPE_OPTIONS, type FilterTabManagerProps } from './FilterTabManager.types';
import { FilterTabModalMobile } from './FilterTabModal.mobile';

export const FilterTabManagerMobile: React.FC<FilterTabManagerProps> = (props) => {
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '5rem' }}>
      {/* Top Header Card */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          backgroundColor: '#ffffff',
          padding: '1rem',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2
            style={{
              fontSize: '1.1rem',
              fontWeight: 800,
              margin: 0,
              color: '#0f172a',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <SlidersHorizontal size={18} color="#2563eb" /> Filter Tabs
          </h2>
          <Button variant="primary" onClick={handleOpenCreate} style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}>
            <Plus size={14} /> Add Tab
          </Button>
        </div>
        <p style={{ margin: 0, fontSize: '0.775rem', color: '#64748b' }}>
          Configure dynamic filter tabs and queue pills mapped to query types &amp; reference types.
        </p>

        {/* Search */}
        <div style={{ position: 'relative', width: '100%' }}>
          <Search
            size={14}
            color="#94a3b8"
            style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Search tabs..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            style={{
              width: '100%',
              padding: '0.45rem 0.65rem 0.45rem 2rem',
              fontSize: '0.825rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Tabs Card List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {loading ? (
          <div className="animate-pulse" style={{ height: '64px', borderRadius: '10px', backgroundColor: '#e2e8f0' }} />
        ) : filteredTabs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No filter tabs configured.</div>
        ) : (
          filteredTabs.map((tab) => (
            <div
              key={tab.id}
              id={`row-${tab.id}`}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                padding: '0.9rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      backgroundColor: `${tab.color || '#059669'}15`,
                      color: tab.color || '#059669',
                      border: `1px solid ${tab.color || '#059669'}40`,
                    }}
                  >
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: tab.color || '#059669' }} />
                    {tab.name}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>
                    ({tab.slug})
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.3rem' }}>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(tab)}
                    style={{
                      padding: '0.3rem',
                      borderRadius: '4px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      color: '#475569',
                    }}
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(tab.id)}
                    style={{
                      padding: '0.3rem',
                      borderRadius: '4px',
                      border: '1px solid #fee2e2',
                      backgroundColor: '#fff5f5',
                      color: '#dc2626',
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Mapped Query Types & References */}
              <div style={{ fontSize: '0.75rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div>
                  <strong style={{ color: '#0f172a' }}>Query Types: </strong>
                  {tab.query_type_ids && tab.query_type_ids.length > 0
                    ? tab.query_type_ids.map((qid) => getQueryTypeName(qid)).join(', ')
                    : 'Any'}
                </div>
                <div>
                  <strong style={{ color: '#0f172a' }}>References: </strong>
                  {tab.reference_types && tab.reference_types.length > 0
                    ? tab.reference_types.join(', ')
                    : 'Any'}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#94a3b8', borderTop: '1px solid #f1f5f9', paddingTop: '0.4rem' }}>
                <span>Order: {tab.sort_order ?? 0}</span>
                <span style={{ color: tab.is_active ? '#059669' : '#94a3b8', fontWeight: 600 }}>
                  {tab.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Mobile Modal */}
      <FilterTabModalMobile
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
            padding: '1rem',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              padding: '1.25rem',
              width: '100%',
              maxWidth: '360px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#dc2626', marginBottom: '0.75rem' }}>
              <ShieldAlert size={22} />
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>Delete Tab?</h3>
            </div>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.825rem', color: '#64748b' }}>
              Are you sure you want to delete this filter tab?
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button type="button" variant="secondary" onClick={() => setDeleteId(null)} style={{ flex: 1 }}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => handleDelete(deleteId)}
                style={{ flex: 1, backgroundColor: '#dc2626', borderColor: '#dc2626' }}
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
