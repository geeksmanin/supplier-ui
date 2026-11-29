import React from 'react';

import { styles } from './CRMAnalyticsDashboard.mobile.styles';
interface LeadMetrics {
  total_leads: number;
  active_leads: number;
  converted_leads: number;
  conversion_rate: number;
  status_breakdown: Record<string, number>;
}

interface TaskMetrics {
  total_tasks: number;
  pending_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
}

interface TicketMetrics {
  total_tickets: number;
  open_tickets: number;
  closed_tickets: number;
  sla_breached: number;
  sla_compliant: number;
}

interface CommunicationMetrics {
  total_logs: number;
  type_breakdown: Record<string, number>;
}

interface AnalyticsData {
  leads: LeadMetrics;
  tasks: TaskMetrics;
  tickets: TicketMetrics;
  communications: CommunicationMetrics;
}

interface ObservatoryLog {
  id: string;
  customer_id: string;
  type: string;
  message: string;
  created_at: string;
}

interface CRMAnalyticsDashboardMobileProps {
  analytics: AnalyticsData;
  logs: ObservatoryLog[];
  isLive: boolean;
  onToggleLive: () => void;
  onRefresh: () => void;
}

export const CRMAnalyticsDashboardMobile: React.FC<CRMAnalyticsDashboardMobileProps> = ({
  analytics,
  logs,
  isLive,
  onToggleLive,
  onRefresh,
}) => {
  const leads = analytics.leads;
  const tasks = analytics.tasks;
  const tickets = analytics.tickets;
  const communications = analytics.communications;

  return (
    <div style={styles.dashboard}>
      <header style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button onClick={onRefresh} style={styles.refreshButton}>
          Refresh
        </button>
      </header>

      {/* Live Indicator Switch */}
      <div style={styles.liveIndicatorRow}>
        <div style={styles.liveIndicator}>
          <span style={{
            ...styles.liveDot,
            backgroundColor: isLive ? '#10b981' : '#94a3b8',
            boxShadow: isLive ? '0 0 8px #10b981' : 'none'
          }} />
          <span style={styles.liveText}>{isLive ? 'LIVE TELEMETRY' : 'PAUSED'}</span>
        </div>
        <button onClick={onToggleLive} style={styles.toggleBtn}>
          {isLive ? 'Pause Stream' : 'Resume Stream'}
        </button>
      </div>

      {/* Stacked Cards */}
      <div style={styles.stack}>
        {/* Leads */}
        <div style={{ ...styles.card, borderLeft: '4px solid #3b82f6' }}>
          <h2 style={styles.cardTitle}>Lead Pipeline</h2>
          <div style={styles.metricRow}>
            <div style={styles.metricItem}>
              <span style={styles.metricVal}>{leads.total_leads || 0}</span>
              <span style={styles.metricLabel}>Total</span>
            </div>
            <div style={styles.metricItem}>
              <span style={styles.metricVal}>{leads.active_leads || 0}</span>
              <span style={styles.metricLabel}>Active</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: '#10b981' }}>{leads.converted_leads || 0}</span>
              <span style={styles.metricLabel}>Converted</span>
            </div>
          </div>
          <div style={styles.progressSection}>
            <div style={styles.progressHeader}>
              <span>Conversion Rate</span>
              <span style={{ fontWeight: 600, color: '#10b981' }}>{(leads.conversion_rate || 0).toFixed(1)}%</span>
            </div>
            <div style={styles.progressBarBg}>
              <div style={{ ...styles.progressBarFill, width: `${Math.min(leads.conversion_rate || 0, 100)}%`, backgroundColor: '#10b981' }} />
            </div>
          </div>
        </div>

        {/* Tasks */}
        <div style={{ ...styles.card, borderLeft: '4px solid #8b5cf6' }}>
          <h2 style={styles.cardTitle}>Tasks</h2>
          <div style={styles.metricRow}>
            <div style={styles.metricItem}>
              <span style={styles.metricVal}>{tasks.total_tasks || 0}</span>
              <span style={styles.metricLabel}>Total</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: '#f59e0b' }}>{tasks.pending_tasks || 0}</span>
              <span style={styles.metricLabel}>Pending</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: '#ef4444' }}>{tasks.overdue_tasks || 0}</span>
              <span style={styles.metricLabel}>Overdue</span>
            </div>
          </div>
        </div>

        {/* Support Tickets */}
        <div style={{ ...styles.card, borderLeft: '4px solid #ec4899' }}>
          <h2 style={styles.cardTitle}>Support Tickets & SLA</h2>
          <div style={styles.metricRow}>
            <div style={styles.metricItem}>
              <span style={styles.metricVal}>{tickets.total_tickets || 0}</span>
              <span style={styles.metricLabel}>Total</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: '#ec4899' }}>{tickets.open_tickets || 0}</span>
              <span style={styles.metricLabel}>Open</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: '#ef4444' }}>{tickets.sla_breached || 0}</span>
              <span style={styles.metricLabel}>Breached</span>
            </div>
          </div>
          <div style={styles.progressSection}>
            <div style={styles.progressHeader}>
              <span>SLA Compliance</span>
              <span style={{ fontWeight: 600, color: '#10b981' }}>
                {tickets.total_tickets ? ((tickets.sla_compliant / tickets.total_tickets) * 100).toFixed(1) : 100}%
              </span>
            </div>
            <div style={styles.progressBarBg}>
              <div style={{
                ...styles.progressBarFill,
                width: `${tickets.total_tickets ? (tickets.sla_compliant / tickets.total_tickets) * 100 : 100}%`,
                backgroundColor: '#10b981'
              }} />
            </div>
          </div>
        </div>

        {/* Interaction Metrics */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Interaction Analytics</h2>
          <div style={styles.commsTotalCard}>
            <span style={styles.commsTotalVal}>{communications.total_logs || 0}</span>
            <span style={styles.commsTotalLabel}>Total Interactions Registered</span>
          </div>
          <div style={styles.commsBreakdown}>
            {Object.entries(communications.type_breakdown || {}).map(([type, count]) => (
              <div key={type} style={styles.breakdownRow}>
                <span style={styles.breakdownLabel}>{type}</span>
                <div style={styles.breakdownBarContainer}>
                  <div style={{
                    ...styles.breakdownBar,
                    width: `${communications.total_logs ? (count / communications.total_logs) * 100 : 0}%`,
                    backgroundColor: type === 'System' ? '#10b981' : type === 'Email' ? '#3b82f6' : type === 'Call' ? '#8b5cf6' : '#f59e0b'
                  }} />
                </div>
                <span style={styles.breakdownVal}>{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Observatory Event Logs */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Observatory Event Logs</h2>
          <div style={styles.logTimeline}>
            {logs.length === 0 ? (
              <div style={styles.noLogs}>No system events recorded yet.</div>
            ) : (
              logs.map((log) => (
                <div key={log.id} style={styles.logItem}>
                  <div style={styles.logMeta}>
                    <span style={styles.logTime}>{new Date(log.created_at).toLocaleTimeString()}</span>
                    <span style={styles.logBadge}>SYSTEM</span>
                  </div>
                  <p style={styles.logMessage}>{log.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

