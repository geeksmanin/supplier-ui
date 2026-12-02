import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { AttributeFormModalProps } from './AttributeFormModal';

export const AttributeFormModalDesktop: React.FC<AttributeFormModalProps> = ({
  editingAttrId,
  attributes,
  newAttrName,
  onNameChange,
  newAttrDesc,
  onDescChange,
  newParentAttrId,
  onParentAttrChange,
  newParentValId,
  onParentValChange,
  newAttrValues,
  onValuesChange,
  onClose,
  onSave,
}) => {
  const modalParent = newParentAttrId ? attributes.find((a) => String(a.id) === newParentAttrId) : null;

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', zIndex: 1000 }} onClick={onClose} />
      <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '90%', maxWidth: '450px', backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', zIndex: 1001, padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#1e293b' }}>
          {editingAttrId ? 'Edit Option Attribute' : 'Create New Option Attribute'}
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>Attribute Name *</label>
            <input type="text" placeholder="e.g. Size, Color, Model, Brand" value={newAttrName} onChange={(e) => onNameChange(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>Depends on Parent Attribute (Optional)</label>
            <Select
              value={newParentAttrId}
              onChange={(val) => {
                onParentAttrChange(String(val || ''));
                onParentValChange('');
              }}
              placeholder="-- None (Independent Attribute) --"
              options={[
                { value: '', label: 'None (Independent Attribute)' },
                ...attributes.filter((a) => String(a.id) !== String(editingAttrId)).map((a) => ({ value: String(a.id), label: `${a.name}${a.parent_attribute_id ? ' (Child)' : ''}` })),
              ]}
            />
          </div>
          {!editingAttrId && modalParent && modalParent.values && modalParent.values.length > 0 && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>Assign Initial Values to {modalParent.name} Option (Optional)</label>
              <Select
                value={newParentValId}
                onChange={(val) => onParentValChange(String(val || ''))}
                placeholder={`-- Generic (All ${modalParent.name}s) --`}
                options={[{ value: '', label: `-- Generic (All ${modalParent.name}s) --` }, ...modalParent.values.map((pv) => ({ value: String(pv.id), label: pv.value }))]}
              />
            </div>
          )}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>Description</label>
            <textarea placeholder="Attribute description..." value={newAttrDesc} onChange={(e) => onDescChange(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', minHeight: '60px', fontSize: '0.85rem', boxSizing: 'border-box' }} />
          </div>
          {!editingAttrId && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>Initial Values (Comma Separated)</label>
              <input type="text" placeholder={newParentAttrId ? 'e.g. iPhone 15, iPhone 16 Pro' : 'e.g. Red, Blue, Green'} value={newAttrValues} onChange={(e) => onValuesChange(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', boxSizing: 'border-box' }} />
            </div>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={onSave} style={{ backgroundColor: '#2563eb', color: '#ffffff' }}>{editingAttrId ? 'Update Attribute' : 'Save Attribute'}</Button>
        </div>
      </div>
    </>
  );
};
