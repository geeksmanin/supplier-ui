import React from 'react';
import { Select, SelectOption } from '@geeksman/core-ui';
import { GitFork, User, Users, Sliders, Info, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

export interface TicketRuleDestinationCardProps {
  targetType: 'staff' | 'team';
  setTargetType: (t: 'staff' | 'team') => void;
  targetStaffId: string;
  setTargetStaffId: (id: string) => void;
  targetTeamId: string;
  setTargetTeamId: (id: string) => void;
  routingAlgorithm: string;
  setRoutingAlgorithm: (algo: string) => void;
  staffOptions: SelectOption[];
  hrTeamOptions: SelectOption[];
  algoOptions: SelectOption[];
  onRefreshStaff?: () => void;
  onRefreshHRTeams?: () => void;
}

export const TicketRuleDestinationCard: React.FC<TicketRuleDestinationCardProps> = ({
  targetType,
  setTargetType,
  targetStaffId,
  setTargetStaffId,
  targetTeamId,
  setTargetTeamId,
  routingAlgorithm,
  setRoutingAlgorithm,
  staffOptions,
  hrTeamOptions,
  algoOptions,
  onRefreshStaff,
  onRefreshHRTeams,
}) => (
  <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
      <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
        <GitFork size={18} />
      </div>
      <div>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>2. Target Assignment (THEN)</h2>
        <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '2px 0 0' }}>
          Select the destination staff member or team that will receive matching tickets.
        </p>
      </div>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
      <div onClick={() => setTargetType('staff')} style={targetCardStyle(targetType === 'staff')}>
        <div style={targetIconStyle(targetType === 'staff')}><User size={18} /></div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: targetType === 'staff' ? '#1e40af' : '#1e293b' }}>Individual Staff User</div>
          <div style={{ fontSize: '0.75rem', color: targetType === 'staff' ? '#3b82f6' : '#64748b' }}>Assign ticket directly to a specific person</div>
        </div>
      </div>

      <div onClick={() => setTargetType('team')} style={targetCardStyle(targetType === 'team')}>
        <div style={targetIconStyle(targetType === 'team')}><Users size={18} /></div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: targetType === 'team' ? '#1e40af' : '#1e293b' }}>Support / HR Team</div>
          <div style={{ fontSize: '0.75rem', color: targetType === 'team' ? '#3b82f6' : '#64748b' }}>Distribute across a team with routing algorithms</div>
        </div>
      </div>
    </div>

    {targetType === 'staff' ? (
      <div>
        <label style={labelStyle}>Target Staff Member <span style={{ color: '#ef4444' }}>*</span></label>
        <Select value={targetStaffId} onChange={(val) => setTargetStaffId(String(val))} options={staffOptions} placeholder="Select Staff User" onRefresh={onRefreshStaff} />
      </div>
    ) : (
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
        <div>
          <label style={labelStyle}>Target HR / Support Team <span style={{ color: '#ef4444' }}>*</span></label>
          <Select value={targetTeamId} onChange={(val) => setTargetTeamId(String(val))} options={hrTeamOptions} placeholder="Select Target Team" onRefresh={onRefreshHRTeams} />
        </div>
        <div>
          <label style={labelStyle}>Team Routing Algorithm</label>
          <Select value={routingAlgorithm} onChange={(val) => setRoutingAlgorithm(String(val))} options={algoOptions} />
        </div>
      </div>
    )}
  </div>
);

export interface TicketRuleSidebarProps {
  rulePriority: number;
  setRulePriority: (p: number) => void;
  conditions: any[];
  formatFieldLabel: (field: string) => string;
  getConditionValueLabel: (field: string, value: string) => string;
  targetType: 'staff' | 'team';
  selectedStaffName: string;
  selectedTeamName: string;
  selectedAlgoName: string;
}

export const TicketRuleSidebar: React.FC<TicketRuleSidebarProps> = ({
  rulePriority,
  setRulePriority,
  conditions,
  formatFieldLabel,
  getConditionValueLabel,
  targetType,
  selectedStaffName,
  selectedTeamName,
  selectedAlgoName,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
    <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Sliders size={18} color="#2563eb" />
        <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Execution Priority</h3>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={labelStyle}>Rule Evaluation Priority <span style={{ color: '#ef4444' }}>*</span></label>
        <input
          type="number"
          value={rulePriority}
          onChange={(e) => setRulePriority(Number(e.target.value))}
          min={1}
          style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box', height: '42px', fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}
          required
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '1rem' }}>
        {[1, 5, 10, 25, 50, 100].map((pVal) => (
          <button
            key={pVal}
            type="button"
            onClick={() => setRulePriority(pVal)}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              border: rulePriority === pVal ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
              backgroundColor: rulePriority === pVal ? '#eff6ff' : '#f8fafc',
              color: rulePriority === pVal ? '#1d4ed8' : '#64748b',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {pVal === 1 ? '1 (VIP)' : pVal === 10 ? '10 (Default)' : pVal === 100 ? '100 (Fallback)' : pVal}
          </button>
        ))}
      </div>

      <div style={{ backgroundColor: '#f8fafc', borderRadius: '8px', padding: '0.85rem', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', gap: '0.4rem', fontSize: '0.78rem', color: '#64748b', lineHeight: '1.4' }}>
          <Info size={15} color="#3b82f6" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>Rules are evaluated sequentially from lowest priority number (1) upwards. The first rule whose conditions match assigns the ticket.</span>
        </div>
      </div>
    </div>

    <div style={{ backgroundColor: '#0f172a', color: '#f8fafc', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Sparkles size={18} color="#60a5fa" />
        <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>Live Rule Preview</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.85rem' }}>
        <div>
          <div style={previewHeaderStyle}>WHEN TICKET MATCHES:</div>
          {conditions.length === 0 ? (
            <div style={{ color: '#cbd5e1', fontStyle: 'italic' }}>Any incoming ticket (Catch-all)</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {conditions.map((c, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#e2e8f0' }}>
                  <CheckCircle2 size={14} color="#34d399" />
                  <span>
                    <strong>{formatFieldLabel(c.field)}</strong> {c.operator}{' '}
                    <span style={{ color: '#93c5fd' }}>&quot;{getConditionValueLabel(c.field, c.value) || '—'}&quot;</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ height: '1px', backgroundColor: '#334155' }} />

        <div>
          <div style={previewHeaderStyle}>THEN ROUTE TO:</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#ffffff', fontWeight: 700 }}>
            <ArrowRight size={15} color="#60a5fa" />
            {targetType === 'staff' ? <span>👤 {selectedStaffName}</span> : <span>👥 {selectedTeamName} ({selectedAlgoName})</span>}
          </div>
        </div>
      </div>
    </div>
  </div>
);

const labelStyle: React.CSSProperties = { display: 'block', marginBottom: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' };
const previewHeaderStyle: React.CSSProperties = { fontSize: '0.72rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' };
const targetCardStyle = (active: boolean): React.CSSProperties => ({
  border: active ? '2px solid #2563eb' : '1px solid #e2e8f0',
  backgroundColor: active ? '#eff6ff' : '#f8fafc',
  borderRadius: '10px',
  padding: '1rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
});
const targetIconStyle = (active: boolean): React.CSSProperties => ({
  width: '36px',
  height: '36px',
  borderRadius: '8px',
  backgroundColor: active ? '#2563eb' : '#e2e8f0',
  color: active ? '#ffffff' : '#64748b',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});
