import React from 'react';
import { Button, ConfirmModal } from '@geeksman/core-ui';
import { Plus, Edit2, Trash2, Layers, Tag, Search } from 'lucide-react';
import type { QueryTypeManagerProps } from './QueryTypeManager.types';
import { QueryTypeModal } from './QueryTypeModal';
import { SubqueryTypeModal } from './SubqueryTypeModal';

const cardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '12px',
  padding: '0.9rem',
  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
};

const iconBtnStyle: React.CSSProperties = {
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  padding: '5px 8px',
  cursor: 'pointer',
  color: '#475569',
};

const deleteBtnStyle: React.CSSProperties = {
  background: '#fff1f2',
  border: '1px solid #fecdd3',
  borderRadius: '6px',
  padding: '5px 8px',
  cursor: 'pointer',
  color: '#e11d48',
};

export const QueryTypeManagerMobile: React.FC<QueryTypeManagerProps> = ({
  queryTypes,
  supportLevels,
  loading,
  search,
  setSearch,
  availableBrands,
  brandsLoading,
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
  deleteQueryId,
  setDeleteQueryId,
  deleteSubqueryId,
  setDeleteSubqueryId,
  handleOpenCreateQuery,
  handleOpenEditQuery,
  handleSaveQuery,
  handleDeleteQuery,
  handleOpenCreateSubquery,
  handleOpenEditSubquery,
  handleSaveSubquery,
  handleDeleteSubquery,
  filteredQueryTypes,
  totalSubqueries,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Layers size={18} color="#2563eb" /> Query Taxonomy
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.76rem', color: '#64748b' }}>
            {queryTypes.length} types · {totalSubqueries} subqueries
          </p>
        </div>
        <Button onClick={handleOpenCreateQuery} style={{ fontSize: '0.8rem', padding: '0.45rem 0.8rem' }}>
          <Plus size={14} /> Add Type
        </Button>
      </div>

      <div style={{ position: 'relative', width: '100%' }}>
        <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '11px', top: '10px' }} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search query types..."
          style={{
            width: '100%',
            padding: '0.5rem 0.75rem 0.5rem 2.1rem',
            fontSize: '0.85rem',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            outline: 'none',
            boxSizing: 'border-box',
            backgroundColor: '#ffffff',
          }}
        />
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse" style={{ height: '84px', borderRadius: '12px', backgroundColor: '#e2e8f0' }} />
          ))}
        </div>
      ) : filteredQueryTypes.length === 0 ? (
        <div style={{ ...cardStyle, textAlign: 'center', padding: '2rem 1rem', borderStyle: 'dashed' }}>
          <Layers size={32} color="#94a3b8" style={{ margin: '0 auto 0.5rem' }} />
          <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#334155' }}>No Query Types Found</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filteredQueryTypes.map((q) => (
            <div key={q.id} style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a' }}>{q.name}</div>
                  {q.description && <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>{q.description}</div>}
                </div>
                <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                  <button type="button" onClick={() => handleOpenEditQuery(q)} style={iconBtnStyle}>
                    <Edit2 size={13} />
                  </button>
                  <button type="button" onClick={() => setDeleteQueryId(q.id)} style={deleteBtnStyle}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {(q.subqueries || []).length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem' }}>
                  {q.subqueries?.map((sub) => (
                    <div
                      key={sub.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.35rem 0.5rem',
                        backgroundColor: '#f8fafc',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#1e293b', fontWeight: 600 }}>
                        <Tag size={12} color="#64748b" /> {sub.name}
                      </span>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button type="button" onClick={() => handleOpenEditSubquery(q.id, sub)} style={{ background: 'none', border: 'none', color: '#64748b', padding: '2px' }}>
                          <Edit2 size={12} />
                        </button>
                        <button type="button" onClick={() => setDeleteSubqueryId(sub.id)} style={{ background: 'none', border: 'none', color: '#ef4444', padding: '2px' }}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Button variant="secondary" onClick={() => handleOpenCreateSubquery(q.id)} style={{ fontSize: '0.78rem', padding: '0.35rem' }}>
                <Plus size={13} /> Add Subquery
              </Button>
            </div>
          ))}
        </div>
      )}

      <QueryTypeModal
        showQueryModal={showQueryModal}
        setShowQueryModal={setShowQueryModal}
        editingQuery={editingQuery}
        queryName={queryName}
        setQueryName={setQueryName}
        queryDesc={queryDesc}
        setQueryDesc={setQueryDesc}
        queryLevel={queryLevel}
        setQueryLevel={setQueryLevel}
        querySortOrder={querySortOrder}
        setQuerySortOrder={setQuerySortOrder}
        queryIsActive={queryIsActive}
        setQueryIsActive={setQueryIsActive}
        queryBrandIds={queryBrandIds}
        setQueryBrandIds={setQueryBrandIds}
        savingQuery={savingQuery}
        supportLevels={supportLevels}
        availableBrands={availableBrands}
        brandsLoading={brandsLoading}
        handleSaveQuery={handleSaveQuery}
      />

      <SubqueryTypeModal
        showSubqueryModal={showSubqueryModal}
        setShowSubqueryModal={setShowSubqueryModal}
        editingSubquery={editingSubquery}
        subqueryName={subqueryName}
        setSubqueryName={setSubqueryName}
        subqueryDesc={subqueryDesc}
        setSubqueryDesc={setSubqueryDesc}
        subqueryLevel={subqueryLevel}
        setSubqueryLevel={setSubqueryLevel}
        subquerySortOrder={subquerySortOrder}
        setSubquerySortOrder={setSubquerySortOrder}
        subqueryIsActive={subqueryIsActive}
        setSubqueryIsActive={setSubqueryIsActive}
        savingSubquery={savingSubquery}
        supportLevels={supportLevels}
        handleSaveSubquery={handleSaveSubquery}
      />

      {deleteQueryId && (
        <ConfirmModal
          isOpen={true}
          title="Delete Query Type?"
          message="Are you sure you want to delete this Query Type and its associated subqueries?"
          onConfirm={() => handleDeleteQuery(deleteQueryId)}
          onCancel={() => setDeleteQueryId(null)}
          confirmText="Delete"
          variant="danger"
        />
      )}

      {deleteSubqueryId && (
        <ConfirmModal
          isOpen={true}
          title="Delete Subquery?"
          message="Are you sure you want to delete this subquery?"
          onConfirm={() => handleDeleteSubquery(deleteSubqueryId)}
          onCancel={() => setDeleteSubqueryId(null)}
          confirmText="Delete"
          variant="danger"
        />
      )}
    </div>
  );
};
