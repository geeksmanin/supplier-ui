import React from 'react';
import { Button, Select, Input } from '@geeksman/core-ui';
import { CatalogueVariantOption } from '../hooks/useBatchesList';

export interface BatchCreateModalProps {
  onClose: () => void;
  formData: {
    name: string;
    entity_id: string;
    entity_display_name: string;
    manufacturing_date: string;
    expiry_date: string;
  };
  setFormData: React.Dispatch<
    React.SetStateAction<{
      name: string;
      entity_id: string;
      entity_display_name: string;
      manufacturing_date: string;
      expiry_date: string;
    }>
  >;
  variantsList: CatalogueVariantOption[];
  handleVariantSelect: (val: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
}

export const BatchCreateModal: React.FC<BatchCreateModalProps> = ({
  onClose,
  formData,
  setFormData,
  variantsList,
  handleVariantSelect,
  handleSubmit,
}) => {
  return (
    <div>
      <div className="batch-drawer-backdrop" onClick={onClose} />
      <div className="batch-drawer-panel" style={{ width: '440px' }}>
        <div className="batch-drawer-header">
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>Create New Batch</h3>
          <button type="button" className="batch-drawer-close" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="batch-drawer-body">
          <div>
            <label className="batch-section-title" style={{ display: 'block' }}>Batch / Lot Name</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. BATCH-2026-001"
              required
            />
          </div>
          <div>
            <label className="batch-section-title" style={{ display: 'block' }}>Select Variant Profile</label>
            <Select
              value={formData.entity_id}
              onChange={(val) => handleVariantSelect(String(val))}
              options={variantsList.map((v) => ({
                value: String(v.id),
                label: v.sku_code ? `${v.sku_code} — ${v.name}` : v.name || '',
              }))}
            />
          </div>
          <div>
            <label className="batch-section-title" style={{ display: 'block' }}>Manufacturing Date (optional)</label>
            <Input
              type="date"
              value={formData.manufacturing_date}
              onChange={(e) => setFormData({ ...formData, manufacturing_date: e.target.value })}
            />
          </div>
          <div>
            <label className="batch-section-title" style={{ display: 'block' }}>Expiry Date (optional)</label>
            <Input
              type="date"
              value={formData.expiry_date}
              onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: 'auto', paddingTop: '1rem' }}>
            <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
            <Button variant="primary" type="submit">Create</Button>
          </div>
        </form>
      </div>
    </div>
  );
};
