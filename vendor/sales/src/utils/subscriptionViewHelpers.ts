import React from 'react';
import { formatSubscriptionProductName, getSubscriptionProvisioningNotes } from './subscriptionPlan';

export const STATUS_BADGE_STYLES: Record<string, React.CSSProperties> = {
  ACTIVE: { backgroundColor: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0' },
  EXPIRING: { backgroundColor: '#fffbeb', color: '#d97706', border: '1px solid #fde68a' },
  EXPIRED: { backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' },
  CANCELLED: { backgroundColor: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1' },
  DEFAULT: { backgroundColor: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0' },
};

export function getSubscriptionStatusBadgeStyle(status?: string): React.CSSProperties {
  return STATUS_BADGE_STYLES[status || ''] || STATUS_BADGE_STYLES.DEFAULT;
}

export function formatSubscriptionDate(dateStr?: string): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function computeSubscriptionViewData(
  subscription: any,
  organisations: any[],
  teams: any[],
  staffList: any[]
) {
  const matchedOrg = subscription?.customer_id
    ? (organisations || []).find(
        (o: any) =>
          String(o.id) === String(subscription.customer_id) ||
          String(o.customer_id) === String(subscription.customer_id) ||
          String(o.uuid) === String(subscription.customer_id)
      )
    : null;

  const matchedCompetitor = subscription?.competitor_id
    ? (organisations || []).find(
        (o: any) =>
          String(o.id) === String(subscription.competitor_id) ||
          String(o.uuid) === String(subscription.competitor_id) ||
          (subscription.competitor_id &&
            o.name &&
            String(o.name).toLowerCase() === String(subscription.competitor_id).toLowerCase())
      )
    : null;

  const matchedTeam = subscription?.assigned_team_id
    ? (teams || []).find((t: any) => String(t.id) === String(subscription.assigned_team_id))
    : null;

  const matchedStaff = subscription?.assigned_staff_id
    ? (staffList || []).find(
        (s: any) =>
          String(s.id) === String(subscription.assigned_staff_id) ||
          String(s.contact_id) === String(subscription.assigned_staff_id)
      )
    : null;

  let daysRemaining: number | null = null;
  if (subscription?.end_date) {
    const end = new Date(subscription.end_date);
    const today = new Date();
    end.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    daysRemaining = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  let progressPercent = 100;
  if (subscription?.start_date && subscription?.end_date) {
    const start = new Date(subscription.start_date).getTime();
    const end = new Date(subscription.end_date).getTime();
    const now = Date.now();
    if (now <= start) progressPercent = 0;
    else if (now >= end) progressPercent = 100;
    else progressPercent = Math.min(100, Math.max(0, Math.round(((now - start) / (end - start)) * 100)));
  }

  const displayName = formatSubscriptionProductName(subscription?.subscription_name, subscription);
  const customerName =
    subscription?.customer_name || matchedOrg?.name || matchedOrg?.display_name || 'Unassigned Customer';
  const competitorName =
    subscription?.competitor_name || matchedCompetitor?.name || matchedCompetitor?.display_name || '-';
  const teamName =
    subscription?.assigned_team_name || matchedTeam?.name || matchedTeam?.team_name || 'Unassigned Team';
  const staffName =
    subscription?.assigned_staff_name ||
    matchedStaff?.display_name ||
    (matchedStaff
      ? `${matchedStaff.first_name || ''} ${matchedStaff.last_name || ''}`.trim()
      : 'Unassigned Teammate');
  const salesPersonName = subscription?.sales_person_name || '-';
  const branchCode = subscription?.business_code || 'HQ';
  const competitorTargetId =
    matchedCompetitor?.id ||
    matchedCompetitor?.uuid ||
    (subscription?.competitor_id && !String(subscription.competitor_id).includes('-')
      ? subscription.competitor_id
      : undefined);
  const provisioningNotes = getSubscriptionProvisioningNotes(subscription);

  return {
    matchedOrg,
    matchedCompetitor,
    matchedTeam,
    matchedStaff,
    daysRemaining,
    progressPercent,
    statusBadgeStyle: getSubscriptionStatusBadgeStyle(subscription?.status),
    displayName,
    customerName,
    competitorName,
    teamName,
    staffName,
    salesPersonName,
    branchCode,
    competitorTargetId,
    provisioningNotes,
  };
}

