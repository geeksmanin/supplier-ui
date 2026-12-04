import React, { useState, useEffect } from 'react';
import { useToast, useRefreshOnVisible, Button, ConfirmModal, Select } from '@geeksman/core-ui';
import { useAttributes, AttributeItem } from './useAttributes';
import { AttributeValuesDrawer } from './AttributeValuesDrawer';
import { AttributeFormModal } from './AttributeFormModal';

export type { AttributeItem };

export const AttributeList: React.FC = () => {
  const { showToast } = useToast();
  const {
    attributes,
    loading,
    fetchAttributes,
    fetchAttributeValues,
    saveAttribute,
    deleteAttribute,
    addAttributeValues,
    deleteAttributeValue,
  } = useAttributes();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAttrForValues, setSelectedAttrForValues] = useState<AttributeItem | null>(null);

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

  useEffect(() => {
    fetchAttributes();
  }, [fetchAttributes]);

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

    const ok = await saveAttribute(editingAttrId, {
      name: newAttrName,
      description: newAttrDesc,
      parent_attribute_id: newParentAttrId || null,
      parent_value_id: newParentValId || null,
      values: valuesArray,
    });
    if (ok) {
      setShowAttrModal(false);
      setEditingAttrId(null);
      setNewAttrName('');
      setNewAttrDesc('');
      setNewParentAttrId('');
      setNewParentValId('');
      setNewAttrValues('');
    }
  };

  const confirmDeleteAttribute = async () => {
    if (attributeToDelete === null) return;
    await deleteAttribute(attributeToDelete);
    setDeleteModalOpen(false);
    setAttributeToDelete(null);
  };

  const handleCreateValue = async (attributeId: string | number, value: string) => {
    if (!value.trim()) return;
    const parentValId = newValueParentMap[attributeId] || null;
    const ok = await addAttributeValues(attributeId, value, parentValId);
    if (ok) {
      setNewValueInput((prev) => ({ ...prev, [attributeId]: '' }));
    }
  };

  const filteredAttributes = attributes.filter(a =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (a.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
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

      {loading && attributes.length === 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {[1, 2, 3].map((n) => (
            <div key={n} style={{ height: '140px', backgroundColor: '#f1f5f9', borderRadius: '12px' }} />
          ))}
        </div>
      ) : (
      /* Grid of Attribute Cards */
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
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

              {/* Compact Value Count & Manage Values Action */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>
                  {(attr.values || []).length.toLocaleString()} values
                </span>
                <button
                  onClick={() => setSelectedAttrForValues(attr)}
                  style={{
                    border: '1px solid #bfdbfe',
                    backgroundColor: '#eff6ff',
                    color: '#2563eb',
                    borderRadius: '6px',
                    padding: '0.3rem 0.7rem',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Manage Values
                </button>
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
      )}

      {/* Attribute Create / Edit Modal */}
      {showAttrModal && (
        <AttributeFormModal
          key={editingAttrId || 'new'}
          editingAttrId={editingAttrId}
          attributes={attributes}
          newAttrName={newAttrName}
          onNameChange={setNewAttrName}
          newAttrDesc={newAttrDesc}
          onDescChange={setNewAttrDesc}
          newParentAttrId={newParentAttrId}
          onParentAttrChange={setNewParentAttrId}
          newParentValId={newParentValId}
          onParentValChange={setNewParentValId}
          newAttrValues={newAttrValues}
          onValuesChange={setNewAttrValues}
          onClose={() => setShowAttrModal(false)}
          onSave={handleCreateAttribute}
        />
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

      {selectedAttrForValues && (
        <AttributeValuesDrawer
          key={selectedAttrForValues.id}
          attribute={selectedAttrForValues}
          onClose={() => setSelectedAttrForValues(null)}
          fetchValues={fetchAttributeValues}
          onAddValues={(id, val) => addAttributeValues(id, val)}
          onDeleteValue={deleteAttributeValue}
        />
      )}
    </div>
  );
};
