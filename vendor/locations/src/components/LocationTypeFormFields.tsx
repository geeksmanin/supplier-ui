import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import type { LocationTypeRole } from '../hooks/useLocationTypes';
import type { LocationTypeModalProps } from './LocationTypeModal.types';

export const LocationTypeFormFields: React.FC<Omit<LocationTypeModalProps, 'isOpen'>> = ({
  formData,
  setFormData,
  listData,
  parentOptions,
  roleOptions,
  submitting,
  onClose,
  onSubmit,
}) => (
  <form onSubmit={onSubmit} style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, overflowY: 'auto' }}>
    <div>
      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Parent Location Type</label>
      <Select
        value={formData.parent_id || ''}
        onChange={(val) => {
          const selId = val ? String(val) : null;
          const p = listData.find((x) => x.id === selId);
          setFormData({ ...formData, parent_id: selId, tier: p ? p.tier + 1 : 1, role: p ? formData.role : 'FACILITY' });
        }}
        options={parentOptions}
      />
    </div>
    <div>
      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Code</label>
      <Input value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} placeholder="e.g. sub_warehouse, zone, shelf" required />
    </div>
    <div>
      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Name</label>
      <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Store Depot, Picking Shelf" required />
    </div>
    <div>
      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Operational Role</label>
      <Select
        value={formData.role}
        onChange={(val) => {
          const r = String(val) as LocationTypeRole;
          setFormData({ ...formData, role: r, is_sellable: r === 'SELLABLE_STORAGE' });
        }}
        options={roleOptions}
      />
    </div>
    <div>
      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Description</label>
      <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Functional description..." />
    </div>
    <div style={{ padding: '0.85rem', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' }}>
        <input type="checkbox" checked={formData.allow_self_nesting} onChange={(e) => setFormData({ ...formData, allow_self_nesting: e.target.checked })} style={{ marginTop: '2px' }} />
        <div>
          <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b' }}>Allow Self-Nesting</span>
          <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Enables child locations of the same type.</span>
        </div>
      </label>
      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' }}>
        <input type="checkbox" checked={formData.is_sellable} onChange={(e) => setFormData({ ...formData, is_sellable: e.target.checked })} style={{ marginTop: '2px' }} />
        <div>
          <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b' }}>Mark as Sellable Stock</span>
          <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Available for POS checkout and sales fulfillment.</span>
        </div>
      </label>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', backgroundColor: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
        <input type="checkbox" checked={formData.can_receive} onChange={(e) => setFormData({ ...formData, can_receive: e.target.checked })} /> Can Receive
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
        <input type="checkbox" checked={formData.can_store} onChange={(e) => setFormData({ ...formData, can_store: e.target.checked })} /> Can Store
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
        <input type="checkbox" checked={formData.can_pick} onChange={(e) => setFormData({ ...formData, can_pick: e.target.checked })} /> Can Pick
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
        <input type="checkbox" checked={formData.can_ship} onChange={(e) => setFormData({ ...formData, can_ship: e.target.checked })} /> Can Ship
      </label>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <input type="checkbox" id="is_active" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} />
      <label htmlFor="is_active" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>Active Status</label>
    </div>
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: 'auto', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button variant="primary" type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save Location Type'}</Button>
    </div>
  </form>
);
