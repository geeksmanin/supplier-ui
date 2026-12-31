import React, { useMemo, useState } from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { RefreshCw, Search, ShieldAlert, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { SubscriptionsProps, SubscriptionAssignmentStatus } from './Subscriptions';
import { SubscriptionsMobileCard } from './SubscriptionsMobileCard';

export const SubscriptionsMobile: React.FC<SubscriptionsProps> = ({
  subscriptions,
  loading,
  filterStatus,
  setFilterStatus,
  assignmentStatus,
  setAssignmentStatus,
  searchQuery,
  setSearchQuery,
  handleTriggerExpiryCheck,
  handleDelete,
  handleCancel,
  handleRenew,
  handleAssign,
  handleView,
  fetchSubscriptions,
  organisations,
  onNavigate,
}) => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getDaysLeft = (endDateStr: string) => {
    const end = new Date(endDateStr);
    const today = new Date();
    end.setHours(0,0,0,0);
    today.setHours(0,0,0,0);
    const diffTime = end.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return { backgroundColor: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' };
      case 'EXPIRING':
        return { backgroundColor: 'rgba(202, 138, 4, 0.1)', color: '#ca8a04', border: '1px solid rgba(202, 138, 4, 0.2)' };
      case 'EXPIRED':
        return { backgroundColor: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', border: '1px solid rgba(220, 38, 38, 0.2)' };
      case 'CANCELLED':
        return { backgroundColor: 'rgba(100, 116, 139, 0.1)', color: '#64748b', border: '1px solid rgba(100, 116, 139, 0.2)' };
      default:
        return { backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' };
    }
  };

  const statusOptions = [
    { label: 'All Statuses', value: '' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Expiring', value: 'EXPIRING' },
    { label: 'Expired', value: 'EXPIRED' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  const assignmentOptions = [
    { label: 'All Subscriptions', value: SubscriptionAssignmentStatus.All },
    { label: 'Assigned to My Team(s)', value: SubscriptionAssignmentStatus.AssignedToMyTeam },
    { label: 'Assigned to Me', value: SubscriptionAssignmentStatus.AssignedToMe },
    { label: 'Unassigned', value: SubscriptionAssignmentStatus.Unassigned },
  ];

  const parentSubscriptions = useMemo(() => {
    return subscriptions.filter(s => !s.parent_subscription_id);
  }, [subscriptions]);

  const addonMap = useMemo(() => {
    const map: Record<string, typeof subscriptions> = {};
    subscriptions.forEach(s => {
      if (s.parent_subscription_id) {
        if (!map[s.parent_subscription_id]) {
          map[s.parent_subscription_id] = [];
        }
        map[s.parent_subscription_id].push(s);
      }
    });
    return map;
  }, [subscriptions]);

  // Calculate statistics
  const stats = useMemo(() => {
    const active = subscriptions.filter(s => s.status === 'ACTIVE').length;
    const expiring = subscriptions.filter(s => s.status === 'EXPIRING').length;
    const expired = subscriptions.filter(s => s.status === 'EXPIRED').length;
    return { active, expiring, expired, total: subscriptions.length };
  }, [subscriptions]);

  return (
    <div style={{ padding: '0.75rem', fontFamily: '"Outfit", "Inter", sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh', boxSizing: 'border-box' }}>

      {/* Action button */}
      <div style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <Button
          onClick={() => onNavigate?.('/subscriptions/new')}
          variant="primary"
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
            fontWeight: 800,
            padding: '0.65rem'
          }}
        >
          + Add Subscription
        </Button>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <Button
            onClick={fetchSubscriptions}
            variant="secondary"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              backgroundColor: '#ffffff',
              border: '1.5px solid #e2e8f0',
              color: '#334155',
              fontWeight: 800,
              padding: '0.65rem'
            }}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </Button>
          <Button
            onClick={handleTriggerExpiryCheck}
            variant="secondary"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              backgroundColor: '#ffffff',
              border: '1.5px solid #e2e8f0',
              color: '#334155',
              fontWeight: 800,
              padding: '0.65rem'
            }}
          >
            Scan Expiry
          </Button>
        </div>
      </div>

      {/* Stats Widgets for Mobile */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
        {[
          { label: 'Active', count: stats.active, icon: CheckCircle, color: '#16a34a', bg: 'rgba(22, 163, 74, 0.05)' },
          { label: 'Expiring', count: stats.expiring, icon: AlertTriangle, color: '#ca8a04', bg: 'rgba(202, 138, 4, 0.05)' },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} style={{
              backgroundColor: '#ffffff',
              padding: '1rem',
              borderRadius: '12px',
              border: '1px solid #f1f5f9',
              boxShadow: '0 2px 4px rgba(0,0,0,0.01)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase' }}>{item.label}</span>
                <span style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0f172a' }}>{item.count}</span>
              </div>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: item.bg,
                color: item.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Icon size={18} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
        {/* Search */}
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search name, license or customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.65rem 0.65rem 0.65rem 2.5rem',
              borderRadius: '10px',
              border: '1.5px solid #cbd5e1',
              fontSize: '0.88rem',
              outline: 'none',
              backgroundColor: '#fff',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Status and Assignment Filters */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <Select
            options={statusOptions}
            value={filterStatus}
            onChange={(val) => setFilterStatus(Array.isArray(val) ? val[0] : val)}
            placeholder="Filter Status"
          />
          <Select
            options={assignmentOptions}
            value={assignmentStatus}
            onChange={(val) => setAssignmentStatus(Array.isArray(val) ? val[0] : val)}
            placeholder="Assignment"
          />
        </div>
      </div>

      {/* Mobile DataList with Zero-Flicker Pagination */}
      {loading && subscriptions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
          <RefreshCw size={24} style={{ margin: '0 auto 0.5rem', animation: 'spin 1s linear infinite' }} />
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          Loading Subscriptions...
        </div>
      ) : subscriptions.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '4rem 1rem',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          color: '#64748b'
        }}>
          <ShieldAlert size={36} style={{ margin: '0 auto 0.75rem', color: '#94a3b8' }} />
          <h3 style={{ margin: 0, fontWeight: 900, color: '#0f172a', fontSize: '1rem' }}>No Subscriptions Found</h3>
          <p style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>No subscriptions match the selected criteria.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {parentSubscriptions.map((sub, idx) => (
            <SubscriptionsMobileCard
              key={sub.id}
              sub={sub}
              idx={idx}
              addons={addonMap[sub.id] || []}
              isExpanded={!!expandedIds[sub.id]}
              onToggleExpand={toggleExpand}
              getDaysLeft={getDaysLeft}
              getStatusStyle={getStatusStyle}
              organisations={organisations}
              handleAssign={handleAssign}
              handleRenew={handleRenew}
              handleCancel={handleCancel}
              handleView={handleView}
              handleDelete={handleDelete}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
};
