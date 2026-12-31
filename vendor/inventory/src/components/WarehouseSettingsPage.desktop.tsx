import React from 'react';
import { ArrowLeft, Save, ShieldCheck, Layers, RotateCcw, Truck, ClipboardCheck, MapPin } from 'lucide-react';
import { Button, Select } from '@geeksman/core-ui';
import { ShimmerSkeleton } from './ShimmerSkeleton';
import { WarehouseSettingsFormProps, WarehouseSettings } from './WarehouseSettingsPage.types';
import { WarehousePolicyRow, WarehouseToggleSwitch } from './WarehouseSettingsToggle';

const sectionCardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  padding: '1.25rem 1.5rem',
  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
};

const iconBoxStyle = (bg: string): React.CSSProperties => ({
  width: '32px',
  height: '32px',
  borderRadius: '8px',
  backgroundColor: bg,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

const stepCardStyle = (active?: boolean): React.CSSProperties => ({
  backgroundColor: active ? '#eff6ff' : '#f8fafc',
  border: '1px solid',
  borderColor: active ? '#93c5fd' : '#e2e8f0',
  borderRadius: '10px',
  padding: '1rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});

const presetBtnStyle = (active: boolean): React.CSSProperties => ({
  padding: '6px 14px',
  borderRadius: '8px',
  border: 'none',
  fontWeight: 700,
  fontSize: '0.8rem',
  cursor: 'pointer',
  backgroundColor: active ? '#ffffff' : 'transparent',
  color: active ? '#2563eb' : '#64748b',
  boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
  transition: 'all 0.15s',
});

export const WarehouseSettingsPageDesktop: React.FC<WarehouseSettingsFormProps & { onBack: () => void }> = ({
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
    { key: 'enable_gate_entry', title: '1. Security Gate Entry', desc: 'Guard house vehicle logging and security checks' },
    { key: 'enable_dock_grn', title: '2. Staging Dock & GRN', desc: 'Physical unboxing and receiving at warehouse dock' },
    { key: 'enable_qc_inspection', title: '3. Quality Control (QC Inspection)', desc: 'Mandatory Accepted vs Damaged split & quarantine' },
    { key: 'enable_bin_putaway', title: '4. Bin Putaway Assignment', desc: 'Mandatory Aisle, Rack, & Bin barcode assignment' },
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
    <div style={{ width: '100%', padding: '1.5rem 2rem', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '1rem 1.5rem',
          marginBottom: '1.5rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={onBack}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              cursor: 'pointer',
              color: '#475569',
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={22} color="#2563eb" />
              Warehouse Policies & Verification Settings
            </h1>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>
              Configure mandatory guard camera attachments, QC photo proof, gate entry gating, and auto-stock ledger posting.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Button variant="secondary" onClick={onReset} disabled={loading || saving} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderRadius: '8px' }}>
            <RotateCcw size={15} />
            Reset Defaults
          </Button>
          <Button variant="primary" onClick={onSave} disabled={loading || saving} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderRadius: '8px', minWidth: '130px' }}>
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>

      {loading ? (
        <ShimmerSkeleton rows={4} height={110} gap={16} padding="1rem 0" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ ...sectionCardStyle, border: '1px solid #bfdbfe', padding: '1.5rem', background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Layers size={22} color="#ffffff" />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>Inbound Operations Architecture & Workflow Mode</h2>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>Choose between 1-step direct receiving or full multi-step warehouse management pipeline</p>
                </div>
              </div>

              <div style={{ display: 'flex', backgroundColor: '#e2e8f0', borderRadius: '10px', padding: '4px', gap: '4px' }}>
                <button type="button" onClick={() => applyPreset('SIMPLE')} style={presetBtnStyle(mode === 'SIMPLE')}>⚡ Simple Inbound (Non-WMS)</button>
                <button type="button" onClick={() => applyPreset('FULL_WMS')} style={presetBtnStyle(mode === 'FULL_WMS')}>🏭 Full Multi-Step WMS</button>
                <button type="button" onClick={() => onChange('inbound_workflow_mode', 'CUSTOM')} style={presetBtnStyle(mode === 'CUSTOM')}>⚙️ Custom Pipeline</button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {stepItems.map((step) => (
                <div key={step.key} style={stepCardStyle(Boolean(settings[step.key]))}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>{step.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{step.desc}</div>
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <div style={iconBoxStyle('#eff6ff')}><Truck size={18} color="#2563eb" /></div>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>Gate Security & Inward Arrival Policies</h2>
                <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.1rem 0 0 0' }}>Guard house controls and physical vehicle arrival requirements</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <WarehousePolicyRow
                title="Require Mandatory Photos for Gate Entry"
                description="When enabled, security guards must take and attach at least one photo (vehicle number plate, consignment boxes, or vendor challan) before a Gate Entry can be saved."
                checked={settings.require_gate_entry_photos}
                onChange={(v) => onChange('require_gate_entry_photos', v)}
                activeBg="#eff6ff"
                activeColor="#2563eb"
                badgeBg="#dbeafe"
                badgeColor="#1e40af"
              />
              <WarehousePolicyRow
                title="Enforce Gate Entry Number Before Raising GRN"
                description="Warehouse receivers cannot create a Goods Receipt Note without linking a valid, verified Gate Entry registered by security guards."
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <div style={iconBoxStyle('#ecfdf5')}><ClipboardCheck size={18} color="#059669" /></div>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>GRN Inspection & Quality Control Policies</h2>
                <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.1rem 0 0 0' }}>Receiving rules, damage verification, and supervisor stock ledger posting</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <WarehousePolicyRow
                title="Require Photos for All GRNs"
                description="Mandates that receiving clerks attach visual photos of unloaded items and packaging during GRN creation."
                checked={settings.require_grn_photos}
                onChange={(v) => onChange('require_grn_photos', v)}
                activeBg="#ecfdf5"
                activeColor="#059669"
                badgeBg="#d1fae5"
                badgeColor="#047857"
              />
              <WarehousePolicyRow
                title="Require Photo Proof for Damaged / Rejected Items"
                description="When items are marked as damaged, short, or rejected during QC inspection, the system will block saving until photo evidence is uploaded."
                checked={settings.require_damaged_item_photos}
                onChange={(v) => onChange('require_damaged_item_photos', v)}
                activeBg="#ecfdf5"
                activeColor="#059669"
                badgeBg="#d1fae5"
                badgeColor="#047857"
              />
              <WarehousePolicyRow
                title="Auto-Post Double-Entry Stock Ledger upon Supervisor GRN Approval"
                description="Automatically creates and approves a Stock Voucher (PURCHASE_RECEIPT) debited to WAREHOUSE_GOODS_STOCK_ACC in the accounting module upon GRN supervisor sign-off."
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <div style={iconBoxStyle('#f5f3ff')}><MapPin size={18} color="#7c3aed" /></div>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>Putaway, Locations & Bin Allocation Policies</h2>
                <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.1rem 0 0 0' }}>Staging areas, bin storage proof, and default QC locations</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <WarehousePolicyRow
                title="Require Rack / Bin Confirmation Photos During Putaway"
                description="Storekeepers must snap and upload photo verification of items placed onto physical bin racks when completing putaway orders."
                checked={settings.require_putaway_photos}
                onChange={(v) => onChange('require_putaway_photos', v)}
                activeBg="#f5f3ff"
                activeColor="#7c3aed"
                badgeBg="#ede9fe"
                badgeColor="#6d28d9"
              />
              <div style={{ padding: '1rem 1.25rem', borderRadius: '10px', border: '1px solid #f1f5f9', backgroundColor: '#fafbfc' }}>
                <label style={{ display: 'block', fontWeight: '600', fontSize: '0.875rem', color: '#0f172a', marginBottom: '0.35rem' }}>
                  Default Inward QC & Receiving Staging Location
                </label>
                <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 0.75rem 0' }}>
                  Target warehouse zone where newly received items are held while awaiting QC inspection.
                </p>
                <div style={{ maxWidth: '400px' }}>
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
        </div>
      )}
    </div>
  );
};
