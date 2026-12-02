import React from 'react';
import { ArrowLeft, Save, ShieldCheck, Truck, ClipboardCheck, MapPin, RotateCcw, Layers } from 'lucide-react';
import { Button, Select } from '@geeksman/core-ui';
import { WarehouseSettingsFormProps } from './WarehouseSettingsPage.types';

export const WarehouseSettingsPageMobile: React.FC<WarehouseSettingsFormProps & { onBack: () => void }> = ({
  settings,
  loading,
  saving,
  locations,
  onChange,
  onSave,
  onReset,
  onBack
}) => {
  return (
    <div style={{ padding: '1rem', backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '6rem' }}>
      {/* Mobile Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={onBack}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              cursor: 'pointer',
              color: '#475569'
            }}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
              Warehouse Policies
            </h1>
            <p style={{ fontSize: '0.7rem', color: '#64748b', margin: 0 }}>
              Mandatory photos & rules
            </p>
          </div>
        </div>

        <button
          onClick={onReset}
          disabled={loading || saving}
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '6px 10px',
            fontSize: '0.75rem',
            color: '#475569',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            cursor: 'pointer'
          }}
        >
          <RotateCcw size={13} />
          Reset
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b', fontSize: '0.875rem' }}>
          Loading policies...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Section 0: Workflow Preset & Step Toggles */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #bfdbfe',
            padding: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Layers size={18} color="#2563eb" />
              <div>
                <h2 style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                  Inbound Workflow Mode
                </h2>
                <p style={{ fontSize: '0.7rem', color: '#64748b', margin: 0 }}>
                  Choose inbound operating architecture
                </p>
              </div>
            </div>

            {/* Presets */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '0.75rem' }}>
              <button
                type="button"
                onClick={() => {
                  onChange('inbound_workflow_mode', 'SIMPLE');
                  onChange('enable_gate_entry', false);
                  onChange('enable_dock_grn', false);
                  onChange('enable_qc_inspection', false);
                  onChange('enable_bin_putaway', false);
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid',
                  borderColor: (settings.inbound_workflow_mode || 'SIMPLE') === 'SIMPLE' ? '#2563eb' : '#e2e8f0',
                  backgroundColor: (settings.inbound_workflow_mode || 'SIMPLE') === 'SIMPLE' ? '#eff6ff' : '#ffffff',
                  color: (settings.inbound_workflow_mode || 'SIMPLE') === 'SIMPLE' ? '#2563eb' : '#475569',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  textAlign: 'left',
                  cursor: 'pointer'
                }}
              >
                ⚡ Simple Inbound (Non-WMS Direct)
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange('inbound_workflow_mode', 'FULL_WMS');
                  onChange('enable_gate_entry', true);
                  onChange('enable_dock_grn', true);
                  onChange('enable_qc_inspection', true);
                  onChange('enable_bin_putaway', true);
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid',
                  borderColor: settings.inbound_workflow_mode === 'FULL_WMS' ? '#2563eb' : '#e2e8f0',
                  backgroundColor: settings.inbound_workflow_mode === 'FULL_WMS' ? '#eff6ff' : '#ffffff',
                  color: settings.inbound_workflow_mode === 'FULL_WMS' ? '#2563eb' : '#475569',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  textAlign: 'left',
                  cursor: 'pointer'
                }}
              >
                🏭 Full Multi-Step WMS
              </button>
            </div>

            {/* Granular Toggles */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f172a' }}>1. Security Gate Entry</span>
                <input
                  type="checkbox"
                  checked={!!settings.enable_gate_entry}
                  onChange={(e) => {
                    onChange('enable_gate_entry', e.target.checked);
                    onChange('inbound_workflow_mode', 'CUSTOM');
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f172a' }}>2. Dock GRN Reception</span>
                <input
                  type="checkbox"
                  checked={!!settings.enable_dock_grn}
                  onChange={(e) => {
                    onChange('enable_dock_grn', e.target.checked);
                    onChange('inbound_workflow_mode', 'CUSTOM');
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f172a' }}>3. QC Inspection & Quarantine</span>
                <input
                  type="checkbox"
                  checked={!!settings.enable_qc_inspection}
                  onChange={(e) => {
                    onChange('enable_qc_inspection', e.target.checked);
                    onChange('inbound_workflow_mode', 'CUSTOM');
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f172a' }}>4. Bin Putaway Assignment</span>
                <input
                  type="checkbox"
                  checked={!!settings.enable_bin_putaway}
                  onChange={(e) => {
                    onChange('enable_bin_putaway', e.target.checked);
                    onChange('inbound_workflow_mode', 'CUSTOM');
                  }}
                />
              </div>
            </div>
          </div>

          {/* Section 1: Gate Security */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Truck size={16} color="#2563eb" />
              <h2 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Gate Security Arrival
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {/* Toggle 1: Gate Entry Photos */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: settings.require_gate_entry_photos ? '#eff6ff' : '#f8fafc',
                border: '1px solid #f1f5f9'
              }}>
                <div style={{ maxWidth: '75%' }}>
                  <div style={{ fontWeight: '600', fontSize: '0.8rem', color: '#0f172a' }}>
                    Require Gate Photos
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.15rem' }}>
                    Guards must snap truck/challan photo
                  </div>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.require_gate_entry_photos}
                    onChange={(e) => onChange('require_gate_entry_photos', e.target.checked)}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: settings.require_gate_entry_photos ? '#2563eb' : '#cbd5e1',
                    borderRadius: '24px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: settings.require_gate_entry_photos ? '22px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s'
                    }} />
                  </span>
                </label>
              </div>

              {/* Toggle 2: Enforce Gate Entry before GRN */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: settings.enforce_gate_entry_before_grn ? '#eff6ff' : '#f8fafc',
                border: '1px solid #f1f5f9'
              }}>
                <div style={{ maxWidth: '75%' }}>
                  <div style={{ fontWeight: '600', fontSize: '0.8rem', color: '#0f172a' }}>
                    Enforce Gate Entry for GRN
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.15rem' }}>
                    GRN creation requires verified Gate #
                  </div>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.enforce_gate_entry_before_grn}
                    onChange={(e) => onChange('enforce_gate_entry_before_grn', e.target.checked)}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: settings.enforce_gate_entry_before_grn ? '#2563eb' : '#cbd5e1',
                    borderRadius: '24px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: settings.enforce_gate_entry_before_grn ? '22px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s'
                    }} />
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 2: QC & GRN */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <ClipboardCheck size={16} color="#059669" />
              <h2 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                GRN & Quality Control
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {/* Toggle: Require GRN Photos */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: settings.require_grn_photos ? '#ecfdf5' : '#f8fafc',
                border: '1px solid #f1f5f9'
              }}>
                <div style={{ maxWidth: '75%' }}>
                  <div style={{ fontWeight: '600', fontSize: '0.8rem', color: '#0f172a' }}>
                    Require GRN Photos
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.15rem' }}>
                    Receiving photos mandatory
                  </div>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.require_grn_photos}
                    onChange={(e) => onChange('require_grn_photos', e.target.checked)}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: settings.require_grn_photos ? '#059669' : '#cbd5e1',
                    borderRadius: '24px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: settings.require_grn_photos ? '22px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s'
                    }} />
                  </span>
                </label>
              </div>

              {/* Toggle: Require Damaged Item Photos */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: settings.require_damaged_item_photos ? '#ecfdf5' : '#f8fafc',
                border: '1px solid #f1f5f9'
              }}>
                <div style={{ maxWidth: '75%' }}>
                  <div style={{ fontWeight: '600', fontSize: '0.8rem', color: '#0f172a' }}>
                    Require Damage Photo Proof
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.15rem' }}>
                    Mandatory for rejected items
                  </div>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.require_damaged_item_photos}
                    onChange={(e) => onChange('require_damaged_item_photos', e.target.checked)}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: settings.require_damaged_item_photos ? '#059669' : '#cbd5e1',
                    borderRadius: '24px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: settings.require_damaged_item_photos ? '22px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s'
                    }} />
                  </span>
                </label>
              </div>

              {/* Toggle: Auto-Post Stock on GRN Approval */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: settings.auto_post_stock_on_grn_approval ? '#ecfdf5' : '#f8fafc',
                border: '1px solid #f1f5f9'
              }}>
                <div style={{ maxWidth: '75%' }}>
                  <div style={{ fontWeight: '600', fontSize: '0.8rem', color: '#0f172a' }}>
                    Auto-Post Stock Ledger
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.15rem' }}>
                    Auto debit warehouse stock on approval
                  </div>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.auto_post_stock_on_grn_approval}
                    onChange={(e) => onChange('auto_post_stock_on_grn_approval', e.target.checked)}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: settings.auto_post_stock_on_grn_approval ? '#059669' : '#cbd5e1',
                    borderRadius: '24px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: settings.auto_post_stock_on_grn_approval ? '22px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s'
                    }} />
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 3: Putaway & Bins */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <MapPin size={16} color="#7c3aed" />
              <h2 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Putaway & Locations
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {/* Toggle: Require Putaway Photos */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: settings.require_putaway_photos ? '#f5f3ff' : '#f8fafc',
                border: '1px solid #f1f5f9'
              }}>
                <div style={{ maxWidth: '75%' }}>
                  <div style={{ fontWeight: '600', fontSize: '0.8rem', color: '#0f172a' }}>
                    Require Putaway Rack Photos
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.15rem' }}>
                    Photo proof when storing to bin
                  </div>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.require_putaway_photos}
                    onChange={(e) => onChange('require_putaway_photos', e.target.checked)}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: settings.require_putaway_photos ? '#7c3aed' : '#cbd5e1',
                    borderRadius: '24px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '18px',
                      width: '18px',
                      left: settings.require_putaway_photos ? '22px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s'
                    }} />
                  </span>
                </label>
              </div>

              {/* Default Inward QC Location */}
              <div style={{ marginTop: '0.25rem' }}>
                <label style={{ display: 'block', fontWeight: '600', fontSize: '0.8rem', color: '#0f172a', marginBottom: '0.25rem' }}>
                  Default Inward QC Location
                </label>
                <Select
                  options={[
                    { value: '0', label: '-- Select Inward Location --' },
                    ...locations.map((loc) => ({ value: String(loc.id), label: loc.name }))
                  ]}
                  value={String(settings.default_inward_qc_location_id || 0)}
                  onChange={(val: string) => onChange('default_inward_qc_location_id', Number(val) || undefined)}
                  placeholder="Select Staging Location"
                />
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Sticky Bottom Action Bar */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        gap: '0.75rem',
        zIndex: 50,
        boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
      }}>
        <Button
          variant="primary"
          onClick={onSave}
          disabled={loading || saving}
          style={{ width: '100%', borderRadius: '8px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
        >
          <Save size={16} />
          {saving ? 'Saving...' : 'Save Warehouse Policies'}
        </Button>
      </div>
    </div>
  );
};
