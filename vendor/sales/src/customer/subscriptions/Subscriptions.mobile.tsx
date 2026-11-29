import React, { useMemo, useState } from 'react';
import { Search, ShieldAlert, Award, Calendar, Key, CheckCircle, AlertTriangle, XCircle, ChevronDown, Copy, Check } from 'lucide-react';
import { SubscriptionsProps } from './Subscriptions';
import { styles } from './Subscriptions.mobile.styles';
import { statusThemes } from '../tokens';

export const SubscriptionsMobile: React.FC<SubscriptionsProps> = ({
  subscriptions,
  loading,
  filterStatus,
  setFilterStatus,
  searchQuery,
  setSearchQuery,
}) => {
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsStatusDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
      {/* Stats Widgets for Mobile */}
      <div style={styles.statsGrid}>
        {[
          { label: 'Total', count: stats.total, icon: Award, color: 'var(--primary)', bg: 'rgba(37, 99, 235, 0.05)' },
          { label: 'Active', count: stats.active, icon: CheckCircle, color: 'var(--secondary)', bg: 'rgba(22, 163, 74, 0.05)' },
          { label: 'Expiring', count: stats.expiring, icon: AlertTriangle, color: 'var(--warning-bar)', bg: 'rgba(202, 138, 4, 0.05)' },
          { label: 'Expired', count: stats.expired, icon: XCircle, color: 'var(--warning)', bg: 'rgba(220, 38, 38, 0.05)' }
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} style={styles.statCard}>
              <div style={styles.statContent}>
                <span style={styles.statLabel}>{item.label}</span>
                <span style={styles.statValue}>{item.count}</span>
              </div>
              <div style={{ ...styles.statIconWrapper, backgroundColor: item.bg, color: item.color }}>
                <Icon size={18} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={styles.filtersContainer} ref={dropdownRef}>
        {/* Search */}
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search subscriptions or key..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        {/* Status Filter */}
        <div style={{ position: 'relative', width: '100%' }}>
          <div 
            onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
            style={styles.selectTrigger}
          >
            <span>{statusOptions.find(o => o.value === filterStatus)?.label || 'Filter Status'}</span>
            <ChevronDown size={16} style={{ transform: isStatusDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease', color: 'var(--text-muted)' }} />
          </div>
          {isStatusDropdownOpen && (
            <div style={styles.dropdownMenu}>
              {statusOptions.map((opt) => {
                const isSelected = opt.value === filterStatus;
                return (
                  <div
                    key={opt.value}
                    onClick={() => {
                      setFilterStatus(opt.value);
                      setIsStatusDropdownOpen(false);
                    }}
                    style={{
                      padding: '0.65rem 1rem',
                      fontSize: '0.88rem',
                      fontWeight: isSelected ? 800 : 600,
                      color: isSelected ? 'var(--primary)' : 'var(--text-dark)',
                      backgroundColor: isSelected ? 'rgba(37, 99, 235, 0.05)' : 'transparent',
                      cursor: 'pointer'
                    }}
                  >
                    {opt.label}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Card List */}
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '30vh' }}>
          <div style={{ width: '28px', height: '28px', border: '3px solid var(--border)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      ) : subscriptions.length === 0 ? (
        <div style={styles.emptyState}>
          <ShieldAlert size={36} style={{ margin: '0 auto 0.75rem', color: 'var(--text-muted)' }} />
          <h3 style={styles.emptyTitle}>No Subscriptions Found</h3>
          <p style={styles.emptySubtitle}>No subscriptions match the selected criteria.</p>
        </div>
      ) : (
        <div style={styles.cardsList}>
          {subscriptions.map((sub) => {
            const subTheme = getStatusTheme(sub.status);
            const remainingDaysPercent = getValidityProgress(sub.start_date, sub.end_date);
            const isCopied = copiedKeyId === String(sub.id);

            return (
              <div 
                id={sub.id ? `row-${sub.id}` : undefined}
                key={sub.id} 
                style={{
                  backgroundColor: 'var(--bg-card)',
                  padding: '1.25rem',
                  borderRadius: '20px',
                  border: subTheme.border,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Colored Accent Strip */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  bottom: 0,
                  width: '4px',
                  backgroundColor: subTheme.barColor
                }} />

                {/* Card Title & Status Badge */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingLeft: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(37, 99, 235, 0.05)',
                      color: 'var(--primary)'
                    }}>
                      <Award size={16} />
                    </div>
                    <span style={{ fontWeight: 900, color: 'var(--text-main)', fontSize: '0.925rem', letterSpacing: '-0.01em' }}>{sub.subscription_name}</span>
                  </div>
                  
                  {/* Pulse Status Indicator Tag */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '8px',
                    backgroundColor: subTheme.bg,
                    color: subTheme.color,
                    fontSize: '0.68rem',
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
                </div>

                {/* Monospace Copyable License Number Box */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: 'var(--bg-main)',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  marginLeft: '4px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-dark)', fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 800 }}>
                    <Key size={13} style={{ color: 'var(--text-muted)' }} />
                    <span>{sub.license_number}</span>
                  </div>
                  <button
                    onClick={(e) => handleCopyKey(sub.license_number, String(sub.id), e)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '4px',
                      borderRadius: '6px',
                      color: isCopied ? 'var(--secondary)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isCopied ? 'var(--success-bg)' : 'transparent',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {isCopied ? <Check size={14} strokeWidth={3} /> : <Copy size={14} />}
                  </button>
                </div>

                {/* Validity Remaining Progress Bar */}
                {sub.status !== 'EXPIRED' && (
                  <div style={{ paddingLeft: '4px', marginTop: '0.25rem', marginBottom: '0.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.02em' }}>
                      <span>Validity Remaining</span>
                      <span style={{ color: subTheme.color }}>{remainingDaysPercent}%</span>
                    </div>
                    <div style={{ width: '100%', height: '5px', backgroundColor: 'var(--border)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{
                        width: `${remainingDaysPercent}%`,
                        height: '100%',
                        backgroundColor: subTheme.barColor,
                        borderRadius: '9999px',
                        transition: 'width 0.5s cubic-bezier(0.25, 0.1, 0.25, 1)'
                      }} />
                    </div>
                  </div>
                )}

                {/* Timeline dates section */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '1px dashed var(--border-subtle)',
                  paddingTop: '0.65rem',
                  marginTop: '0.25rem',
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                  paddingLeft: '4px'
                }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.62rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.02em', marginBottom: '2px' }}>Start Date</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-dark)', fontWeight: 700 }}>
                      <Calendar size={12} style={{ color: 'var(--text-muted)' }} />
                      <span>{new Date(sub.start_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ display: 'block', fontSize: '0.62rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.02em', marginBottom: '2px' }}>Expires On</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', justifyContent: 'flex-end', color: 'var(--text-dark)', fontWeight: 700 }}>
                      <Calendar size={12} style={{ color: 'var(--text-muted)' }} />
                      <span>{new Date(sub.end_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
