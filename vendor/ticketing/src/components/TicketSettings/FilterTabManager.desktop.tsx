import React from 'react';
import { Button } from '@geeksman/core-ui';
import { Plus, Edit2, Trash2, ShieldAlert, SlidersHorizontal, Search, Check } from 'lucide-react';
import type { FilterTab, QueryType } from '../../types/ticket';

export const REFERENCE_TYPE_OPTIONS = [
  // Ticket Types (match ticket_type field)
  { value: 'general', label: 'General / Manual (general)' },
  { value: 'support_chat', label: 'Support Chat (support_chat)' },
  { value: 'support_ticket', label: 'Support Ticket (support_ticket)' },
  { value: 'order_chat', label: 'Sales Order Chat (order_chat)' },
  { value: 'enquiry', label: 'Enquiry (enquiry)' },
  { value: 'purchase_order', label: 'Purchase Order (purchase_order)' },
  // Reference Types (match reference_type field)
  { value: 'sales_order', label: 'Sales Order Ref (sales_order)' },
  { value: 'order', label: 'Order Ref (order)' },
  { value: 'quotation', label: 'Quotation (quotation)' },
  { value: 'sales_quotation', label: 'Sales Quotation (sales_quotation)' },
  { value: 'sales_enquiry', label: 'Sales Enquiry Ref (sales_enquiry)' },
  { value: 'purchase_requisition', label: 'Purchase Requisition (purchase_requisition)' },
  { value: 'rfq', label: 'RFQ (rfq)' },
  { value: 'subscription', label: 'Subscription (subscription)' },
  { value: 'lead', label: 'Lead / CRM (lead)' },
  { value: 'customer', label: 'Customer (customer)' },
];


export interface FilterTabManagerProps {
  tabs: FilterTab[];
  queryTypes: QueryType[];
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  showModal: boolean;
  setShowModal: (val: boolean) => void;
  editingTab: FilterTab | null;
  name: string;
  setName: (val: string) => void;
  slug: string;
  setSlug: (val: string) => void;
  color: string;
  setColor: (val: string) => void;
  selectedQueryTypeIds: string[];
  setSelectedQueryTypeIds: React.Dispatch<React.SetStateAction<string[]>>;
  selectedReferenceTypes: string[];
  setSelectedReferenceTypes: React.Dispatch<React.SetStateAction<string[]>>;
  sortOrder: number;
  setSortOrder: (val: number) => void;
  isActive: boolean;
  setIsActive: (val: boolean) => void;
  saving: boolean;
  deleteId: string | null;
  setDeleteId: (id: string | null) => void;
  handleOpenCreate: () => void;
  handleOpenEdit: (tab: FilterTab) => void;
  handleSave: (e: React.FormEvent) => Promise<void>;
  handleDelete: (id: string) => Promise<void>;
  COLOR_PRESETS: Array<{ label: string; value: string }>;
}

export const FilterTabManagerDesktop: React.FC<FilterTabManagerProps> = ({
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
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 600 }}>
              <th style={{ padding: '0.85rem 1.25rem', width: '60px' }}>Order</th>
              <th style={{ padding: '0.85rem 1.25rem' }}>Tab Name &amp; Slug</th>
              <th style={{ padding: '0.85rem 1.25rem' }}>Badge Preview</th>
              <th style={{ padding: '0.85rem 1.25rem' }}>Mapped Query Types</th>
              <th style={{ padding: '0.85rem 1.25rem' }}>Mapped Reference Types</th>
              <th style={{ padding: '0.85rem 1.25rem', width: '100px' }}>Status</th>
              <th style={{ padding: '0.85rem 1.25rem', width: '120px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                  Loading filter tabs...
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
                  <td style={{ padding: '0.85rem 1.25rem', color: '#64748b', fontWeight: 600 }}>
                    {tab.sort_order ?? 0}
                  </td>
                  <td style={{ padding: '0.85rem 1.25rem' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{tab.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>{tab.slug}</div>
                  </td>
                  <td style={{ padding: '0.85rem 1.25rem' }}>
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
                  <td style={{ padding: '0.85rem 1.25rem' }}>
                    {tab.query_type_ids && tab.query_type_ids.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {tab.query_type_ids.map((qid) => (
                          <span
                            key={qid}
                            style={{
                              fontSize: '0.725rem',
                              backgroundColor: '#f1f5f9',
                              color: '#334155',
                              padding: '0.15rem 0.45rem',
                              borderRadius: '4px',
                              border: '1px solid #e2e8f0',
                            }}
                          >
                            {getQueryTypeName(qid)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>Any / None</span>
                    )}
                  </td>
                  <td style={{ padding: '0.85rem 1.25rem' }}>
                    {tab.reference_types && tab.reference_types.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {tab.reference_types.map((rt) => (
                          <span
                            key={rt}
                            style={{
                              fontSize: '0.725rem',
                              backgroundColor: '#eef2ff',
                              color: '#4338ca',
                              padding: '0.15rem 0.45rem',
                              borderRadius: '4px',
                              border: '1px solid #c7d2fe',
                            }}
                          >
                            {rt}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>Any / None</span>
                    )}
                  </td>
                  <td style={{ padding: '0.85rem 1.25rem' }}>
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
                  <td style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.35rem' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(tab)}
                        style={{
                          padding: '0.35rem',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          backgroundColor: '#ffffff',
                          color: '#475569',
                          cursor: 'pointer',
                        }}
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
      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(3px)',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '650px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                padding: '1.25rem 1.5rem',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                {editingTab ? 'Edit Filter Tab' : 'Create New Filter Tab'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  fontSize: '1.25rem',
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSave} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Tab Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Purchase, Inward QC, Returns"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!editingTab) {
                        setSlug(e.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_'));
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.875rem',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Slug / Key <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. purchase_queue"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.875rem',
                      fontFamily: 'monospace',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              {/* Color Preset Palette */}
              <div>
                <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
                  Badge Color
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setColor(preset.value)}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: preset.value,
                        border: color === preset.value ? '2px solid #0f172a' : '2px solid transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                      }}
                      title={preset.label}
                    >
                      {color === preset.value && <Check size={14} />}
                    </button>
                  ))}
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    style={{
                      width: '32px',
                      height: '32px',
                      padding: 0,
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                    }}
                    title="Custom color"
                  />
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontFamily: 'monospace',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                    }}
                  >
                    {color}
                  </span>
                </div>
              </div>

              {/* Query Types Mapping */}
              <div>
                <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                  Filter by Query Types (Optional)
                </label>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.4rem',
                    maxHeight: '130px',
                    overflowY: 'auto',
                    padding: '0.6rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    backgroundColor: '#fafafa',
                  }}
                >
                  {queryTypes.length === 0 ? (
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>No query types created yet.</span>
                  ) : (
                    queryTypes.map((qt) => {
                      const isSelected = selectedQueryTypeIds.includes(qt.id);
                      return (
                        <button
                          key={qt.id}
                          type="button"
                          onClick={() => toggleQueryType(qt.id)}
                          style={{
                            padding: '0.3rem 0.65rem',
                            borderRadius: '9999px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            border: isSelected ? '1px solid #2563eb' : '1px solid #cbd5e1',
                            backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                            color: isSelected ? '#1d4ed8' : '#475569',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {isSelected && <Check size={12} />}
                          {qt.name}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Reference Types Mapping */}
              <div>
                <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                  Filter by Reference Types (Optional)
                </label>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.4rem',
                    maxHeight: '140px',
                    overflowY: 'auto',
                    padding: '0.6rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    backgroundColor: '#fafafa',
                  }}
                >
                  {REFERENCE_TYPE_OPTIONS.map((rt) => {
                    const isSelected = selectedReferenceTypes.includes(rt.value);
                    return (
                      <button
                        key={rt.value}
                        type="button"
                        onClick={() => toggleReferenceType(rt.value)}
                        style={{
                          padding: '0.3rem 0.65rem',
                          borderRadius: '9999px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          border: isSelected ? '1px solid #059669' : '1px solid #cbd5e1',
                          backgroundColor: isSelected ? '#ecfdf5' : '#ffffff',
                          color: isSelected ? '#047857' : '#475569',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {isSelected && <Check size={12} />}
                        {rt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sort Order and Active Switch */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'center' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.875rem',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div style={{ paddingTop: '1.25rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600, color: '#334155' }}>
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    Is Active Tab
                  </label>
                </div>
              </div>

              {/* Modal Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? 'Saving...' : editingTab ? 'Update Tab' : 'Create Tab'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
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
