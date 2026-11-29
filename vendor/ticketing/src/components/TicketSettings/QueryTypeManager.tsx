import React, { useState, useEffect } from 'react';
import { Button, ConfirmModal, Select, useToast } from '@geeksman/core-ui';
import { Plus, Edit2, Trash2, Layers, Tag, Search } from 'lucide-react';
import { defaultBrandResolver } from '../../api/contactsAndBrands';
import {
  fetchQueryTypes,
  createQueryType,
  updateQueryType,
  deleteQueryType,
  createSubqueryType,
  updateSubqueryType,
  deleteSubqueryType,
} from '../../api/queryTypes';
import { fetchSupportLevels } from '../../api/supportLevels';
import type { QueryType, SubqueryType, SupportLevel, BrandOption } from '../../types/ticket';

export const QueryTypeManager: React.FC = () => {
  const { showToast } = useToast();
  const [queryTypes, setQueryTypes] = useState<QueryType[]>([]);
  const [supportLevels, setSupportLevels] = useState<SupportLevel[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  // Available brands from catalogue
  const [availableBrands, setAvailableBrands] = useState<BrandOption[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(true);

  // Query Type Modal State
  const [showQueryModal, setShowQueryModal] = useState(false);
  const [editingQuery, setEditingQuery] = useState<QueryType | null>(null);
  const [queryName, setQueryName] = useState('');
  const [queryDesc, setQueryDesc] = useState('');
  const [queryLevel, setQueryLevel] = useState('');
  const [querySortOrder, setQuerySortOrder] = useState(0);
  const [queryIsActive, setQueryIsActive] = useState(true);
  const [queryBrandIds, setQueryBrandIds] = useState<string[]>([]);
  const [savingQuery, setSavingQuery] = useState(false);

  // Subquery Modal State
  const [showSubqueryModal, setShowSubqueryModal] = useState(false);
  const [targetQueryTypeId, setTargetQueryTypeId] = useState<string>('');
  const [editingSubquery, setEditingSubquery] = useState<SubqueryType | null>(null);
  const [subqueryName, setSubqueryName] = useState('');
  const [subqueryDesc, setSubqueryDesc] = useState('');
  const [subqueryLevel, setSubqueryLevel] = useState('');
  const [subquerySortOrder, setSubquerySortOrder] = useState(0);
  const [subqueryIsActive, setSubqueryIsActive] = useState(true);
  const [savingSubquery, setSavingSubquery] = useState(false);

  // Delete Confirmations
  const [deleteQueryId, setDeleteQueryId] = useState<string | null>(null);
  const [deleteSubqueryId, setDeleteSubqueryId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [types, lvls] = await Promise.all([
        fetchQueryTypes(),
        fetchSupportLevels(),
      ]);
      setQueryTypes(types);
      setSupportLevels(lvls);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to load query types', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Load catalogue brands for the query type brand assignment
  useEffect(() => {
    const loadBrands = async () => {
      setBrandsLoading(true);
      try {
        const brands = await defaultBrandResolver.getBrands();
        setAvailableBrands(brands);
      } catch {
        // non-critical — brands just won't show in assignment modal
      } finally {
        setBrandsLoading(false);
      }
    };
    loadBrands();
  }, []);

  // ── Query Type Handlers ──
  const handleOpenCreateQuery = () => {
    setEditingQuery(null);
    setQueryName('');
    setQueryDesc('');
    setQueryLevel(supportLevels[0]?.code || '');
    setQuerySortOrder(0);
    setQueryIsActive(true);
    setQueryBrandIds([]);
    setShowQueryModal(true);
  };

  const handleOpenEditQuery = (q: QueryType) => {
    setEditingQuery(q);
    setQueryName(q.name);
    setQueryDesc(q.description || '');
    setQueryLevel(q.level || supportLevels[0]?.code || '');
    setQuerySortOrder(q.sort_order || 0);
    setQueryIsActive(q.is_active ?? true);
    setQueryBrandIds(q.brand_ids || []);
    setShowQueryModal(true);
  };

  const handleSaveQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryName.trim()) {
      showToast('Query Type name is required', 'error');
      return;
    }

    setSavingQuery(true);
    try {
      if (editingQuery) {
        await updateQueryType(editingQuery.id, {
          name: queryName.trim(),
          description: queryDesc.trim(),
          level: queryLevel,
          sort_order: Number(querySortOrder),
          is_active: queryIsActive,
          brand_ids: queryBrandIds,
        });
        showToast('Query Type updated successfully', 'success');
      } else {
        await createQueryType({
          name: queryName.trim(),
          description: queryDesc.trim(),
          level: queryLevel,
          sort_order: Number(querySortOrder),
          is_active: queryIsActive,
          brand_ids: queryBrandIds,
        });
        showToast('Query Type created successfully', 'success');
      }
      setShowQueryModal(false);
      await loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save query type', 'error');
    } finally {
      setSavingQuery(false);
    }
  };

  const handleConfirmDeleteQuery = async () => {
    if (!deleteQueryId) return;
    try {
      await deleteQueryType(deleteQueryId);
      showToast('Query Type deleted successfully', 'success');
      setDeleteQueryId(null);
      await loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete query type', 'error');
    }
  };

  // ── Subquery Handlers ──
  const handleOpenCreateSubquery = (queryTypeId: string) => {
    const parentQt = queryTypes.find(qt => qt.id === queryTypeId);
    setTargetQueryTypeId(queryTypeId);
    setEditingSubquery(null);
    setSubqueryName('');
    setSubqueryDesc('');
    setSubqueryLevel(parentQt?.level || supportLevels[0]?.code || '');
    setSubquerySortOrder(0);
    setSubqueryIsActive(true);
    setShowSubqueryModal(true);
  };

  const handleOpenEditSubquery = (queryTypeId: string, sub: SubqueryType) => {
    setTargetQueryTypeId(queryTypeId);
    setEditingSubquery(sub);
    setSubqueryName(sub.name);
    setSubqueryDesc(sub.description || '');
    setSubqueryLevel(sub.level || supportLevels[0]?.code || '');
    setSubquerySortOrder(sub.sort_order || 0);
    setSubqueryIsActive(sub.is_active ?? true);
    setShowSubqueryModal(true);
  };

  const handleSaveSubquery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subqueryName.trim()) {
      showToast('Subquery name is required', 'error');
      return;
    }

    setSavingSubquery(true);
    try {
      if (editingSubquery) {
        await updateSubqueryType(editingSubquery.id, {
          query_type_id: targetQueryTypeId,
          name: subqueryName.trim(),
          description: subqueryDesc.trim(),
          level: subqueryLevel,
          sort_order: Number(subquerySortOrder),
          is_active: subqueryIsActive,
        });
        showToast('Subquery updated successfully', 'success');
      } else {
        await createSubqueryType({
          query_type_id: targetQueryTypeId,
          name: subqueryName.trim(),
          description: subqueryDesc.trim(),
          level: subqueryLevel,
          sort_order: Number(subquerySortOrder),
          is_active: subqueryIsActive,
        });
        showToast('Subquery created successfully', 'success');
      }
      setShowSubqueryModal(false);
      await loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save subquery', 'error');
    } finally {
      setSavingSubquery(false);
    }
  };

  const handleConfirmDeleteSubquery = async () => {
    if (!deleteSubqueryId) return;
    try {
      await deleteSubqueryType(deleteSubqueryId);
      showToast('Subquery deleted successfully', 'success');
      setDeleteSubqueryId(null);
      await loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete subquery', 'error');
    }
  };

  const filteredQueryTypes = queryTypes.filter((q) => {
    if (!search.trim()) return true;
    const matchParent = q.name.toLowerCase().includes(search.toLowerCase());
    const matchChild = (q.subqueries || []).some((s) =>
      s.name.toLowerCase().includes(search.toLowerCase())
    );
    return matchParent || matchChild;
  });

  const totalSubqueries = queryTypes.reduce(
    (acc, q) => acc + (q.subqueries?.length || 0),
    0
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Header & Actions */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          backgroundColor: '#ffffff',
          padding: '1.25rem',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.25rem 0' }}>
            Query &amp; Subquery Master Taxonomy
          </h2>
          <p style={{ fontSize: '0.84rem', color: '#64748b', margin: 0 }}>
            Configure and standardize the support query taxonomy used when creating tickets across your team.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ position: 'relative', width: '240px' }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
            />
            <input
              type="text"
              placeholder="Search query types..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '0.45rem 0.6rem 0.45rem 2rem',
                fontSize: '0.84rem',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <Button variant="primary" onClick={handleOpenCreateQuery}>
            <Plus size={15} style={{ marginRight: '0.35rem' }} /> + Add Query Type
          </Button>
        </div>
      </div>

      {/* Summary Stat Pills */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '0.75rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <Layers size={18} color="#2563eb" />
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>Root Query Types</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>{queryTypes.length}</div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '0.75rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <Tag size={18} color="#10b981" />
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>Total Subqueries</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>{totalSubqueries}</div>
          </div>
        </div>
      </div>

      {/* Query Types List */}
      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
          Loading query types...
        </div>
      ) : filteredQueryTypes.length === 0 ? (
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px dashed #cbd5e1',
            borderRadius: '12px',
            padding: '3rem 1.5rem',
            textAlign: 'center',
          }}
        >
          <Layers size={36} color="#94a3b8" style={{ marginBottom: '0.75rem' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#1e293b', margin: '0 0 0.25rem 0' }}>
            No Query Types Found
          </h3>
          <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '0 0 1rem 0' }}>
            Get started by registering your first support query category.
          </p>
          <Button variant="primary" onClick={handleOpenCreateQuery}>
            + Add Query Type
          </Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredQueryTypes.map((q) => {
            const subCount = q.subqueries?.length || 0;
            return (
              <div
                key={q.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                  overflow: 'hidden',
                }}
              >
                {/* Query Header */}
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        backgroundColor: '#eff6ff',
                        color: '#2563eb',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                      }}
                    >
                      <Layers size={16} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
                          {q.name}
                        </span>
                        {q.level && (
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              color: q.level === 'L4' ? '#9f1239' : q.level === 'L3' ? '#9a3412' : q.level === 'L2' ? '#6b21a8' : '#1e40af',
                              backgroundColor: q.level === 'L4' ? '#ffe4e6' : q.level === 'L3' ? '#ffedd5' : q.level === 'L2' ? '#f3e8ff' : '#dbeafe',
                              border: `1px solid ${q.level === 'L4' ? '#fecdd3' : q.level === 'L3' ? '#fed7aa' : q.level === 'L2' ? '#e9d5ff' : '#bfdbfe'}`,
                              padding: '2px 7px',
                              borderRadius: '4px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                            }}
                          >
                            {q.level}
                          </span>
                        )}
                        {q.is_active === false ? (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              color: '#ef4444',
                              backgroundColor: '#fee2e2',
                              padding: '2px 6px',
                              borderRadius: '4px',
                            }}
                          >
                            Inactive
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              color: '#16a34a',
                              backgroundColor: '#dcfce7',
                              padding: '2px 6px',
                              borderRadius: '4px',
                            }}
                          >
                            Active
                          </span>
                        )}
                        <span
                          style={{
                            fontSize: '0.72rem',
                            color: '#64748b',
                            backgroundColor: '#e2e8f0',
                            padding: '2px 6px',
                            borderRadius: '4px',
                          }}
                        >
                          Order: {q.sort_order || 0}
                        </span>
                      </div>
                      {q.description && (
                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                          {q.description}
                        </div>
                      )}
                      {q.brand_ids && q.brand_ids.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '4px' }}>
                          {q.brand_ids.map((bid) => {
                            const brand = availableBrands.find((b) => b.id === bid);
                            return (
                              <span
                                key={bid}
                                style={{
                                  fontSize: '0.68rem',
                                  fontWeight: 600,
                                  color: '#1d4ed8',
                                  backgroundColor: '#dbeafe',
                                  border: '1px solid #bfdbfe',
                                  padding: '1px 6px',
                                  borderRadius: '4px',
                                }}
                              >
                                {brand?.name || bid}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Button
                      variant="secondary"
                      onClick={() => handleOpenCreateSubquery(q.id)}
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                    >
                      <Plus size={13} style={{ marginRight: '3px' }} /> + Subquery
                    </Button>
                    <button
                      type="button"
                      onClick={() => handleOpenEditQuery(q)}
                      title="Edit Query Type"
                      style={{
                        background: 'none',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        padding: '5px 8px',
                        cursor: 'pointer',
                        color: '#475569',
                      }}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteQueryId(q.id)}
                      title="Delete Query Type"
                      style={{
                        background: 'none',
                        border: '1px solid #fca5a5',
                        borderRadius: '6px',
                        padding: '5px 8px',
                        cursor: 'pointer',
                        color: '#ef4444',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Nested Subqueries Body */}
                {subCount > 0 ? (
                  <div style={{ padding: '0.75rem 1.25rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.5rem' }}>
                      {q.subqueries?.map((sub) => (
                        <div
                          key={sub.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.5rem 0.75rem',
                            backgroundColor: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                            <Tag size={13} color="#64748b" style={{ flexShrink: 0 }} />
                            <div style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#1e293b' }}>
                                {sub.name}
                              </span>
                              {sub.level && (
                                <span
                                  style={{
                                    fontSize: '0.65rem',
                                    fontWeight: 800,
                                    color: sub.level === 'L4' ? '#9f1239' : sub.level === 'L3' ? '#9a3412' : sub.level === 'L2' ? '#6b21a8' : '#1e40af',
                                    backgroundColor: sub.level === 'L4' ? '#ffe4e6' : sub.level === 'L3' ? '#ffedd5' : sub.level === 'L2' ? '#f3e8ff' : '#dbeafe',
                                    padding: '1px 5px',
                                    borderRadius: '3px',
                                    marginLeft: '5px',
                                  }}
                                >
                                  {sub.level}
                                </span>
                              )}
                              {sub.description && (
                                <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '6px' }}>
                                  ({sub.description})
                                </span>
                              )}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                            <button
                              type="button"
                              onClick={() => handleOpenEditSubquery(q.id, sub)}
                              title="Edit Subquery"
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: '#64748b',
                                padding: '3px',
                              }}
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteSubqueryId(sub.id)}
                              title="Delete Subquery"
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: '#ef4444',
                                padding: '3px',
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '0.75rem 1.25rem', fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>
                    No subqueries configured yet. Click "+ Subquery" to add one.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Query Type Modal ── */}
      {showQueryModal && (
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
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  Query Type Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. POS Terminal & Hardware"
                  value={queryName}
                  onChange={(e) => setQueryName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.85rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '7px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Issues concerning POS printers, barcode scanners, etc."
                  value={queryDesc}
                  onChange={(e) => setQueryDesc(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.85rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '7px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Query Level
                  </label>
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
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={querySortOrder}
                    onChange={(e) => setQuerySortOrder(Number(e.target.value))}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      fontSize: '0.85rem',
                      border: '1px solid #cbd5e1',
                      borderRadius: '7px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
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

              {/* Brand Assignment */}
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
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
      )}

      {/* ── Subquery Modal ── */}
      {showSubqueryModal && (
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
              {editingSubquery ? 'Edit Subquery' : 'Add New Subquery'}
            </h3>

            <form onSubmit={handleSaveSubquery} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  Subquery Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Printer Driver & Setup"
                  value={subqueryName}
                  onChange={(e) => setSubqueryName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.85rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '7px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Configuration of USB or network ESC/POS thermal printers"
                  value={subqueryDesc}
                  onChange={(e) => setSubqueryDesc(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.85rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '7px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Subquery Level
                  </label>
                  <Select
                    options={supportLevels.map((lvl) => ({
                      value: lvl.code,
                      label: `${lvl.code} - ${lvl.name}`,
                    }))}
                    value={subqueryLevel}
                    onChange={(val) => setSubqueryLevel(String(val || ''))}
                    placeholder={supportLevels.length === 0 ? 'No levels' : 'Select Level'}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={subquerySortOrder}
                    onChange={(e) => setSubquerySortOrder(Number(e.target.value))}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      fontSize: '0.85rem',
                      border: '1px solid #cbd5e1',
                      borderRadius: '7px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingTop: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                    <input
                      type="checkbox"
                      checked={subqueryIsActive}
                      onChange={(e) => setSubqueryIsActive(e.target.checked)}
                      style={{ accentColor: '#2563eb', width: '16px', height: '16px' }}
                    />
                    Active
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                <Button variant="secondary" onClick={() => setShowSubqueryModal(false)} type="button">
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={savingSubquery}>
                  {savingSubquery ? 'Saving...' : 'Save Subquery'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Query Type Confirmation */}
      {deleteQueryId && (
        <ConfirmModal
          isOpen={true}
          title="Delete Query Type?"
          message="Are you sure you want to delete this Query Type and its associated subqueries? This action cannot be undone."
          onConfirm={handleConfirmDeleteQuery}
          onCancel={() => setDeleteQueryId(null)}
          confirmText="Delete Query Type"
          variant="danger"
        />
      )}

      {/* Delete Subquery Confirmation */}
      {deleteSubqueryId && (
        <ConfirmModal
          isOpen={true}
          title="Delete Subquery?"
          message="Are you sure you want to delete this subquery? This action cannot be undone."
          onConfirm={handleConfirmDeleteSubquery}
          onCancel={() => setDeleteSubqueryId(null)}
          confirmText="Delete Subquery"
          variant="danger"
        />
      )}
    </div>
  );
};
