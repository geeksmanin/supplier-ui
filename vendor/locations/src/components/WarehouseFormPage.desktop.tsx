import React from 'react';
import { Button, Select, DraftBanner } from '@geeksman/core-ui';
import type { WarehouseFormViewProps } from './WarehouseFormPage.types';
import { formStyles as s } from './WarehouseFormPage.styles';

export const WarehouseFormPageDesktop: React.FC<WarehouseFormViewProps> = ({
  id,
  isEdit,
  types,
  allLocations,
  formData,
  hasDraft,
  draftTime,
  onRestoreDraft,
  onDismissDraft,
  onChange,
  onCancel,
  onSubmit,
}) => {
  return (
    <div style={s.desktopPage}>
      <div style={s.stickyBar}>
        <div>
          <div style={s.breadcrumb}>
            <span style={s.breadcrumbLink} onClick={onCancel}>Locations</span>
            <span>/</span>
            <span style={s.breadcrumbCurrent}>{isEdit ? 'Edit Location' : 'New Location'}</span>
          </div>
          <h2 style={s.pageTitle}>{isEdit ? 'Edit Location' : 'Register Location'}</h2>
        </div>
        <div style={s.actionsRow}>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" onClick={onSubmit}>Save Location</Button>
        </div>
      </div>

      <DraftBanner
        hasDraft={hasDraft}
        draftTime={draftTime}
        onRestore={onRestoreDraft}
        onDismiss={onDismissDraft}
      />

      <form onSubmit={onSubmit} style={s.form}>
        <div style={s.desktopGrid}>
          <div style={s.columnStack}>
            <div style={s.card}>
              <h3 style={s.sectionHeading}>General Information</h3>
              <div style={s.fieldsStack}>
                <div>
                  <label style={s.label}>Location Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => onChange({ code: e.target.value })}
                    style={s.input}
                    placeholder="e.g. WH-B"
                    disabled={isEdit}
                  />
                </div>
                <div>
                  <label style={s.label}>Location Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => onChange({ name: e.target.value })}
                    style={s.input}
                    placeholder="e.g. Warehouse B"
                  />
                </div>
              </div>
            </div>
          </div>

          <div style={s.columnStack}>
            <div style={s.card}>
              <h3 style={s.sectionHeading}>Hierarchy & Status</h3>
              <div style={s.fieldsStack}>
                <div>
                  <label style={s.label}>Location Type *</label>
                  <Select
                    value={formData.location_type_id}
                    onChange={(val) => onChange({ location_type_id: String(val) })}
                    options={types}
                    placeholder="Select Type"
                  />
                </div>
                <div>
                  <label style={s.label}>Parent Location</label>
                  <Select
                    value={formData.parent_id || ''}
                    onChange={(val) => onChange({ parent_id: val ? String(val) : null })}
                    options={[{ value: '', label: 'None (Root Location)' }, ...allLocations.filter((l) => l.value !== id)]}
                    placeholder="Select Parent"
                  />
                </div>
                <label style={s.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => onChange({ is_active: e.target.checked })}
                  />
                  Active Location
                </label>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
