import React, { useState, useEffect } from 'react';
import { useIsMobile, apiClient, useToast, useRefreshOnVisible, Button, ConfirmModal, Select } from '@geeksman/core-ui';

export interface AttributeItem {
  id: string | number;
  name: string;
  description?: string;
  parent_attribute_id?: string | null;
  values?: Array<{
    id: string | number;
    value: string;
    parent_value_id?: string | null;
  }>;
}

export const AttributeList: React.FC = () => {
  const { showToast } = useToast();
  const isMobile = useIsMobile();

  const [attributes, setAttributes] = useState<AttributeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Create / Edit modal state
  const [showAttrModal, setShowAttrModal] = useState(false);
  const [editingAttrId, setEditingAttrId] = useState<string | number | null>(null);
  const [newAttrName, setNewAttrName] = useState('');
  const [newAttrDesc, setNewAttrDesc] = useState('');
  const [newParentAttrId, setNewParentAttrId] = useState<string>('');
  const [newParentValId, setNewParentValId] = useState<string>('');
  const [newAttrValues, setNewAttrValues] = useState('');
  const [newValueInput, setNewValueInput] = useState<Record<string | number, string>>({});
  const [newValueParentMap, setNewValueParentMap] = useState<Record<string | number, string>>({});

  // Delete attribute state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [attributeToDelete, setAttributeToDelete] = useState<string | number | null>(null);

  const fetchAttributes = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/catalogue/attributes', { params: { limit: 100 } });
      if (res.data && res.data.data) {
        setAttributes(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch attributes', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttributes();
  }, []);

  useRefreshOnVisible(() => {
    fetchAttributes();
  });

  const handleCreateAttribute = async () => {
    if (!newAttrName.trim()) {
      showToast('Attribute name is required', 'error');
      return;
    }
    const valuesArray = newAttrValues
      .split(',')
      .map((v) => v.trim())
      .filter((v) => v.length > 0);

    try {
      if (editingAttrId) {
        await apiClient.put(`/catalogue/attributes/${editingAttrId}`, {
          name: newAttrName,
          description: newAttrDesc,
          parent_attribute_id: newParentAttrId || null,
        });
        showToast('Attribute updated successfully', 'success');
      } else {
        await apiClient.post('/catalogue/attributes', {
          name: newAttrName,
          description: newAttrDesc,
          parent_attribute_id: newParentAttrId || null,
          parent_value_id: newParentValId || null,
          values: valuesArray,
        });
        showToast('Attribute created successfully', 'success');
      }
      setShowAttrModal(false);
      setEditingAttrId(null);
      setNewAttrName('');
      setNewAttrDesc('');
      setNewParentAttrId('');
      setNewParentValId('');
      setNewAttrValues('');
      fetchAttributes();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save attribute', 'error');
    }
  };

  const confirmDeleteAttribute = async () => {
    if (attributeToDelete === null) return;
    try {
      await apiClient.delete(`/catalogue/attributes/${attributeToDelete}`);
      showToast('Attribute deleted successfully', 'success');
      fetchAttributes();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete attribute', 'error');
    } finally {
      setDeleteModalOpen(false);
      setAttributeToDelete(null);
    }
  };

  const handleCreateValue = async (attributeId: string | number, value: string) => {
    if (!value.trim()) return;
    const parentValId = newValueParentMap[attributeId] || null;
    const items = value
      .split(',')
      .map(v => v.trim())
      .filter(v => v.length > 0);

    if (items.length === 0) return;

    try {
      for (const item of items) {
        await apiClient.post('/catalogue/attributes/values', {
          attribute_id: String(attributeId),
          value: item,
          parent_value_id: parentValId || null,
        });
      }
      showToast(items.length > 1 ? `${items.length} values added successfully` : 'Attribute value added', 'success');
      setNewValueInput(prev => ({ ...prev, [attributeId]: '' }));
      fetchAttributes();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to add value', 'error');
    }
  };

  const handleDeleteValue = async (id: string | number) => {
    try {
      await apiClient.delete(`/catalogue/attributes/values/${id}`);
      showToast('Value deleted', 'success');
      fetchAttributes();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete value', 'error');
    }
  };

  const filteredAttributes = attributes.filter(a =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (a.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ padding: isMobile ? '1rem' : '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px', maxWidth: '400px' }}>
          <input
            type="text"
            placeholder="Search attributes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.6rem 1rem 0.6rem 2.25rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.85rem',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <svg
            style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: '#94a3b8' }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <Button
          onClick={() => {
            setEditingAttrId(null);
            setNewAttrName('');
            setNewAttrDesc('');
            setNewParentAttrId('');
            setNewParentValId('');
            setNewAttrValues('');
            setShowAttrModal(true);
          }}
          style={{ backgroundColor: '#2563eb', color: '#ffffff', borderRadius: '8px', fontWeight: 600, fontSize: '0.85rem' }}
        >
          + Add Attribute
        </Button>
      </div>

      {loading && <div style={{ color: '#64748b', fontSize: '0.9rem', textAlign: 'center', padding: '2rem' }}>Loading attributes...</div>}

      {/* Grid of Attribute Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.25rem' }}>
        {filteredAttributes.map((attr) => {
          const parentAttr = attr.parent_attribute_id
            ? attributes.find(a => String(a.id) === String(attr.parent_attribute_id))
            : null;

          return (
            <div
              key={attr.id}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1.25rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#1e293b' }}>{attr.name}</h3>
                    {parentAttr && (
                      <span style={{
                        fontSize: '0.72rem',
                        backgroundColor: '#f3e8ff',
                        color: '#7c3aed',
                        border: '1px solid #e9d5ff',
                        borderRadius: '12px',
                        padding: '0.12rem 0.5rem',
                        fontWeight: 600,
                      }}>
                        ↳ Depends on: {parentAttr.name}
                      </span>
                    )}
                  </div>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                    {attr.description || 'No description provided'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => {
                      setEditingAttrId(attr.id);
                      setNewAttrName(attr.name);
                      setNewAttrDesc(attr.description || '');
                      setNewParentAttrId(attr.parent_attribute_id ? String(attr.parent_attribute_id) : '');
                      setNewParentValId('');
                      setNewAttrValues('');
                      setShowAttrModal(true);
                    }}
                    style={{
                      border: 'none',
                      background: 'none',
                      color: '#2563eb',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setAttributeToDelete(attr.id);
                      setDeleteModalOpen(true);
                    }}
                    style={{
                      border: 'none',
                      background: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Values Pill Chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {(attr.values || []).map((val) => {
                  const parentVal = (parentAttr && val.parent_value_id)
                    ? parentAttr.values?.find(pv => String(pv.id) === String(val.parent_value_id))
                    : null;

                  return (
                    <span
                      key={val.id}
                      style={{
                        fontSize: '0.78rem',
                        padding: '0.25rem 0.6rem',
                        backgroundColor: '#f1f5f9',
                        border: '1px solid #e2e8f0',
                        borderRadius: '6px',
                        color: '#334155',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      {parentVal && (
                        <span style={{
                          fontSize: '0.68rem',
                          backgroundColor: '#ede9fe',
                          color: '#6d28d9',
                          padding: '0.05rem 0.35rem',
                          borderRadius: '4px',
                          fontWeight: 600,
                        }}>
                          {parentVal.value}
                        </span>
                      )}
                      {val.value}
                      <button
                        onClick={() => handleDeleteValue(val.id)}
                        style={{
                          border: 'none',
                          background: 'none',
                          color: '#94a3b8',
                          cursor: 'pointer',
                          padding: 0,
                          fontSize: '0.85rem',
                          lineHeight: 1,
                        }}
                      >
                        &times;
                      </button>
                    </span>
                  );
                })}
                {(!attr.values || attr.values.length === 0) && (
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>No values added</span>
                )}
              </div>

              {/* Add Value Input Row */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
                {parentAttr && parentAttr.values && parentAttr.values.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      For {parentAttr.name}:
                    </span>
                    <div style={{ flex: 1, minWidth: '160px' }}>
                      <Select
                        value={newValueParentMap[attr.id] || ''}
                        onChange={(val) => setNewValueParentMap(prev => ({ ...prev, [attr.id]: String(val || '') }))}
                        placeholder={`-- All ${parentAttr.name}s --`}
                        options={[
                          { value: '', label: `-- Generic (All ${parentAttr.name}s) --` },
                          ...parentAttr.values.map(pv => ({ value: String(pv.id), label: pv.value }))
                        ]}
                      />
                    </div>
                  </div>
                )}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder={parentAttr ? `Add new ${attr.name}s (comma-separated)...` : "Add values (comma-separated)..."}
                    value={newValueInput[attr.id] || ''}
                    onChange={(e) => setNewValueInput({ ...newValueInput, [attr.id]: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleCreateValue(attr.id, newValueInput[attr.id] || '');
                      }
                    }}
                    style={{
                      flex: 1,
                      padding: '0.35rem 0.5rem',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      fontSize: '0.8rem',
                      outline: 'none',
                    }}
                  />
                  <button
                    onClick={() => handleCreateValue(attr.id, newValueInput[attr.id] || '')}
                    style={{
                      padding: '0.35rem 0.75rem',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {!loading && filteredAttributes.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
            No attributes found. Click "+ Add Attribute" to create one.
          </div>
        )}
      </div>

      {/* Attribute Create / Edit Modal */}
      {showAttrModal && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', zIndex: 1000 }}
            onClick={() => setShowAttrModal(false)}
          />
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '90%',
              maxWidth: '450px',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              zIndex: 1001,
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#1e293b' }}>
              {editingAttrId ? 'Edit Option Attribute' : 'Create New Option Attribute'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>
                  Attribute Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Size, Color, Model, Brand"
                  value={newAttrName}
                  onChange={(e) => setNewAttrName(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>
                  Depends on Parent Attribute (Optional)
                </label>
                <Select
                  value={newParentAttrId}
                  onChange={(val) => {
                    const strVal = String(val || '');
                    setNewParentAttrId(strVal);
                    setNewParentValId('');
                  }}
                  placeholder="-- None (Independent Attribute) --"
                  options={[
                    { value: '', label: 'None (Independent Attribute)' },
                    ...attributes
                      .filter(a => String(a.id) !== String(editingAttrId))
                      .map(a => ({ value: String(a.id), label: `${a.name}${a.parent_attribute_id ? ' (Child)' : ''}` }))
                  ]}
                />
                <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.25rem', display: 'block' }}>
                  e.g. Select "Brand" if this attribute is "Model", so models are grouped under specific brands.
                </span>
              </div>

              {!editingAttrId && newParentAttrId && (() => {
                const modalParent = attributes.find(a => String(a.id) === newParentAttrId);
                if (!modalParent || !modalParent.values || modalParent.values.length === 0) return null;
                return (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>
                      Assign Initial Values to {modalParent.name} Option (Optional)
                    </label>
                    <Select
                      value={newParentValId}
                      onChange={(val) => setNewParentValId(String(val || ''))}
                      placeholder={`-- Generic (All ${modalParent.name}s) --`}
                      options={[
                        { value: '', label: `-- Generic (All ${modalParent.name}s) --` },
                        ...modalParent.values.map(pv => ({ value: String(pv.id), label: pv.value }))
                      ]}
                    />
                  </div>
                );
              })()}

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>
                  Description
                </label>
                <textarea
                  placeholder="Attribute description..."
                  value={newAttrDesc}
                  onChange={(e) => setNewAttrDesc(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', minHeight: '60px', fontSize: '0.85rem', boxSizing: 'border-box' }}
                />
              </div>
              {!editingAttrId && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>
                    Initial Values (Comma Separated)
                  </label>
                  <input
                    type="text"
                    placeholder={newParentAttrId ? "e.g. iPhone 15, iPhone 16 Pro, iPhone 17" : "e.g. Red, Blue, Green"}
                    value={newAttrValues}
                    onChange={(e) => setNewAttrValues(e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', boxSizing: 'border-box' }}
                  />
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
              <Button variant="ghost" onClick={() => setShowAttrModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateAttribute} style={{ backgroundColor: '#2563eb', color: '#ffffff' }}>
                {editingAttrId ? 'Update Attribute' : 'Save Attribute'}
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Attribute"
        message="Are you sure you want to delete this option attribute? This action cannot be undone."
        onConfirm={confirmDeleteAttribute}
        onCancel={() => {
          setDeleteModalOpen(false);
          setAttributeToDelete(null);
        }}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />

      {/* Floating Action Button (FAB) for Mobile */}
      {isMobile && (
        <button
          type="button"
          onClick={() => {
            setEditingAttrId(null);
            setNewAttrName('');
            setNewAttrDesc('');
            setNewParentAttrId('');
            setNewParentValId('');
            setNewAttrValues('');
            setShowAttrModal(true);
          }}
          style={{
            position: 'fixed',
            bottom: '84px',
            right: '20px',
            width: '56px',
            height: '56px',
            borderRadius: '28px',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            border: 'none',
            fontSize: '1.75rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 20px -4px rgba(37, 99, 235, 0.45)',
            cursor: 'pointer',
            zIndex: 100,
          }}
          title="Add New Attribute"
        >
          +
        </button>
      )}
    </div>
  );
};
