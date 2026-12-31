import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { Building2, Sliders, Calendar, Plus, Trash2, Warehouse, Sparkles } from 'lucide-react';
import type { BranchFormViewProps } from './BranchFormPage.types';
import { branchFormStyles as styles, getDotStyle } from './BranchFormPage.styles';

type BranchOperationsMobileProps = Omit<BranchFormViewProps, 'orgFormProps' | 'activeTab' | 'setActiveTab' | 'warehouseLocations'>;

export const BranchOperationsMobile: React.FC<BranchOperationsMobileProps> = ({
  operationsState,
  updateOpField,
  loadingLocations,
  availableBranches,
  holidays,
  newHolidayDate,
  setNewHolidayDate,
  newHolidayName,
  setNewHolidayName,
  newHolidayType,
  setNewHolidayType,
  handleAddHoliday,
  handleRemoveHoliday,
  effectiveFacilities,
  effectiveSellable,
  effectiveQC,
  effectiveDamaged,
  effectiveGate,
  effectiveReserved,
  handleAutoDetectAreas,
}) => (
  <div style={styles.mobileStack}>
    {/* Card 1: Hierarchy & Governance */}
    <div style={styles.mobileCard}>
      <div style={styles.mobileCardHeader}>
        <Building2 size={18} color="#2563eb" />
        <h2 style={styles.mobileCardTitle}>Hierarchy & Governance</h2>
      </div>

      <div style={styles.fieldCol}>
        <div>
          <label style={styles.mobileLabel}>Parent Branch</label>
          <Select
            value={operationsState.parent_branch_id}
            onChange={(val) => updateOpField('parent_branch_id', val)}
            options={[
              { value: '', label: '-- None (Root HQ) --' },
              ...(availableBranches || []).map((b) => ({
                value: b.id,
                label: `${b.name} (${b.code})`,
              })),
            ]}
          />
        </div>

        <div>
          <label style={styles.mobileLabel}>Allowed Operational Modules</label>
          <Input
            placeholder="sales,contacts,hr,catalogue,inventory"
            value={operationsState.allowed_modules}
            onChange={(e) => updateOpField('allowed_modules', e.target.value)}
            style={styles.fullWidth}
          />
        </div>
      </div>
    </div>

    {/* Card 2: Storage Facility & Operational Mapping */}
    <div style={styles.mobileCard}>
      <div style={styles.mobileCardHeaderRow}>
        <div style={styles.mobileCardHeader}>
          <Warehouse size={18} color="#2563eb" />
          <h2 style={styles.mobileCardTitle}>Storage & Operations</h2>
        </div>
        {operationsState.storage_facility_id && (
          <Button
            variant="secondary"
            onClick={() => handleAutoDetectAreas(operationsState.storage_facility_id)}
            disabled={loadingLocations}
            style={{ fontSize: '0.75rem', padding: '0.35rem 0.6rem' }}
          >
            <Sparkles size={13} style={{ marginRight: '0.25rem' }} /> Auto-Detect
          </Button>
        )}
      </div>

      <div style={styles.fieldCol}>
        <div>
          <label style={styles.mobileLabel}>Primary Storage Facility (Warehouse)</label>
          <Select
            value={operationsState.storage_facility_id}
            onChange={(val) => {
              updateOpField('storage_facility_id', val);
              if (!operationsState.default_location_id) {
                updateOpField('default_location_id', val);
              }
              handleAutoDetectAreas(String(val));
            }}
            options={[
              { value: '', label: '-- Select Storage Facility --' },
              ...effectiveFacilities.map((loc) => ({ value: loc.id, label: `${loc.name} (${loc.code})` })),
            ]}
            disabled={loadingLocations}
          />
        </div>

        <div>
          <div style={styles.mobileLabelWithDot}>
            <span style={getDotStyle('#10b981', 7)} />
            <label style={styles.mobileLabel}>Default Sellable Area (POS & Orders)</label>
          </div>
          <Select
            value={operationsState.default_sellable_location_id}
            onChange={(val) => updateOpField('default_sellable_location_id', val)}
            options={[
              { value: '', label: '-- Select Sellable Storage Area --' },
              ...effectiveSellable.map((loc) => ({ value: loc.id, label: `${loc.name} (${loc.code})` })),
            ]}
            disabled={loadingLocations}
          />
        </div>

        <div>
          <div style={styles.mobileLabelWithDot}>
            <span style={getDotStyle('#f59e0b', 7)} />
            <label style={styles.mobileLabel}>Default QC / Inspection Bay</label>
          </div>
          <Select
            value={operationsState.default_qc_location_id}
            onChange={(val) => updateOpField('default_qc_location_id', val)}
            options={[
              { value: '', label: '-- Select QC Inspection Bay --' },
              ...effectiveQC.map((loc) => ({ value: loc.id, label: `${loc.name} (${loc.code})` })),
            ]}
            disabled={loadingLocations}
          />
        </div>

        <div>
          <div style={styles.mobileLabelWithDot}>
            <span style={getDotStyle('#ef4444', 7)} />
            <label style={styles.mobileLabel}>Default Damaged / Scrap Bay</label>
          </div>
          <Select
            value={operationsState.default_damaged_location_id}
            onChange={(val) => updateOpField('default_damaged_location_id', val)}
            options={[
              { value: '', label: '-- Select Damaged / Scrap Bay --' },
              ...effectiveDamaged.map((loc) => ({ value: loc.id, label: `${loc.name} (${loc.code})` })),
            ]}
            disabled={loadingLocations}
          />
        </div>

        <div>
          <div style={styles.mobileLabelWithDot}>
            <span style={getDotStyle('#6366f1', 7)} />
            <label style={styles.mobileLabel}>Default Inward Gate Dock</label>
          </div>
          <Select
            value={operationsState.default_gate_location_id}
            onChange={(val) => updateOpField('default_gate_location_id', val)}
            options={[
              { value: '', label: '-- Select Inward Gate Dock --' },
              ...effectiveGate.map((loc) => ({ value: loc.id, label: `${loc.name} (${loc.code})` })),
            ]}
            disabled={loadingLocations}
          />
        </div>

        <div>
          <div style={styles.mobileLabelWithDot}>
            <span style={getDotStyle('#8b5cf6', 7)} />
            <label style={styles.mobileLabel}>Default Reserved Area (Holding)</label>
          </div>
          <Select
            value={operationsState.default_reserved_location_id || ''}
            onChange={(val) => updateOpField('default_reserved_location_id', val)}
            options={[
              { value: '', label: '-- Select Reserved / Committed Area --' },
              ...effectiveReserved.map((loc) => ({ value: loc.id, label: `${loc.name} (${loc.code})` })),
            ]}
            disabled={loadingLocations}
          />
        </div>
      </div>
    </div>

    {/* Card 3: Operations & Prefixes */}
    <div style={styles.mobileCard}>
      <div style={styles.mobileCardHeader}>
        <Sliders size={18} color="#2563eb" />
        <h2 style={styles.mobileCardTitle}>Document Prefixes</h2>
      </div>

      <div style={styles.fieldCol}>
        <div>
          <label style={styles.mobileLabel}>Custom Sales Order Prefix</label>
          <Input
            placeholder="e.g. SO-BLR-"
            value={operationsState.order_prefix_override}
            onChange={(e) => updateOpField('order_prefix_override', e.target.value.toUpperCase())}
            style={styles.fullWidth}
          />
        </div>

        <div>
          <label style={styles.mobileLabel}>Custom Invoice Prefix</label>
          <Input
            placeholder="e.g. INV-BLR-"
            value={operationsState.invoice_prefix_override}
            onChange={(e) => updateOpField('invoice_prefix_override', e.target.value.toUpperCase())}
            style={styles.fullWidth}
          />
        </div>
      </div>
    </div>

    {/* Card 4: Branch Holiday Calendar */}
    <div style={styles.mobileCard}>
      <div style={styles.mobileCardHeaderRow}>
        <div style={styles.mobileCardHeader}>
          <Calendar size={18} color="#2563eb" />
          <h2 style={styles.mobileCardTitle}>Holiday Calendar</h2>
        </div>
        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
          {holidays.length} holiday{holidays.length === 1 ? '' : 's'}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
        <div>
          <label style={styles.smallLabel}>Date</label>
          <Input type="date" value={newHolidayDate} onChange={(e) => setNewHolidayDate(e.target.value)} style={styles.fullWidth} />
        </div>
        <div>
          <label style={styles.smallLabel}>Name</label>
          <Input placeholder="e.g. Founders Day" value={newHolidayName} onChange={(e) => setNewHolidayName(e.target.value)} style={styles.fullWidth} />
        </div>
        <div>
          <label style={styles.smallLabel}>Type</label>
          <Select
            value={newHolidayType}
            onChange={(val) => setNewHolidayType(val as any)}
            options={[
              { value: 'NATIONAL', label: 'National Holiday' },
              { value: 'REGIONAL', label: 'Regional Holiday' },
              { value: 'OPTIONAL', label: 'Optional / Floating' },
            ]}
          />
        </div>
        <Button variant="secondary" onClick={handleAddHoliday} disabled={!newHolidayDate || !newHolidayName.trim()}>
          <Plus size={14} style={{ marginRight: '0.25rem' }} /> Add Holiday
        </Button>
      </div>

      {holidays.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {holidays.map((h, idx) => (
            <div
              key={h.id || idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.5rem 0.75rem',
                backgroundColor: '#f8fafc',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '0.8rem',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>{h.name}</div>
                <div style={{ fontSize: '0.725rem', color: '#64748b' }}>
                  {h.date} • {h.type}
                </div>
              </div>
              <button type="button" onClick={() => handleRemoveHoliday(idx)} style={styles.trashBtn}>
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);
