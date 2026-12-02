import React, { useMemo, useState } from 'react';
import { Select } from '@geeksman/core-ui';
import { Search, ShieldAlert, Award, Calendar, Key, AlertTriangle, CheckCircle, XCircle, Copy, Check } from 'lucide-react';
import { SubscriptionsProps } from './Subscriptions';
import { styles } from './Subscriptions.desktop.styles';
import { statusThemes } from '../tokens';

export const SubscriptionsDesktop: React.FC<SubscriptionsProps> = ({
  subscriptions,
  loading,
  filterStatus,
  setFilterStatus,
  searchQuery,
  setSearchQuery,
}) => {
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);

  const getStatusTheme = (status: string) => {
    return statusThemes[status] || statusThemes.DEFAULT;
  };

  const statusOptions = [
    { label: 'All Statuses', value: '' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Expiring', value: 'EXPIRING' },
    { label: 'Expired', value: 'EXPIRED' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  // Calculate statistics
  const stats = useMemo(() => {
    const active = subscriptions.filter(s => s.status === 'ACTIVE').length;
    const expiring = subscriptions.filter(s => s.status === 'EXPIRING').length;
    const expired = subscriptions.filter(s => s.status === 'EXPIRED').length;
    return { active, expiring, expired, total: subscriptions.length };
  }, [subscriptions]);

  const handleCopyKey = (key: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(key);
    setCopiedKeyId(id);
    setTimeout(() => {
      setCopiedKeyId(null);
    }, 2000);
  };

  const getValidityProgress = (startDateStr: string, endDateStr: string) => {
    try {
      const start = new Date(startDateStr).getTime();
      const end = new Date(endDateStr).getTime();
      const now = Date.now();
      if (now >= end) return 0;
      if (now <= start) return 100;
      const total = end - start;
      const elapsed = now - start;
      const remainingPercent = Math.max(0, Math.min(100, 100 - (elapsed / total) * 100));
      return Math.round(remainingPercent);
    } catch {
      return 100;
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>My Subscriptions Directory</h1>
          <p style={styles.headerSubtitle}>
            Monitor active product licenses, subscription credentials, and expiration key statuses.
          </p>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div style={styles.statsGrid}>
        {[
          { label: 'Total Licenses', count: stats.total, icon: Award, color: 'var(--primary)', bg: 'rgba(37, 99, 235, 0.08)' },
          { label: 'Active Licenses', count: stats.active, icon: CheckCircle, color: 'var(--secondary)', bg: 'rgba(22, 163, 74, 0.08)' },
          { label: 'Expiring Soon', count: stats.expiring, icon: AlertTriangle, color: 'var(--warning-bar)', bg: 'rgba(202, 138, 4, 0.08)' },
          { label: 'Expired Licenses', count: stats.expired, icon: XCircle, color: 'var(--warning)', bg: 'rgba(220, 38, 38, 0.08)' }
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} style={styles.statCard}>
              <div style={styles.statContent}>
                <span style={styles.statLabel}>{item.label}</span>
                <span style={styles.statValue}>{item.count}</span>
              </div>
              <div style={{ ...styles.statIconWrapper, backgroundColor: item.bg, color: item.color }}>
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters Bar */}
      <div style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search subscriptions by product name or license key..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.selectWrapper}>
          <Select
            options={statusOptions}
            value={filterStatus}
            onChange={(val) => setFilterStatus(Array.isArray(val) ? val[0] : val)}
            placeholder="Filter Status"
          />
        </div>
      </div>

      {/* Subscriptions Table */}
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh' }}>
          <div style={{ width: '36px', height: '36px', border: '3px solid var(--border)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      ) : subscriptions.length === 0 ? (
        <div style={styles.emptyState}>
          <ShieldAlert size={48} style={{ margin: '0 auto 1rem', color: 'var(--text-muted)' }} />
          <h3 style={{ margin: 0, fontWeight: 900, color: 'var(--text-main)' }}>No Subscriptions Found</h3>
          <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>No subscriptions match the selected filter criteria.</p>
        </div>
      ) : (
        <div style={styles.tableCard}>
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeaderRow}>
                  <th style={styles.tableTh}>Subscription Product</th>
                  <th style={styles.tableTh}>License Credentials</th>
                  <th style={styles.tableTh}>Status</th>
                  <th style={styles.tableTh}>Validity</th>
                  <th style={styles.tableTh}>Start Date</th>
                  <th style={styles.tableTh}>Expires On</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((sub) => {
                  const subTheme = getStatusTheme(sub.status);
                  const remainingDaysPercent = getValidityProgress(sub.start_date, sub.end_date);
                  const isCopied = copiedKeyId === String(sub.id);

                  return (
                    <tr 
                      id={sub.id ? `row-${sub.id}` : undefined}
                      key={sub.id} 
                      style={styles.tableRow}
                    >
                      {/* Product details */}
                      <td style={styles.tableCell}>
                        <div style={styles.productCell}>
                          <div style={styles.productIcon}>
                            <Award size={18} />
                          </div>
                          <span style={styles.productName}>{sub.subscription_name}</span>
                        </div>
                      </td>

                      {/* License number with copy feature */}
                      <td style={styles.tableCell}>
                        <div style={styles.licenseBadge}>
                          <div style={styles.licenseText}>
                            <Key size={13} style={{ color: 'var(--text-muted)' }} />
                            <span>{sub.license_number}</span>
                          </div>
                          <button
                            onClick={(e) => handleCopyKey(sub.license_number, String(sub.id), e)}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: '2px',
                              borderRadius: '4px',
                              color: isCopied ? 'var(--secondary)' : 'var(--text-muted)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            {isCopied ? <Check size={13} strokeWidth={3} /> : <Copy size={13} />}
                          </button>
                        </div>
                      </td>

                      {/* Pulse Status indicator Tag */}
                      <td style={styles.tableCell}>
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '8px',
                          backgroundColor: subTheme.bg,
                          color: subTheme.color,
                          fontSize: '0.7rem',
                          fontWeight: 900,
                          border: subTheme.border
                        }}>
                          <span style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            backgroundColor: subTheme.dotColor,
                            display: 'inline-block'
                          }} />
                          {sub.status}
                        </div>
                      </td>

                      {/* Validity remaining percentage & progress bar */}
                      <td style={{ ...styles.tableCell, width: '160px' }}>
                        {sub.status !== 'EXPIRED' ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span style={{ fontSize: '0.72rem', fontWeight: 850, color: 'var(--text-muted)' }}>{remainingDaysPercent}% remaining</span>
                            <div style={{ width: '100%', height: '5px', backgroundColor: 'var(--border)', borderRadius: '9999px', overflow: 'hidden' }}>
                              <div style={{
                                width: `${remainingDaysPercent}%`,
                                height: '100%',
                                backgroundColor: subTheme.barColor,
                                borderRadius: '9999px'
                              }} />
                            </div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--warning)' }}>Expired</span>
                        )}
                      </td>

                      {/* Start Date */}
                      <td style={{ ...styles.tableCell, color: 'var(--text-dark)', fontSize: '0.85rem', fontWeight: 700 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                          <span>{new Date(sub.start_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        </div>
                      </td>

                      {/* Expires On */}
                      <td style={{ ...styles.tableCell, color: 'var(--text-dark)', fontSize: '0.85rem', fontWeight: 700 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                          <span>{new Date(sub.end_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
