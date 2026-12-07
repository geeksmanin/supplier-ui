import React from 'react';
import { Button, MobileBottomBanner, Select } from '@geeksman/core-ui';
import { AttributeFormModalProps } from './AttributeFormModal';

export const AttributeFormModalMobile: React.FC<AttributeFormModalProps> = ({
  editingAttrId,
  attributes,
  newAttrName,
  onNameChange,
  newAttrDesc,
  onDescChange,
  newParentAttrId,
  onParentAttrChange,
  newAttrValues,
  onValuesChange,
  onClose,
  onSave,
}) => (
  <MobileBottomBanner isOpen={true} onClose={onClose} title={editingAttrId ? 'Edit Option Attribute' : 'New Option Attribute'}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
      <input type="text" placeholder="Attribute Name *" value={newAttrName} onChange={(e) => onNameChange(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', boxSizing: 'border-box' }} />
      <Select
        value={newParentAttrId}
        onChange={(val) => onParentAttrChange(String(val || ''))}
        placeholder="-- None (Independent) --"
        options={[{ value: '', label: 'None (Independent)' }, ...attributes.filter((a) => String(a.id) !== String(editingAttrId)).map((a) => ({ value: String(a.id), label: a.name }))]}
      />
      <textarea placeholder="Description..." value={newAttrDesc} onChange={(e) => onDescChange(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', minHeight: '60px', fontSize: '0.85rem', boxSizing: 'border-box' }} />
      {!editingAttrId && (
        <input type="text" placeholder="Initial Values (Comma Separated)" value={newAttrValues} onChange={(e) => onValuesChange(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem', boxSizing: 'border-box' }} />
      )}
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button onClick={onSave} style={{ backgroundColor: '#2563eb', color: '#ffffff' }}>{editingAttrId ? 'Update' : 'Save'}</Button>
      </div>
    </div>
  </MobileBottomBanner>
);
