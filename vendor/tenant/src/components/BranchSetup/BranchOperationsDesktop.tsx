import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { Building2, Sliders, Calendar, Plus, Trash2, Warehouse, Sparkles } from 'lucide-react';
import type { BranchFormViewProps } from './BranchFormPage.types';
import { branchFormStyles as styles, getDotStyle } from './BranchFormPage.styles';

type BranchOperationsDesktopProps = Omit<BranchFormViewProps, 'orgFormProps' | 'activeTab' | 'setActiveTab' | 'warehouseLocations'>;

export const BranchOperationsDesktop: React.FC<BranchOperationsDesktopProps> = ({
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
  <div style={styles.desktopStack}>
    {/* Card 1: Hierarchy & Governance */}
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <Building2 size={20} color="#2563eb" />
        <h2 style={styles.cardTitle}>Branch Hierarchy & Governance</h2>
      </div>

      <div style={styles.gridTwoCol}>
        <div>
          <label style={styles.label}>Parent Branch (Tree Hierarchy)</label>
          <Select
            value={operationsState.parent_branch_id}
            onChange={(val) => updateOpField('parent_branch_id', val)}
            options={[
              { value: '', label: '-- None (Root HQ / Top Level Branch) --' },
              ...(availableBranches || []).map((b) => ({
                value: b.id,
                label: `${b.name} (${b.code})`,
              })),
            ]}
          />
          <span style={styles.hint}>Select a parent branch if this is a sub-office or regional entity.</span>
        </div>

        <div>
          <label style={styles.label}>Allowed Operational Modules</label>
          <Input
            placeholder="sales,contacts,hr,catalogue,inventory"
            value={operationsState.allowed_modules}
            onChange={(e) => updateOpField('allowed_modules', e.target.value)}
            style={styles.fullWidth}
          />
          <span style={styles.hint}>Comma-separated module identifiers enabled for this branch.</span>
        </div>
      </div>
    </div>

    {/* Card 2: Storage Facility & Operational Mapping */}
    <div style={styles.card}>
      <div style={styles.cardHeaderRow}>
        <div style={styles.cardHeader}>
          <Warehouse size={20} color="#2563eb" />
          <div>
            <h2 style={styles.cardTitle}>Storage Facility & Operational Areas</h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Maps this branch to a physical warehouse facility and its operational sub-areas for POS sales, QC inspection, gate receipts, and scrap handling.
            </span>
          </div>
        </div>
        {operationsState.storage_facility_id && (
          <Button
            variant="secondary"
            onClick={() => handleAutoDetectAreas(operationsState.storage_facility_id)}
            disabled={loadingLocations}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
          >
            <Sparkles size={14} /> Auto-Detect Sub-Areas
          </Button>
        )}
      </div>

      <div style={{ marginBottom: '1.25rem' }}>
        <label style={styles.label}>Primary Storage Facility (Warehouse)</label>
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
            { value: '', label: '-- Select Physical Storage Facility --' },
            ...effectiveFacilities.map((loc) => ({
              value: loc.id,
              label: `${loc.name} (${loc.code})`,
            })),
          ]}
          disabled={loadingLocations}
        />
        <span style={styles.hint}>Physical root storage hub mapped to this branch. Changing this auto-detects operational areas.</span>
      </div>

      <div style={styles.subAreaGrid}>
        <div>
          <div style={styles.subAreaHeader}>
            <span style={getDotStyle('#10b981')} />
            <label style={styles.subAreaLabel}>Default Sellable Area (POS & Orders)</label>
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
          <span style={styles.subAreaHint}>Inventory source location for POS billing and dispatch fulfillment.</span>
        </div>

        <div>
          <div style={styles.subAreaHeader}>
            <span style={getDotStyle('#f59e0b')} />
            <label style={styles.subAreaLabel}>Default QC / Inspection Area</label>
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
          <span style={styles.subAreaHint}>Holding area for inward shipments undergoing quality assurance inspection.</span>
        </div>

        <div>
          <div style={styles.subAreaHeader}>
            <span style={getDotStyle('#ef4444')} />
            <label style={styles.subAreaLabel}>Default Damaged / Scrap Area</label>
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
          <span style={styles.subAreaHint}>Isolation zone for expired, non-conforming, or damaged items.</span>
        </div>

        <div>
          <div style={styles.subAreaHeader}>
            <span style={getDotStyle('#6366f1')} />
            <label style={styles.subAreaLabel}>Default Inward Gate Entry Dock</label>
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
          <span style={styles.subAreaHint}>Physical receiving dock where inward transport vehicles unload.</span>
        </div>

        <div>
          <div style={styles.subAreaHeader}>
            <span style={getDotStyle('#8b5cf6')} />
            <label style={styles.subAreaLabel}>Default Reserved Area (Orders & Holding)</label>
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
          <span style={styles.subAreaHint}>Committed stock holding area for reserved sales orders and pending dispatch.</span>
        </div>
      </div>
    </div>

    {/* Card 3: Operations & Prefixes */}
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <Sliders size={20} color="#2563eb" />
        <h2 style={styles.cardTitle}>Document Sequencing & Prefixes</h2>
      </div>

      <div style={styles.gridTwoCol}>
        <div>
          <label style={styles.label}>Custom Sales Order Prefix</label>
          <Input
            placeholder="e.g. SO-BLR-"
            value={operationsState.order_prefix_override}
            onChange={(e) => updateOpField('order_prefix_override', e.target.value.toUpperCase())}
            style={styles.fullWidth}
          />
          <span style={styles.hint}>Prefix for sales orders created in this branch.</span>
        </div>

        <div>
          <label style={styles.label}>Custom Invoice Prefix</label>
          <Input
            placeholder="e.g. INV-BLR-"
            value={operationsState.invoice_prefix_override}
            onChange={(e) => updateOpField('invoice_prefix_override', e.target.value.toUpperCase())}
            style={styles.fullWidth}
          />
          <span style={styles.hint}>Prefix for tax invoices issued from this branch.</span>
        </div>
      </div>
    </div>

    {/* Card 4: Branch Holiday Calendar */}
    <div style={styles.card}>
      <div style={styles.cardHeaderRow}>
        <div style={styles.cardHeader}>
          <Calendar size={20} color="#2563eb" />
          <h2 style={styles.cardTitle}>Branch Holiday Calendar</h2>
        </div>
        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
          {holidays.length} holiday{holidays.length === 1 ? '' : 's'} configured
        </span>
      </div>

      <div style={styles.holidayGrid}>
        <div>
          <label style={styles.smallLabel}>Holiday Date</label>
          <Input type="date" value={newHolidayDate} onChange={(e) => setNewHolidayDate(e.target.value)} style={styles.fullWidth} />
        </div>

        <div>
          <label style={styles.smallLabel}>Holiday Name / Occasion</label>
          <Input
            placeholder="e.g. Republic Day, Founders Day"
            value={newHolidayName}
            onChange={(e) => setNewHolidayName(e.target.value)}
            style={styles.fullWidth}
          />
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

        <div>
          <Button variant="secondary" onClick={handleAddHoliday} disabled={!newHolidayDate || !newHolidayName.trim()}>
            <Plus size={15} style={{ marginRight: '0.25rem' }} /> Add Holiday
          </Button>
        </div>
      </div>

      {holidays.length > 0 ? (
        <div style={styles.holidayTableWrap}>
          <table style={styles.holidayTable}>
            <thead>
              <tr style={styles.holidayHeadRow}>
                <th style={styles.holidayTh}>Date</th>
                <th style={styles.holidayTh}>Name</th>
                <th style={styles.holidayTh}>Type</th>
                <th style={{ ...styles.holidayTh, width: '60px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {holidays.map((h, idx) => (
                <tr key={h.id || idx} style={{ borderBottom: idx < holidays.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  <td style={{ ...styles.holidayTd, color: '#0f172a', fontWeight: 500 }}>{h.date}</td>
                  <td style={{ ...styles.holidayTd, color: '#334155' }}>{h.name}</td>
                  <td style={styles.holidayTd}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: h.type === 'NATIONAL' ? '#dbeafe' : h.type === 'REGIONAL' ? '#fef3c7' : '#f1f5f9',
                        color: h.type === 'NATIONAL' ? '#1d4ed8' : h.type === 'REGIONAL' ? '#b45309' : '#475569',
                      }}
                    >
                      {h.type}
                    </span>
                  </td>
                  <td style={styles.holidayTd}>
                    <button type="button" onClick={() => handleRemoveHoliday(idx)} style={styles.trashBtn}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic' }}>
          No holidays configured for this branch yet.
        </p>
      )}
    </div>
  </div>
);
