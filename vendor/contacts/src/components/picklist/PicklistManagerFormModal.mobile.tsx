import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { X } from 'lucide-react';
import type { PicklistManagerFormModalProps } from './PicklistManager.types';

export const PicklistManagerFormModalMobile: React.FC<PicklistManagerFormModalProps> = ({
  showModal,
  setShowModal,
  selectedItem,
  formData,
  setFormData,
  handleSubmit,
  isViewOnly,
  isIndustry,
  isOwnerSpecific,
  singularLabel,
  nameInputRef,
}) => {
  if (!showModal) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 99999 }} onClick={() => setShowModal(false)}>
      <div style={{ backgroundColor: '#ffffff', borderTopLeftRadius: '16px', borderTopRightRadius: '16px', width: '100%', padding: '1rem' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{isViewOnly ? 'View' : selectedItem ? 'Edit' : 'New'} {singularLabel}</h3>
          <button type="button" onClick={() => setShowModal(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <Input ref={nameInputRef} value={formData.name || ''} disabled={isViewOnly} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Name *" />
          {!isIndustry && !isOwnerSpecific && (
            <Input value={formData.code || ''} disabled={isViewOnly} onChange={(e) => setFormData({ ...formData, code: e.target.value })} placeholder="Code" />
          )}
          <Select
            value={formData.status || 'ACTIVE'}
            disabled={isViewOnly}
            onChange={(val) => setFormData({ ...formData, status: val })}
            options={[{ value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }]}
          />
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Close</Button>
            {!isViewOnly && <Button type="submit" variant="primary" style={{ flex: 1 }}>Save</Button>}
          </div>
        </form>
      </div>
    </div>
  );
};
