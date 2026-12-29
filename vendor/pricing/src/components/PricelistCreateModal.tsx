import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import type { PricelistFormData } from './PricelistList.types';

interface PricelistCreateModalProps {
  isOpen: boolean;
  isDesktop: boolean;
  formData: PricelistFormData;
  setFormData: (val: PricelistFormData) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const PricelistCreateModal: React.FC<PricelistCreateModalProps> = ({
  isOpen, isDesktop, formData, setFormData, onClose, onSubmit,
}) => {
  if (!isOpen) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: isDesktop ? 'rgba(15, 23, 42, 0.3)' : 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: isDesktop ? 'flex-end' : 'center', alignItems: isDesktop ? 'stretch' : 'center', zIndex: 1000, padding: isDesktop ? 0 : '1rem' }}>
      <div style={{ backgroundColor: '#ffffff', padding: isDesktop ? '2.5rem 2rem' : '2rem', borderRadius: isDesktop ? '0' : '16px', width: isDesktop ? '480px' : '100%', height: isDesktop ? '100vh' : 'auto', maxHeight: isDesktop ? '100vh' : '90vh', overflowY: 'auto', boxShadow: isDesktop ? '-8px 0 24px -4px rgba(15, 23, 42, 0.1)' : '0 20px 25px -5px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0', fontFamily: 'Inter, sans-serif', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>Create Pricelist</h3>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748b', lineHeight: 1 }}>&times;</button>
        </div>
        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Pricelist Code</label>
            <Input required value={formData.pricelist_code} onChange={(e) => setFormData({ ...formData, pricelist_code: e.target.value })} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Name</label>
            <Input required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Type</label>
            <Select value={formData.type} onChange={(val) => setFormData({ ...formData, type: val as string })} options={[{ value: 'SALES', label: 'Sales' }, { value: 'PURCHASE', label: 'Purchase' }, { value: 'TRANSFER', label: 'Transfer' }]} />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Company ID</label>
              <Input type="number" value={formData.company_id} onChange={(e) => setFormData({ ...formData, company_id: Number(e.target.value) })} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Currency ID</label>
              <Input type="number" value={formData.currency_id} onChange={(e) => setFormData({ ...formData, currency_id: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Priority</label>
            <Input type="number" value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })} />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Valid From</label>
              <Input type="date" value={formData.valid_from} onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Valid To</label>
              <Input type="date" value={formData.valid_to} onChange={(e) => setFormData({ ...formData, valid_to: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <input type="checkbox" checked={formData.is_default} onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })} />
              Default Pricelist
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} />
              Active
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: 'auto', paddingTop: '1.5rem' }}>
            <Button type="button" onClick={onClose} variant="secondary">Cancel</Button>
            <Button type="submit" variant="primary">Save</Button>
          </div>
        </form>
      </div>
    </div>
  );
};
