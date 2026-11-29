import React from 'react';
import { Button } from '@geeksman/core-ui';
import { Plus, Edit2, Trash2, ShieldAlert, SlidersHorizontal, Search, Check } from 'lucide-react';
import type { FilterTabManagerProps } from './FilterTabManager.desktop';
import { REFERENCE_TYPE_OPTIONS } from './FilterTabManager.desktop';

export const FilterTabManagerMobile: React.FC<FilterTabManagerProps> = ({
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
}) => {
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
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading tabs...</div>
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
