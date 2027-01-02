import React, { useMemo } from 'react';
import { Button, DataListMobile, Select } from '@geeksman/core-ui';
import { SubscriptionsProps, SubscriptionAssignmentStatus, Subscription } from './Subscriptions.types';
import { formatSubscriptionProductName } from '../utils/subscriptionPlan';

export const SubscriptionsMobile: React.FC<SubscriptionsProps> = ({
  subscriptions,
  loading,
  filterStatus,
  setFilterStatus,
  assignmentStatus,
  setAssignmentStatus,
  searchQuery,
  setSearchQuery,
  pageSize,
  setPageSize,
  currentPage,
  total,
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
  const getDaysLeft = (endDateStr: string) => {
    const end = new Date(endDateStr);
    const today = new Date();
    end.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return { label: 'ACTIVE', color: 'var(--color-success)', bg: 'var(--color-success-bg, rgba(22, 163, 74, 0.1))' };
      case 'EXPIRING':
        return { label: 'EXPIRING', color: 'var(--color-warning)', bg: 'var(--color-warning-bg, rgba(202, 138, 4, 0.1))' };
      case 'EXPIRED':
        return { label: 'EXPIRED', color: 'var(--color-error)', bg: 'var(--color-error-bg, rgba(220, 38, 38, 0.1))' };
      case 'CANCELLED':
        return { label: 'CANCELLED', color: 'var(--color-text-secondary)', bg: 'var(--color-bg-subtle)' };
      default:
        return { label: status || 'UNKNOWN', color: 'var(--color-text-secondary)', bg: 'var(--color-bg-subtle)' };
    }
  };

  const assignmentOptions = [
    { label: 'All Subscriptions', value: SubscriptionAssignmentStatus.All },
    { label: 'Assigned to My Team(s)', value: SubscriptionAssignmentStatus.AssignedToMyTeam },
    { label: 'Assigned to Me', value: SubscriptionAssignmentStatus.AssignedToMe },
    { label: 'Unassigned', value: SubscriptionAssignmentStatus.Unassigned },
  ];

  const parentSubscriptions = useMemo(
    () => subscriptions.filter((s) => !s.parent_subscription_id),
    [subscriptions],
  );

  const addonMap = useMemo(() => {
    const map: Record<string, Subscription[]> = {};
    subscriptions.forEach((s) => {
      if (s.parent_subscription_id) {
        if (!map[s.parent_subscription_id]) {
          map[s.parent_subscription_id] = [];
        }
        map[s.parent_subscription_id].push(s);
      }
    });
    return map;
  }, [subscriptions]);

  const getOrgName = (sub: Subscription) => {
    const matched = organisations?.find(
      (o: { id?: string | number; uuid?: string; name?: string; display_name?: string }) =>
        String(o.id) === String(sub.customer_id) || String(o.uuid) === String(sub.customer_id),
    );
    return sub.organisation_name || sub.customer_name || matched?.name || matched?.display_name || 'Unassigned Customer';
  };

  return (
    <div style={{ width: '100%', padding: 0 }}>
      <DataListMobile<Subscription>
        items={parentSubscriptions}
        loading={loading}
        searchPlaceholder="Search name, license or customer..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onCreate={() => onNavigate?.('/subscriptions/new')}
        createButtonLabel="+ Subscription"
        keyExtractor={(s) => s.id}
        filterOptions={[
          { label: 'All', value: '' },
          { label: 'Active', value: 'ACTIVE' },
          { label: 'Expiring', value: 'EXPIRING' },
          { label: 'Expired', value: 'EXPIRED' },
          { label: 'Cancelled', value: 'CANCELLED' },
        ]}
        selectedFilter={filterStatus}
        onFilterChange={setFilterStatus}
        customFiltersContent={
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.3rem' }}>
                Assignment
              </label>
              <Select
                options={assignmentOptions}
                value={assignmentStatus}
                onChange={(val) => setAssignmentStatus(Array.isArray(val) ? val[0] : val)}
                placeholder="Assignment"
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button variant="secondary" onClick={() => { void fetchSubscriptions(); }}>
                Refresh
              </Button>
              <Button variant="secondary" onClick={() => { void handleTriggerExpiryCheck(); }}>
                Scan Expiry
              </Button>
            </div>
          </div>
        }
        cardProps={(sub) => {
          const orgName = getOrgName(sub);
          const daysLeft = getDaysLeft(sub.end_date);
          const addons = addonMap[sub.id] || [];
          const daysText =
            sub.status === 'CANCELLED'
              ? 'Cancelled'
              : daysLeft <= 0
              ? 'Expired'
              : `${daysLeft}d left`;
          return {
            title: formatSubscriptionProductName(sub.subscription_name),
            subtitle: [orgName, sub.license_number ? `#${sub.license_number}` : '', addons.length > 0 ? `+${addons.length} add-ons` : '']
              .filter(Boolean)
              .join(' • '),
            footerLeft: sub.end_date ? new Date(sub.end_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) : undefined,
            footerRight: daysText,
            badge: getStatusBadge(sub.status),
          };
        }}
        detailConfig={(sub) => {
          const orgName = getOrgName(sub);
          const daysLeft = getDaysLeft(sub.end_date);
          const addons = addonMap[sub.id] || [];
          const assignedTo = [sub.assigned_team_name, sub.assigned_staff_name].filter(Boolean).join(' / ') || 'Unassigned';

          const actions: Array<{
            label: string;
            onClick: () => void;
            variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
          }> = [];
          if (handleView) {
            actions.push({ label: 'View', onClick: () => handleView(sub), variant: 'primary' });
          }
          if (onNavigate) {
            actions.push({ label: 'Edit', onClick: () => onNavigate(`/subscriptions/${sub.id}/edit${window.location.search}`), variant: 'secondary' });
          }
          if (handleAssign) {
            actions.push({ label: 'Assign', onClick: () => handleAssign(sub), variant: 'secondary' });
          }
          if (handleRenew) {
            actions.push({ label: 'Renew', onClick: () => handleRenew(sub), variant: 'secondary' });
          }
          if (handleCancel && sub.status !== 'CANCELLED') {
            actions.push({ label: 'Cancel', onClick: () => { void handleCancel(sub.id); }, variant: 'danger' });
          }
          actions.push({ label: 'Delete', onClick: () => { void handleDelete(sub.id); }, variant: 'danger' });

          return {
            title: formatSubscriptionProductName(sub.subscription_name),
            subtitle: `${orgName} • ${sub.license_number || 'No License #'}`,
            sections: [
              {
                title: 'Subscription Details',
                properties: [
                  { label: 'Status', value: sub.status },
                  { label: 'License #', value: sub.license_number || '—' },
                  { label: 'Customer', value: orgName },
                  { label: 'Assigned To', value: assignedTo },
                  { label: 'Expires On', value: sub.end_date ? new Date(sub.end_date).toLocaleDateString('en-IN') : '—' },
                  { label: 'Days Remaining', value: sub.status === 'CANCELLED' ? 'Cancelled' : daysLeft <= 0 ? 'Expired' : `${daysLeft} days` },
                  ...(addons.length > 0 ? [{ label: 'Add-ons', value: `${addons.length} linked add-on(s)` }] : []),
                ],
              },
            ],
            actions,
          };
        }}
        pagination={
          total
            ? {
                currentPage: currentPage || 1,
                totalCount: total,
                hasMore: parentSubscriptions.length < total,
                onLoadMore: () => setPageSize((pageSize || parentSubscriptions.length || 10) + 20),
              }
            : undefined
        }
      />
    </div>
  );
};
