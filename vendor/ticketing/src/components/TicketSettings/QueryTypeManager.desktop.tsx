import React from 'react';
import { Button, ConfirmModal } from '@geeksman/core-ui';
import { Plus, Edit2, Trash2, Layers, Tag, Search } from 'lucide-react';
import type { QueryTypeManagerProps } from './QueryTypeManager.types';
import { QueryTypeModal } from './QueryTypeModal';
import { SubqueryTypeModal } from './SubqueryTypeModal';
import { getLevelBadgeStyle, queryTypeManagerStyles as s } from './QueryTypeManager.styles';

export const QueryTypeManagerDesktop: React.FC<QueryTypeManagerProps> = ({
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
    <div style={s.pageStack}>
      <div style={s.headerCard}>
        <div>
          <h2 style={s.headerTitle}>
            Query &amp; Subquery Master Taxonomy
          </h2>
          <p style={s.headerSubtitle}>
            Configure and standardize the support query taxonomy used when creating tickets across your team.
          </p>
        </div>

        <div style={s.headerControls}>
          <div style={s.searchWrap}>
            <Search
              size={15}
              style={s.searchIcon}
            />
            <input
              type="text"
              placeholder="Search query types..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={s.searchInput}
            />
          </div>
          <Button variant="primary" onClick={handleOpenCreateQuery}>
            <Plus size={15} style={{ marginRight: '0.35rem' }} /> + Add Query Type
          </Button>
        </div>
      </div>

      <div style={s.statsRow}>
        <div style={s.statPill}>
          <Layers size={18} color="#2563eb" />
          <div>
            <div style={s.statLabel}>Root Query Types</div>
            <div style={s.statValue}>{queryTypes.length}</div>
          </div>
        </div>

        <div style={s.statPill}>
          <Tag size={18} color="#10b981" />
          <div>
            <div style={s.statLabel}>Total Subqueries</div>
            <div style={s.statValue}>{totalSubqueries}</div>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={s.skeletonList}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse" style={s.skeletonItem} />
          ))}
        </div>
      ) : filteredQueryTypes.length === 0 ? (
        <div style={s.emptyState}>
          <Layers size={36} color="#94a3b8" style={{ marginBottom: '0.75rem' }} />
          <h3 style={s.emptyTitle}>
            No Query Types Found
          </h3>
          <p style={s.emptySubtitle}>
            Get started by registering your first support query category.
          </p>
          <Button variant="primary" onClick={handleOpenCreateQuery}>
            + Add Query Type
          </Button>
        </div>
      ) : (
        <div style={s.listStack}>
          {filteredQueryTypes.map((q) => {
            const subCount = q.subqueries?.length || 0;
            return (
              <div key={q.id} style={s.queryCard}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '1rem 1.25rem',
                    backgroundColor: '#f8fafc',
                    borderBottom: subCount > 0 ? '1px solid #f1f5f9' : 'none',
                  }}
                >
                  <div style={s.queryHeaderLeft}>
                    <div style={s.queryIconBox}>
                      <Layers size={16} />
                    </div>
                    <div>
                      <div style={s.queryTitleRow}>
                        <span style={s.queryName}>{q.name}</span>
                        {q.level && <span style={getLevelBadgeStyle(q.level)}>{q.level}</span>}
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            color: q.is_active === false ? '#ef4444' : '#16a34a',
                            backgroundColor: q.is_active === false ? '#fee2e2' : '#dcfce7',
                            padding: '2px 6px',
                            borderRadius: '4px',
                          }}
                        >
                          {q.is_active === false ? 'Inactive' : 'Active'}
                        </span>
                        <span style={s.orderBadge}>
                          Order: {q.sort_order || 0}
                        </span>
                      </div>
                      {q.description && (
                        <div style={s.queryDesc}>{q.description}</div>
                      )}
                      {q.brand_ids && q.brand_ids.length > 0 && (
                        <div style={s.brandBadgeList}>
                          {q.brand_ids.map((bid) => {
                            const brand = availableBrands.find((b) => b.id === bid);
                            return (
                              <span key={bid} style={s.brandBadge}>
                                {brand?.name || bid}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={s.queryActions}>
                    <Button
                      variant="secondary"
                      onClick={() => handleOpenCreateSubquery(q.id)}
                      style={s.addSubqueryBtn}
                    >
                      <Plus size={13} style={{ marginRight: '3px' }} /> + Subquery
                    </Button>
                    <button type="button" onClick={() => handleOpenEditQuery(q)} title="Edit Query Type" style={s.iconBtn}>
                      <Edit2 size={14} />
                    </button>
                    <button type="button" onClick={() => setDeleteQueryId(q.id)} title="Delete Query Type" style={s.deleteBtn}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {subCount > 0 ? (
                  <div style={s.subqueryBody}>
                    <div style={s.subqueryGrid}>
                      {q.subqueries?.map((sub) => (
                        <div key={sub.id} style={s.subqueryCard}>
                          <div style={s.subqueryLeft}>
                            <Tag size={13} color="#64748b" style={{ flexShrink: 0 }} />
                            <div style={s.subqueryTextWrap}>
                              <span style={s.subqueryName}>{sub.name}</span>
                              {sub.level && (
                                <span style={{ ...getLevelBadgeStyle(sub.level), fontSize: '0.65rem', padding: '1px 5px', marginLeft: '5px' }}>
                                  {sub.level}
                                </span>
                              )}
                              {sub.description && (
                                <span style={s.subqueryDesc}>({sub.description})</span>
                              )}
                            </div>
                          </div>

                          <div style={s.subqueryActions}>
                            <button
                              type="button"
                              onClick={() => handleOpenEditSubquery(q.id, sub)}
                              title="Edit Subquery"
                              style={s.subqueryEditBtn}
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteSubqueryId(sub.id)}
                              title="Delete Subquery"
                              style={s.subqueryDeleteBtn}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={s.noSubqueries}>
                    No subqueries configured yet. Click "+ Subquery" to add one.
                  </div>
                )}
              </div>
            );
          })}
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
          message="Are you sure you want to delete this Query Type and its associated subqueries? This action cannot be undone."
          onConfirm={() => handleDeleteQuery(deleteQueryId)}
          onCancel={() => setDeleteQueryId(null)}
          confirmText="Delete Query Type"
          variant="danger"
        />
      )}

      {deleteSubqueryId && (
        <ConfirmModal
          isOpen={true}
          title="Delete Subquery?"
          message="Are you sure you want to delete this subquery? This action cannot be undone."
          onConfirm={() => handleDeleteSubquery(deleteSubqueryId)}
          onCancel={() => setDeleteSubqueryId(null)}
          confirmText="Delete Subquery"
          variant="danger"
        />
      )}
    </div>
  );
};
