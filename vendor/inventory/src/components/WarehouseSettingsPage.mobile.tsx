import React from 'react';
import { ArrowLeft, Save, Truck, ClipboardCheck, MapPin, RotateCcw, Layers } from 'lucide-react';
import { Button, Select } from '@geeksman/core-ui';
import { ShimmerSkeleton } from './ShimmerSkeleton';
import { WarehouseSettingsFormProps, WarehouseSettings } from './WarehouseSettingsPage.types';
import { WarehousePolicyRow, WarehouseToggleSwitch } from './WarehouseSettingsToggle';

const sectionCardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  padding: '1rem',
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
};

const presetBtnStyle = (active: boolean): React.CSSProperties => ({
  padding: '8px 12px',
  borderRadius: '8px',
  border: '1px solid',
  borderColor: active ? '#2563eb' : '#e2e8f0',
  backgroundColor: active ? '#eff6ff' : '#ffffff',
  color: active ? '#2563eb' : '#475569',
  fontWeight: 700,
  fontSize: '0.8rem',
  textAlign: 'left',
  cursor: 'pointer',
});

export const WarehouseSettingsPageMobile: React.FC<WarehouseSettingsFormProps & { onBack: () => void }> = ({
  settings,
  loading,
  saving,
  locations,
  onChange,
  onSave,
  onReset,
  onBack,
}) => {
  const mode = settings.inbound_workflow_mode || 'SIMPLE';
  const stepItems: Array<{ key: keyof WarehouseSettings; title: string; desc: string }> = [
    { key: 'enable_gate_entry', title: '1. Security Gate Entry', desc: 'Guard house vehicle checks' },
    { key: 'enable_dock_grn', title: '2. Staging Dock & GRN', desc: 'Physical dock receiving' },
    { key: 'enable_qc_inspection', title: '3. QC Inspection', desc: 'Accepted vs Damaged split' },
    { key: 'enable_bin_putaway', title: '4. Bin Putaway', desc: 'Aisle, Rack & Bin allocation' },
  ];

  const applyPreset = (preset: 'SIMPLE' | 'FULL_WMS') => {
    const enabled = preset === 'FULL_WMS';
    onChange('inbound_workflow_mode', preset);
    onChange('enable_gate_entry', enabled);
    onChange('enable_dock_grn', enabled);
    onChange('enable_qc_inspection', enabled);
    onChange('enable_bin_putaway', enabled);
  };

  return (
    <div style={{ padding: '1rem', backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '6rem' }}>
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
              color: '#475569',
            }}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>Warehouse Policies</h1>
            <p style={{ fontSize: '0.7rem', color: '#64748b', margin: 0 }}>Mandatory photos & rules</p>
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
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={13} />
          Reset
        </button>
      </div>

      {loading ? (
        <ShimmerSkeleton rows={4} height={96} gap={12} padding="0.5rem 0" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ ...sectionCardStyle, border: '1px solid #bfdbfe', background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Layers size={18} color="#2563eb" />
              <div>
                <h2 style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>Inbound Workflow Mode</h2>
                <p style={{ fontSize: '0.7rem', color: '#64748b', margin: 0 }}>Choose inbound operating architecture</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '0.75rem' }}>
              <button type="button" onClick={() => applyPreset('SIMPLE')} style={presetBtnStyle(mode === 'SIMPLE')}>⚡ Simple Inbound (Non-WMS)</button>
              <button type="button" onClick={() => applyPreset('FULL_WMS')} style={presetBtnStyle(mode === 'FULL_WMS')}>🏭 Full Multi-Step WMS</button>
              <button type="button" onClick={() => onChange('inbound_workflow_mode', 'CUSTOM')} style={presetBtnStyle(mode === 'CUSTOM')}>⚙️ Custom Pipeline</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {stepItems.map((step) => (
                <div
                  key={step.key}
                  style={{
                    backgroundColor: settings[step.key] ? '#eff6ff' : '#f8fafc',
                    border: '1px solid',
                    borderColor: settings[step.key] ? '#93c5fd' : '#e2e8f0',
                    borderRadius: '10px',
                    padding: '0.75rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>{step.title}</div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{step.desc}</div>
                  </div>
                  <WarehouseToggleSwitch
                    compact
                    checked={Boolean(settings[step.key])}
                    onChange={(checked) => {
                      onChange(step.key, checked);
                      onChange('inbound_workflow_mode', 'CUSTOM');
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={sectionCardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Truck size={18} color="#2563eb" />
              <h2 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>Gate Security & Arrival</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <WarehousePolicyRow
                compact
                title="Require Gate Entry Photos"
                description="Guards must attach photo proof before saving Gate Entry."
                checked={settings.require_gate_entry_photos}
                onChange={(v) => onChange('require_gate_entry_photos', v)}
                activeBg="#eff6ff"
                activeColor="#2563eb"
                badgeBg="#dbeafe"
                badgeColor="#1e40af"
              />
              <WarehousePolicyRow
                compact
                title="Enforce Gate Entry Before GRN"
                description="Require verified Gate Entry before raising a GRN."
                checked={settings.enforce_gate_entry_before_grn}
                onChange={(v) => onChange('enforce_gate_entry_before_grn', v)}
                activeBg="#eff6ff"
                activeColor="#2563eb"
                badgeBg="#dbeafe"
                badgeColor="#1e40af"
              />
            </div>
          </div>

          <div style={sectionCardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <ClipboardCheck size={18} color="#059669" />
              <h2 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>GRN & Quality Control</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <WarehousePolicyRow
                compact
                title="Require GRN Photos"
                description="Attach photos of unloaded items during GRN creation."
                checked={settings.require_grn_photos}
                onChange={(v) => onChange('require_grn_photos', v)}
                activeBg="#ecfdf5"
                activeColor="#059669"
                badgeBg="#d1fae5"
                badgeColor="#047857"
              />
              <WarehousePolicyRow
                compact
                title="Require Damaged Item Photos"
                description="Block saving QC until photo evidence is uploaded for damaged items."
                checked={settings.require_damaged_item_photos}
                onChange={(v) => onChange('require_damaged_item_photos', v)}
                activeBg="#ecfdf5"
                activeColor="#059669"
                badgeBg="#d1fae5"
                badgeColor="#047857"
              />
              <WarehousePolicyRow
                compact
                title="Auto-Post Stock on GRN Approval"
                description="Automatically post Stock Voucher upon supervisor sign-off."
                checked={settings.auto_post_stock_on_grn_approval}
                onChange={(v) => onChange('auto_post_stock_on_grn_approval', v)}
                activeBg="#ecfdf5"
                activeColor="#059669"
                badgeBg="#d1fae5"
                badgeColor="#047857"
                activeLabel="Automated"
                inactiveLabel="Manual"
              />
            </div>
          </div>

          <div style={sectionCardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <MapPin size={18} color="#7c3aed" />
              <h2 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>Putaway & Staging</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <WarehousePolicyRow
                compact
                title="Require Putaway Photos"
                description="Require bin rack photo confirmation during putaway."
                checked={settings.require_putaway_photos}
                onChange={(v) => onChange('require_putaway_photos', v)}
                activeBg="#f5f3ff"
                activeColor="#7c3aed"
                badgeBg="#ede9fe"
                badgeColor="#6d28d9"
              />
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: '#0f172a', marginBottom: '0.35rem' }}>
                  Default Inward QC Staging Location
                </label>
                <Select
                  options={[
                    { value: '0', label: '-- Select Default Inward Location --' },
                    ...locations.map((loc) => ({ value: String(loc.id), label: loc.name })),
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

      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '0.85rem 1rem',
          zIndex: 50,
          boxShadow: '0 -4px 10px rgba(0,0,0,0.05)',
        }}
      >
        <Button variant="primary" onClick={onSave} disabled={loading || saving} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
          <Save size={16} />
          {saving ? 'Saving...' : 'Save Warehouse Policies'}
        </Button>
      </div>
    </div>
  );
};
