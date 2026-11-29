import React, { useEffect, useState, useCallback } from 'react';
import { useMediaQuery, useRefreshOnVisible } from '@geeksman/core-ui';
import { useCRMAnalytics } from '../../hooks/useCRMAnalytics';
import { CRMAnalyticsDashboardDesktop } from './CRMAnalyticsDashboard.desktop';
import { CRMAnalyticsDashboardMobile } from './CRMAnalyticsDashboard.mobile';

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

export const CRMAnalyticsDashboard: React.FC = () => {
  const { fetchAnalytics, fetchObservatoryLogs } = useCRMAnalytics();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [logs, setLogs] = useState<ObservatoryLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState<boolean>(true);
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [analyticsData, logsData] = await Promise.all([
        fetchAnalytics(),
        fetchObservatoryLogs(25),
      ]);
      setAnalytics(analyticsData);
      setLogs(logsData);
    } catch (err: any) {
      console.error('Failed to load CRM dashboard data:', err);
      setError(err?.message || 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }, [fetchAnalytics, fetchObservatoryLogs]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      loadData();
    }, 10000);
    return () => clearInterval(interval);
  }, [isLive, loadData]);

  // Refresh data and dropdowns when the browser tab regains visibility.
  // User-entered filters and form state are never touched here.
  useRefreshOnVisible(() => {
    loadData();
  });
  if (loading && !analytics) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <p style={styles.loadingText}>Initializing Analytics Observatory...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div style={styles.errorContainer}>
        <h3 style={styles.errorTitle}>Observatory Connection Failed</h3>
        <p style={styles.errorText}>{error || 'Failed to load analytics'}</p>
        <button onClick={loadData} style={styles.retryButton}>Reconnect</button>
      </div>
    );
  }

  const handleToggleLive = () => {
    setIsLive((prev) => !prev);
  };

  return isDesktop ? (
    <CRMAnalyticsDashboardDesktop
      analytics={analytics}
      logs={logs}
      isLive={isLive}
      onToggleLive={handleToggleLive}
      onRefresh={loadData}
    />
  ) : (
    <CRMAnalyticsDashboardMobile
      analytics={analytics}
      logs={logs}
      isLive={isLive}
      onToggleLive={handleToggleLive}
      onRefresh={loadData}
    />
  );
};

const styles: Record<string, React.CSSProperties> = {
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#0f172a',
    fontFamily: '"Outfit", "Inter", sans-serif',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '3px solid #1e293b',
    borderTop: '3px solid #38bdf8',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    color: '#94a3b8',
    marginTop: '1rem',
    fontSize: '0.95rem',
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#0f172a',
    fontFamily: '"Outfit", "Inter", sans-serif',
    padding: '2rem',
    textAlign: 'center',
  },
  errorTitle: {
    color: '#f87171',
    fontSize: '1.5rem',
    fontWeight: 700,
    marginBottom: '0.5rem',
  },
  errorText: {
    color: '#94a3b8',
    marginBottom: '1.5rem',
    maxWidth: '400px',
  },
  retryButton: {
    backgroundColor: '#ef4444',
    color: '#ffffff',
    border: 'none',
    padding: '0.6rem 1.2rem',
    borderRadius: '8px',
    fontWeight: 600,
    cursor: 'pointer',
  },
};
