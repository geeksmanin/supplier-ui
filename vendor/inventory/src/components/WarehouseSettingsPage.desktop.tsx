import React from 'react';
import { ArrowLeft, Save, ShieldCheck, Camera, Layers, CheckCircle2, RotateCcw, AlertCircle, Building2, Truck, ClipboardCheck, MapPin } from 'lucide-react';
import { Button, Select } from '@geeksman/core-ui';
import { WarehouseSettingsFormProps } from './WarehouseSettingsPage.types';

export const WarehouseSettingsPageDesktop: React.FC<WarehouseSettingsFormProps & { onBack: () => void }> = ({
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
    <div style={{ width: '100%', padding: '1.5rem 2rem', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      {/* Sticky Desktop Action Header */}
      <div style={{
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
        alignItems: 'center'
      }}>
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
              color: '#475569'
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
          <Button
            variant="secondary"
            onClick={onReset}
            disabled={loading || saving}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderRadius: '8px' }}
          >
            <RotateCcw size={15} />
            Reset Defaults
          </Button>

          <Button
            variant="primary"
            onClick={onSave}
            disabled={loading || saving}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', borderRadius: '8px', minWidth: '130px' }}
          >
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>
          Loading warehouse policies...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Section 0: Inbound Workflow Operating Mode & Step Toggles */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #bfdbfe',
            padding: '1.5rem',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
            background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Layers size={22} color="#ffffff" />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                    Inbound Operations Architecture & Workflow Mode
                  </h2>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>
                    Choose between 1-step direct receiving or full multi-step warehouse management pipeline
                  </p>
                </div>
              </div>

              {/* Preset Selector */}
              <div style={{ display: 'flex', backgroundColor: '#e2e8f0', borderRadius: '10px', padding: '4px', gap: '4px' }}>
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
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    backgroundColor: (settings.inbound_workflow_mode || 'SIMPLE') === 'SIMPLE' ? '#ffffff' : 'transparent',
                    color: (settings.inbound_workflow_mode || 'SIMPLE') === 'SIMPLE' ? '#2563eb' : '#64748b',
                    boxShadow: (settings.inbound_workflow_mode || 'SIMPLE') === 'SIMPLE' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                    transition: 'all 0.15s'
                  }}
                >
                  ⚡ Simple Inbound (Non-WMS)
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
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    backgroundColor: settings.inbound_workflow_mode === 'FULL_WMS' ? '#ffffff' : 'transparent',
                    color: settings.inbound_workflow_mode === 'FULL_WMS' ? '#2563eb' : '#64748b',
                    boxShadow: settings.inbound_workflow_mode === 'FULL_WMS' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                    transition: 'all 0.15s'
                  }}
                >
                  🏭 Full Multi-Step WMS
                </button>
                <button
                  type="button"
                  onClick={() => onChange('inbound_workflow_mode', 'CUSTOM')}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    backgroundColor: settings.inbound_workflow_mode === 'CUSTOM' ? '#ffffff' : 'transparent',
                    color: settings.inbound_workflow_mode === 'CUSTOM' ? '#2563eb' : '#64748b',
                    boxShadow: settings.inbound_workflow_mode === 'CUSTOM' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                    transition: 'all 0.15s'
                  }}
                >
                  ⚙️ Custom Pipeline
                </button>
              </div>
            </div>

            {/* Granular Step Toggles */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {/* Step 1: Gate Entry */}
              <div style={{
                backgroundColor: settings.enable_gate_entry ? '#eff6ff' : '#f8fafc',
                border: '1px solid',
                borderColor: settings.enable_gate_entry ? '#93c5fd' : '#e2e8f0',
                borderRadius: '10px',
                padding: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>1. Security Gate Entry</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Guard house vehicle logging and security checks</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={!!settings.enable_gate_entry}
                    onChange={(e) => {
                      onChange('enable_gate_entry', e.target.checked);
                      onChange('inbound_workflow_mode', 'CUSTOM');
                    }}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: settings.enable_gate_entry ? '#2563eb' : '#cbd5e1',
                    borderRadius: '24px', transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute', height: '18px', width: '18px',
                      left: settings.enable_gate_entry ? '22px' : '3px', bottom: '3px',
                      backgroundColor: '#ffffff', borderRadius: '50%', transition: '0.2s'
                    }} />
                  </span>
                </label>
              </div>

              {/* Step 2: Dock GRN */}
              <div style={{
                backgroundColor: settings.enable_dock_grn ? '#eff6ff' : '#f8fafc',
                border: '1px solid',
                borderColor: settings.enable_dock_grn ? '#93c5fd' : '#e2e8f0',
                borderRadius: '10px',
                padding: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>2. Staging Dock & GRN</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Physical unboxing and receiving at warehouse dock</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={!!settings.enable_dock_grn}
                    onChange={(e) => {
                      onChange('enable_dock_grn', e.target.checked);
                      onChange('inbound_workflow_mode', 'CUSTOM');
                    }}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: settings.enable_dock_grn ? '#2563eb' : '#cbd5e1',
                    borderRadius: '24px', transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute', height: '18px', width: '18px',
                      left: settings.enable_dock_grn ? '22px' : '3px', bottom: '3px',
                      backgroundColor: '#ffffff', borderRadius: '50%', transition: '0.2s'
                    }} />
                  </span>
                </label>
              </div>

              {/* Step 3: QC Inspection */}
              <div style={{
                backgroundColor: settings.enable_qc_inspection ? '#eff6ff' : '#f8fafc',
                border: '1px solid',
                borderColor: settings.enable_qc_inspection ? '#93c5fd' : '#e2e8f0',
                borderRadius: '10px',
                padding: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>3. Quality Control (QC Inspection)</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Mandatory Accepted vs Damaged split & quarantine</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={!!settings.enable_qc_inspection}
                    onChange={(e) => {
                      onChange('enable_qc_inspection', e.target.checked);
                      onChange('inbound_workflow_mode', 'CUSTOM');
                    }}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: settings.enable_qc_inspection ? '#2563eb' : '#cbd5e1',
                    borderRadius: '24px', transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute', height: '18px', width: '18px',
                      left: settings.enable_qc_inspection ? '22px' : '3px', bottom: '3px',
                      backgroundColor: '#ffffff', borderRadius: '50%', transition: '0.2s'
                    }} />
                  </span>
                </label>
              </div>

              {/* Step 4: Bin Putaway */}
              <div style={{
                backgroundColor: settings.enable_bin_putaway ? '#eff6ff' : '#f8fafc',
                border: '1px solid',
                borderColor: settings.enable_bin_putaway ? '#93c5fd' : '#e2e8f0',
                borderRadius: '10px',
                padding: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>4. Bin Putaway Assignment</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Mandatory Aisle, Rack, & Bin barcode assignment</div>
                </div>
                <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={!!settings.enable_bin_putaway}
                    onChange={(e) => {
                      onChange('enable_bin_putaway', e.target.checked);
                      onChange('inbound_workflow_mode', 'CUSTOM');
                    }}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: settings.enable_bin_putaway ? '#2563eb' : '#cbd5e1',
                    borderRadius: '24px', transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute', height: '18px', width: '18px',
                      left: settings.enable_bin_putaway ? '22px' : '3px', bottom: '3px',
                      backgroundColor: '#ffffff', borderRadius: '50%', transition: '0.2s'
                    }} />
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 1: Gate Security & Arrival Photos */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.25rem 1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Truck size={18} color="#2563eb" />
              </div>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                  Gate Security & Inward Arrival Policies
                </h2>
                <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.1rem 0 0 0' }}>
                  Guard house controls and physical vehicle arrival requirements
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              {/* Toggle 1: Gate Entry Photos */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                backgroundColor: settings.require_gate_entry_photos ? '#eff6ff' : '#fafbfc'
              }}>
                <div style={{ maxWidth: '80%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.9rem', color: '#0f172a' }}>
                      Require Mandatory Photos for Gate Entry
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: settings.require_gate_entry_photos ? '#dbeafe' : '#f1f5f9',
                      color: settings.require_gate_entry_photos ? '#1e40af' : '#64748b'
                    }}>
                      {settings.require_gate_entry_photos ? 'Enforced' : 'Optional'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.35rem 0 0 0' }}>
                    When enabled, security guards must take and attach at least one photo (vehicle number plate, consignment boxes, or vendor challan) before a Gate Entry can be saved.
                  </p>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px', cursor: 'pointer' }}>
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
                    borderRadius: '26px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: settings.require_gate_entry_photos ? '24px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                    }} />
                  </span>
                </label>
              </div>

              {/* Toggle 2: Enforce Gate Entry before GRN */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                backgroundColor: settings.enforce_gate_entry_before_grn ? '#eff6ff' : '#fafbfc'
              }}>
                <div style={{ maxWidth: '80%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.9rem', color: '#0f172a' }}>
                      Enforce Gate Entry Number Before Raising GRN
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: settings.enforce_gate_entry_before_grn ? '#dbeafe' : '#f1f5f9',
                      color: settings.enforce_gate_entry_before_grn ? '#1e40af' : '#64748b'
                    }}>
                      {settings.enforce_gate_entry_before_grn ? 'Enforced' : 'Optional'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.35rem 0 0 0' }}>
                    Warehouse receivers cannot create a Goods Receipt Note without linking a valid, verified Gate Entry registered by security guards.
                  </p>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px', cursor: 'pointer' }}>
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
                    borderRadius: '26px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: settings.enforce_gate_entry_before_grn ? '24px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                    }} />
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 2: QC & Goods Receipt Note (GRN) Policies */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.25rem 1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ClipboardCheck size={18} color="#059669" />
              </div>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                  GRN Inspection & Quality Control Policies
                </h2>
                <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.1rem 0 0 0' }}>
                  Receiving rules, damage verification, and supervisor stock ledger posting
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              {/* Toggle: Require GRN Photos */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                backgroundColor: settings.require_grn_photos ? '#ecfdf5' : '#fafbfc'
              }}>
                <div style={{ maxWidth: '80%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.9rem', color: '#0f172a' }}>
                      Require Photos for All GRNs
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: settings.require_grn_photos ? '#d1fae5' : '#f1f5f9',
                      color: settings.require_grn_photos ? '#047857' : '#64748b'
                    }}>
                      {settings.require_grn_photos ? 'Enforced' : 'Optional'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.35rem 0 0 0' }}>
                    Mandates that receiving clerks attach visual photos of unloaded items and packaging during GRN creation.
                  </p>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px', cursor: 'pointer' }}>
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
                    borderRadius: '26px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: settings.require_grn_photos ? '24px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                    }} />
                  </span>
                </label>
              </div>

              {/* Toggle: Require Damaged Item Photos */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                backgroundColor: settings.require_damaged_item_photos ? '#ecfdf5' : '#fafbfc'
              }}>
                <div style={{ maxWidth: '80%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.9rem', color: '#0f172a' }}>
                      Require Photo Proof for Damaged / Rejected Items
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: settings.require_damaged_item_photos ? '#d1fae5' : '#f1f5f9',
                      color: settings.require_damaged_item_photos ? '#047857' : '#64748b'
                    }}>
                      {settings.require_damaged_item_photos ? 'Enforced' : 'Optional'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.35rem 0 0 0' }}>
                    When items are marked as damaged, short, or rejected during QC inspection, the system will block saving until photo evidence is uploaded.
                  </p>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px', cursor: 'pointer' }}>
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
                    borderRadius: '26px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: settings.require_damaged_item_photos ? '24px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                    }} />
                  </span>
                </label>
              </div>

              {/* Toggle: Auto-Post Stock on GRN Approval */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                backgroundColor: settings.auto_post_stock_on_grn_approval ? '#ecfdf5' : '#fafbfc'
              }}>
                <div style={{ maxWidth: '80%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.9rem', color: '#0f172a' }}>
                      Auto-Post Double-Entry Stock Ledger upon Supervisor GRN Approval
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: settings.auto_post_stock_on_grn_approval ? '#d1fae5' : '#f1f5f9',
                      color: settings.auto_post_stock_on_grn_approval ? '#047857' : '#64748b'
                    }}>
                      {settings.auto_post_stock_on_grn_approval ? 'Automated' : 'Manual'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.35rem 0 0 0' }}>
                    Automatically creates and approves a Stock Voucher (`PURCHASE_RECEIPT`) debited to `WAREHOUSE_GOODS_STOCK_ACC` in the accounting module upon GRN supervisor sign-off.
                  </p>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px', cursor: 'pointer' }}>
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
                    borderRadius: '26px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: settings.auto_post_stock_on_grn_approval ? '24px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                    }} />
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 3: Putaway & Storage Policies */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.25rem 1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MapPin size={18} color="#7c3aed" />
              </div>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                  Putaway, Locations & Bin Allocation Policies
                </h2>
                <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.1rem 0 0 0' }}>
                  Staging areas, bin storage proof, and default QC locations
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              {/* Toggle: Require Putaway Photos */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                backgroundColor: settings.require_putaway_photos ? '#f5f3ff' : '#fafbfc'
              }}>
                <div style={{ maxWidth: '80%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.9rem', color: '#0f172a' }}>
                      Require Rack / Bin Confirmation Photos During Putaway
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: settings.require_putaway_photos ? '#ede9fe' : '#f1f5f9',
                      color: settings.require_putaway_photos ? '#6d28d9' : '#64748b'
                    }}>
                      {settings.require_putaway_photos ? 'Enforced' : 'Optional'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.35rem 0 0 0' }}>
                    Storekeepers must snap and upload photo verification of items placed onto physical bin racks when completing putaway orders.
                  </p>
                </div>

                <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px', cursor: 'pointer' }}>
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
                    borderRadius: '26px',
                    transition: '0.2s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      height: '20px',
                      width: '20px',
                      left: settings.require_putaway_photos ? '24px' : '3px',
                      bottom: '3px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      transition: '0.2s',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                    }} />
                  </span>
                </label>
              </div>

              {/* Default Inward QC Location Dropdown */}
              <div style={{
                padding: '1rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid #f1f5f9',
                backgroundColor: '#fafbfc'
              }}>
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

        </div>
      )}
    </div>
  );
};
