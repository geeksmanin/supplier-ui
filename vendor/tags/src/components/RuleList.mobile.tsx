import React from 'react';
import { RuleDefinition } from '../types/rule';

interface RuleListMobileProps {
  rules: RuleDefinition[];
  loading: boolean;
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: string;
  onStatusFilterChange: (v: string) => void;
  onCreateClick: () => void;
  onEditClick: (id: string) => void;
  onDeleteClick: (rule: RuleDefinition) => void;
  onToggleActive: (rule: RuleDefinition) => void;
  onViewLogs: (id?: string) => void;
}

export const RuleListMobile: React.FC<RuleListMobileProps> = ({
  rules,
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onCreateClick,
  onEditClick,
  onDeleteClick,
  onToggleActive,
  onViewLogs,
}) => {
  return (
    <div style={{ padding: '16px', paddingBottom: '80px', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Mobile Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: 0 }}>Automations</h1>
          <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px', marginBottom: 0 }}>Rules & triggers</p>
        </div>
        <button
          onClick={() => onViewLogs()}
          style={{
            padding: '8px 12px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 600,
          }}
        >
          Logs
        </button>
      </div>

      {/* Search & Filter */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
        <input
          type="text"
          placeholder="Search rules..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 14px',
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            fontSize: '14px',
            backgroundColor: '#ffffff',
            boxSizing: 'border-box',
          }}
        />
        <div style={{ display: 'flex', gap: '8px' }}>
          {['ALL', 'ACTIVE', 'INACTIVE'].map((st) => (
            <button
              key={st}
              onClick={() => onStatusFilterChange(st)}
              style={{
                flex: 1,
                padding: '8px',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 600,
                backgroundColor: statusFilter === st ? '#2563eb' : '#f1f5f9',
                color: statusFilter === st ? '#ffffff' : '#64748b',
              }}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Card List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[1, 2, 3].map((row) => (
            <div key={row} style={{ height: '92px', borderRadius: '12px', backgroundColor: '#f1f5f9' }} />
          ))}
        </div>
      ) : rules.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '32px' }}>⚙️</div>
          <div style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b', marginTop: '8px' }}>No rules configured</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {rules.map((rule) => (
            <div
              key={rule.id}
              id={rule.id ? `row-${rule.id}` : undefined}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                padding: '16px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '15px' }}>{rule.name}</div>
                  <span
                    style={{
                      display: 'inline-block',
                      marginTop: '4px',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 600,
                      backgroundColor: '#eff6ff',
                      color: '#1d4ed8',
                    }}
                  >
                    ⚡ {rule.trigger_topic}
                  </span>
                </div>
                <button
                  onClick={() => onToggleActive(rule)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    border: 'none',
                    fontSize: '11px',
                    fontWeight: 600,
                    backgroundColor: rule.is_active ? '#dcfce7' : '#f1f5f9',
                    color: rule.is_active ? '#15803d' : '#64748b',
                  }}
                >
                  {rule.is_active ? 'Active' : 'Off'}
                </button>
              </div>

              {/* Actions & Tags */}
              <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {rule.actions?.map((act, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: '#047857',
                      backgroundColor: '#ecfdf5',
                      padding: '2px 6px',
                      borderRadius: '4px',
                    }}
                  >
                    {act.output_topic}
                  </span>
                ))}
              </div>

              {/* Card Footer Actions */}
              <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
                <button
                  onClick={() => onViewLogs(rule.id)}
                  style={{ fontSize: '12px', color: '#64748b', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  View Logs
                </button>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => rule.id && onEditClick(rule.id)}
                    style={{ fontSize: '12px', color: '#2563eb', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDeleteClick(rule)}
                    style={{ fontSize: '12px', color: '#dc2626', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Mobile Sticky Bottom Add Button */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '12px 16px',
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          boxShadow: '0 -4px 12px rgba(0,0,0,0.05)',
        }}
      >
        <button
          onClick={onCreateClick}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: '#2563eb',
            border: 'none',
            borderRadius: '10px',
            color: '#ffffff',
            fontSize: '15px',
            fontWeight: 600,
          }}
        >
          + Create Automation Rule
        </button>
      </div>
    </div>
  );
};
