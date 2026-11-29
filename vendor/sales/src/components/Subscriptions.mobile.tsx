import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Select, TableRowActions } from '@geeksman/core-ui';
import { RefreshCw, Search, ShieldAlert, Award, Calendar, Key, CheckCircle, AlertTriangle, XCircle, ChevronDown, ChevronRight, Ban, Users, User, UserCheck } from 'lucide-react';
import { SubscriptionsProps, SubscriptionAssignmentStatus } from './Subscriptions';
import { formatSubscriptionProductName } from '../utils/subscriptionPlan';

const isUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str || '');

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
}) => {
  const navigate = useNavigate();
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
          onClick={() => navigate('/subscriptions/new')}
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
          {parentSubscriptions.map((sub, idx) => {
            const hasAddons = addonMap[sub.id] && addonMap[sub.id].length > 0;
            const isExpanded = !!expandedIds[sub.id];
            const daysLeft = getDaysLeft(sub.end_date);
            
            let daysColor = '#16a34a';
            let daysBg = 'rgba(22, 163, 74, 0.1)';
            if (daysLeft <= 0 || sub.status === 'CANCELLED') {
              daysColor = '#dc2626';
              daysBg = 'rgba(220, 38, 38, 0.1)';
            } else if (daysLeft <= 30) {
              daysColor = '#ca8a04';
              daysBg = 'rgba(202, 138, 4, 0.1)';
            }

            return (
              <div 
                id={sub.id ? `row-${sub.id}` : undefined}
                key={sub.id} 
                style={{
                  backgroundColor: '#ffffff',
                  padding: '1rem',
                  borderRadius: '12px',
                  border: '1px solid #f1f5f9',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.01)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div 
                    onClick={() => {
                      if (handleView) handleView(sub);
                    }}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                  >
                    {/* Inline Serial Number Badge */}
                    <span style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      color: '#2563eb',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      flexShrink: 0
                    }}>
                      {idx + 1}
                    </span>
                    <Award size={16} style={{ color: '#2563eb', flexShrink: 0 }} />
                    <span style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.85rem' }}>{formatSubscriptionProductName(sub.subscription_name, sub)}</span>
                  </div>
                  <span style={{
                    padding: '2px 6px',
                    borderRadius: '9999px',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    ...getStatusStyle(sub.status)
                  }}>
                    {sub.status}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#475569', fontFamily: 'monospace', fontSize: '0.78rem', fontWeight: 700 }}>
                  <Key size={12} style={{ color: '#94a3b8' }} />
                  <span>{sub.license_number}</span>
                </div>

                {/* Assignment Badges */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.1rem' }}>
                  {sub.assigned_team_name && (
                    <span style={{ fontSize: '0.7rem', color: '#4338ca', backgroundColor: '#eef2ff', border: '1px solid #c7d2fe', padding: '1px 6px', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: '3px', fontWeight: 600 }}>
                      <Users size={10} />
                      {sub.assigned_team_name}
                    </span>
                  )}
                  {sub.assigned_staff_name && (
                    <span style={{ fontSize: '0.7rem', color: '#0369a1', backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', padding: '1px 6px', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: '3px', fontWeight: 600 }}>
                      <User size={10} />
                      {sub.assigned_staff_name}
                    </span>
                  )}
                  {!sub.assigned_team_name && !sub.assigned_staff_name && (
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem', marginTop: '0.25rem', fontSize: '0.78rem', color: '#64748b' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8' }}>Customer / Organisation</span>
                    {(() => {
                      const matched = organisations?.find((o: any) => String(o.id) === String(sub.customer_id) || String(o.uuid) === String(sub.customer_id));
                      const orgName = sub.organisation_name || sub.customer_name || matched?.name || matched?.display_name;
                      if (orgName) {
                        return <span style={{ fontWeight: 700, color: '#2563eb' }}>{orgName}</span>;
                      }
                      return <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>;
                    })()}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8' }}>Expires On</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', justifyContent: 'flex-end', color: '#475569', fontWeight: 700 }}>
                      <Calendar size={12} style={{ color: '#94a3b8' }} />
                      <span>{new Date(sub.end_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
                  <span style={{
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    color: daysColor,
                    backgroundColor: daysBg
                  }}>
                    {sub.status === 'CANCELLED' ? 'Cancelled' : daysLeft <= 0 ? 'Expired' : `${daysLeft} days left`}
                  </span>

                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    {hasAddons && (
                      <button 
                        type="button" 
                        onClick={() => toggleExpand(sub.id)}
                        style={{
                          backgroundColor: '#f1f5f9',
                          border: '1px solid #e2e8f0',
                          borderRadius: '6px',
                          padding: '4px 8px',
                          fontSize: '0.75rem',
                          color: '#475569',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontWeight: 700
                        }}
                      >
                        {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                        Addons ({addonMap[sub.id].length})
                      </button>
                    )}
                    {handleAssign && sub.status !== 'CANCELLED' && (
                      <button
                        type="button"
                        onClick={() => handleAssign(sub)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          border: '1px solid #c7d2fe',
                          backgroundColor: '#eef2ff',
                          color: '#4f46e5',
                          fontSize: '0.725rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title="Assign Subscription"
                      >
                        <UserCheck size={12} />
                        Assign
                      </button>
                    )}
                    {handleRenew && sub.status !== 'CANCELLED' && (
                      <button
                        type="button"
                        onClick={() => handleRenew(sub)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          border: '1px solid #2563eb',
                          backgroundColor: '#eff6ff',
                          color: '#2563eb',
                          fontSize: '0.725rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <RefreshCw size={12} />
                        Renew
                      </button>
                    )}
                    {handleCancel && sub.status !== 'CANCELLED' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(sub.id)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          border: '1px solid #fecdd3',
                          backgroundColor: '#fff1f2',
                          color: '#e11d48',
                          fontSize: '0.725rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title="Cancel Subscription License"
                      >
                        <Ban size={12} />
                        Cancel
                      </button>
                    )}
                    <TableRowActions
                      onView={() => {
                        if (handleView) handleView(sub);
                        else navigate(`/subscriptions/${sub.id}/edit${window.location.search}`);
                      }}
                      onEdit={() => navigate(`/subscriptions/${sub.id}/edit${window.location.search}`)}
                      onDelete={handleDelete ? () => handleDelete(sub.id) : undefined}
                      viewTitle="View Subscription Details"
                      editTitle="Edit Subscription"
                      deleteTitle="Delete Subscription"
                    />
                  </div>
                </div>

                {/* Render Nested Addons for Mobile */}
                {isExpanded && hasAddons && (
                  <div style={{ backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '8px', marginTop: '0.5rem', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Addon Licenses</div>
                    {addonMap[sub.id].map(addon => {
                      const addonDays = getDaysLeft(addon.end_date);
                      return (
                        <div key={addon.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.25rem' }}>
                          <div>
                            <div style={{ fontWeight: 700, color: '#1e293b' }}>{formatSubscriptionProductName(addon.subscription_name, addon)}</div>
                            <div style={{ fontFamily: 'monospace', color: '#64748b', fontSize: '0.7rem' }}>{addon.license_number}</div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '0.65rem', padding: '1px 4px', borderRadius: '4px', marginRight: '4px', ...getStatusStyle(addon.status) }}>{addon.status}</span>
                            <span style={{ fontWeight: 700, color: addonDays <= 30 ? '#ca8a04' : '#16a34a' }}>{addon.status === 'CANCELLED' ? 'Canceled' : `${addonDays}d`}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )})}
        </div>
      )}
    </div>
  );
};
