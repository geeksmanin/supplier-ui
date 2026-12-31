import React from 'react';
import { RuleExecutionLog } from '../types/rule';

interface RuleLogsMobileProps {
  logs: RuleExecutionLog[];
  loading: boolean;
  onBack: () => void;
}

export const RuleExecutionLogsMobile: React.FC<RuleLogsMobileProps> = ({ logs, loading, onBack }) => {
  return (
    <div style={{ padding: '16px', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <button
        onClick={onBack}
        style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '13px', fontWeight: 600, cursor: 'pointer', marginBottom: '8px', padding: 0 }}
      >
        ← Back
      </button>
      <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', margin: '0 0 16px 0' }}>Execution Audit Logs</h1>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[1, 2, 3].map((row) => (
            <div key={row} style={{ height: '64px', borderRadius: '10px', backgroundColor: '#f1f5f9' }} />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '30px', backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', color: '#64748b' }}>
          No logs found.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {logs.map((log) => (
            <div key={log.id} style={{ backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 700,
                    backgroundColor: log.status === 'OK' ? '#dcfce7' : '#fee2e2',
                    color: log.status === 'OK' ? '#15803d' : '#b91c1c',
                  }}
                >
                  {log.status}
                </span>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                  {new Date(log.executed_at).toLocaleTimeString()}
                </span>
              </div>
              <div style={{ marginTop: '8px', fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>
                Action: {log.output_topic}
              </div>
              <div style={{ marginTop: '4px', fontSize: '11px', color: '#64748b', fontFamily: 'monospace' }}>
                Event: {log.event_uuid}
              </div>
              {log.error && (
                <div style={{ marginTop: '6px', fontSize: '12px', color: '#dc2626' }}>{log.error}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
