import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter } from 'lucide-react';
import { Select, DataTable, Column, useBranch } from '@geeksman/core-ui';
import { Ticket, TicketSortOption, FilterTab } from './types';

interface TicketListDesktopProps {
  tickets: Ticket[];
  filteredTickets: Ticket[];
  sortBy: TicketSortOption;
  setSortBy: (sort: TicketSortOption) => void;
  selectedTicket: Ticket | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: string;
  setStatusFilter: (filter: string) => void;
  dateRangeFilter: string;
  setDateRangeFilter: (filter: string) => void;
  customStartDate: string;
  setCustomStartDate: (date: string) => void;
  customEndDate: string;
  setCustomEndDate: (date: string) => void;
  fetchTickets: (options?: { silent?: boolean }) => Promise<void>;
  fetchTicketDetails: (id: string) => Promise<void>;
  loading: boolean;
  ticketTypeFilter?: string;
  setTicketTypeFilter?: (val: string) => void;
  filterTabs?: FilterTab[];
  tabUnreadCounts?: Record<string, number>;
  tabTotalCounts?: Record<string, number>;
  notifications?: any[];
  ticketUnreadMap?: Record<string, number>;
  filterCustomerId: string;
  setFilterCustomerId: (id: string) => void;
  organisations: any[];
  showArchived: boolean;
  setShowArchived: (show: boolean) => void;
}

const getStatusBadgeStyle = (status: string): React.CSSProperties => {
  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '0.15rem 0.45rem',
    borderRadius: '6px',
    fontSize: '0.65rem',
    fontWeight: 700,
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
  };
  switch (status.toLowerCase()) {
    case 'open':
      return { ...base, backgroundColor: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' };
    case 'in_progress':
      return { ...base, backgroundColor: '#fef3c7', color: '#b45309', border: '1px solid #fde68a' };
    case 'resolved':
      return { ...base, backgroundColor: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' };
    case 'closed':
      return { ...base, backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' };
    case 'archived':
      return { ...base, backgroundColor: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1' };
    default:
      return { ...base, backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' };
  }
};

const formatWhatsAppDate = (dateStr?: string): string => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  // If it's midnight 00:00:00 (date-only timestamp), do not display anything on top-right
  // because the full date is already shown on the bottom line next to the reference ID.
  if (hours === 0 && minutes === 0 && seconds === 0) {
    return '';
  }
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

export const TicketListDesktop: React.FC<TicketListDesktopProps> = ({
  tickets,
  filteredTickets,
  sortBy,
  setSortBy,
  selectedTicket,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  ticketTypeFilter,
  setTicketTypeFilter,
  filterTabs,
  tabUnreadCounts,
  tabTotalCounts,
  dateRangeFilter,
  setDateRangeFilter,
  customStartDate,
  setCustomStartDate,
  customEndDate,
  setCustomEndDate,
  fetchTickets,
  fetchTicketDetails,
  loading,
  notifications,
  ticketUnreadMap,
  filterCustomerId,
  setFilterCustomerId,
  organisations,
  showArchived,
  setShowArchived,
}) => {
  const navigate = useNavigate();
  const { activeBranch, isMultiBranch } = useBranch();
  const [showFilters, setShowFilters] = useState<boolean>(false);

  // Status counts
  const counts = useMemo(() => {
    const open = tickets.filter(t => t.status?.toLowerCase() === 'open').length;
    const inProgress = tickets.filter(t => t.status?.toLowerCase() === 'in_progress').length;
    const resolved = tickets.filter(t => t.status?.toLowerCase() === 'resolved').length;
    const closed = tickets.filter(t => t.status?.toLowerCase() === 'closed').length;
    const archived = tickets.filter(t => t.status?.toLowerCase() === 'archived').length;
    const total = showArchived ? tickets.length : (open + inProgress + resolved + closed);
    return { total, open, inProgress, resolved, closed, archived };
  }, [tickets, showArchived]);

  const activeAdvancedFilterCount = useMemo(() => {
    let c = 0;
    if (filterCustomerId) c++;
    if (dateRangeFilter && dateRangeFilter !== 'ALL') c++;
    if (sortBy && sortBy !== 'CREATED_DESC') c++;
    if (showArchived) c++;
    return c;
  }, [filterCustomerId, dateRangeFilter, sortBy, showArchived]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('');
    setShowArchived(false);
    setDateRangeFilter('ALL');
    setFilterCustomerId('');
    setCustomStartDate('');
    setCustomEndDate('');
    setSortBy('CREATED_DESC');
  };

  const hasAnyFilter = Boolean(searchQuery || statusFilter || showArchived || (dateRangeFilter && dateRangeFilter !== 'ALL') || filterCustomerId || (sortBy && sortBy !== 'CREATED_DESC') || (ticketTypeFilter && ticketTypeFilter !== 'all'));

  // Infinite Scroll Slice State
  const [visibleCount, setVisibleCount] = useState<number>(30);

  useEffect(() => {
    setVisibleCount(30);
  }, [searchQuery, statusFilter, ticketTypeFilter, dateRangeFilter, filterCustomerId, showArchived, sortBy]);

  const visibleTickets = useMemo(() => {
    return filteredTickets.slice(0, visibleCount);
  }, [filteredTickets, visibleCount]);

  const hasMore = visibleCount < filteredTickets.length;

  const handleLoadMore = () => {
    if (hasMore) {
      setVisibleCount(prev => Math.min(prev + 25, filteredTickets.length));
    }
  };

  const sidePanelColumns = useMemo<Column<Ticket>[]>(() => [
    {
      key: 'ticket_info',
      label: 'Ticket',
      width: '100%',
      render: (_: any, t: Ticket) => {
        const isSelected = selectedTicket?.id === t.id;
        const unreadCount = ticketUnreadMap
          ? (ticketUnreadMap[t.id] || (t.reference_id ? ticketUnreadMap[t.reference_id] : 0) || 0)
          : (notifications || []).filter((n: any) => {
              if (n.is_read) return false;
              const isTicketType = n.type === 'ticket_update' || n.type === 'support_chat' || n.type === 'chat_reply' || n.type === 'order_chat';
              const linkMatch = n.link?.includes(t.id);
              const metaMatch = (n.metadata?.entity_name === 'ticket' || n.metadata?.entity_name === 'order_chat') && (n.metadata?.entity_id === t.id || n.metadata?.ticket_id === t.id);
              return isTicketType && (linkMatch || metaMatch);
            }).length;
        const isGeneric = !t.title || t.title === 'Support Chat' || t.title === 'Org Account' || t.title === 'Support';
        const displayTitle = (t.ticket_type === 'support_chat' && t.subscription_name)
          ? t.subscription_name
          : (isGeneric && (t.owner_name || t.caller_name || (typeof t.created_by === 'object' && t.created_by?.name)))
            ? (t.owner_name || t.caller_name || (t.created_by as any)?.name)
            : (t.title || t.ticket_number || `TKT-${t.id.substring(0, 8).toUpperCase()}`);
        const formattedDate = formatWhatsAppDate(t.created_at);

        return (
          <div
            title={`${displayTitle}${t.ticket_number ? ` • ${t.ticket_number}` : ''}`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '3px',
              padding: '4px 2px',
              minWidth: 0,
              width: '100%'
            }}
          >
            {/* Top line: Name on left, Date/Time on right */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <span
                style={{
                  fontSize: '0.85rem',
                  fontWeight: unreadCount > 0 || isSelected ? 700 : 600,
                  color: isSelected ? '#17375E' : '#0f172a',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  display: 'inline-block'
                }}
              >
                {displayTitle}
              </span>
              {formattedDate && (
                <span style={{
                  fontSize: '0.70rem',
                  color: unreadCount > 0 ? '#16a34a' : '#94a3b8',
                  fontWeight: unreadCount > 0 ? 700 : 500,
                  flexShrink: 0,
                  whiteSpace: 'nowrap'
                }}>
                  {formattedDate}
                </span>
              )}
            </div>

            {/* Bottom line: Status Badge, Ref & Date on left, Green WhatsApp Unread Badge on right */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, overflow: 'hidden' }}>
                <span style={getStatusBadgeStyle(t.status)}>
                  {t.status?.replace('_', ' ').toUpperCase()}
                </span>
                {(activeBranch === 'ALL' || isMultiBranch || t.business_code) && (
                  <span style={{
                    fontSize: '0.625rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.4rem',
                    borderRadius: '6px',
                    backgroundColor: '#eff6ff',
                    color: '#2563eb',
                    border: '1px solid #bfdbfe'
                  }}>
                    [{t.business_code || 'HQ'}]
                  </span>
                )}
                {t.payment_status && (
                  <span
                    style={{
                      fontSize: '0.625rem',
                      fontWeight: 800,
                      padding: '0.15rem 0.4rem',
                      borderRadius: '8px',
                      backgroundColor: (t.payment_status.toLowerCase() === 'paid' || t.payment_status.toLowerCase() === 'success') ? '#dcfce7' : '#fee2e2',
                      color: (t.payment_status.toLowerCase() === 'paid' || t.payment_status.toLowerCase() === 'success') ? '#15803d' : '#b91c1c',
                      border: (t.payment_status.toLowerCase() === 'paid' || t.payment_status.toLowerCase() === 'success') ? '1px solid #bbf7d0' : '1px solid #fecaca'
                    }}
                  >
                    {(t.payment_status.toLowerCase() === 'paid' || t.payment_status.toLowerCase() === 'success') ? 'PAID' : 'UNPAID'}
                  </span>
                )}
                {t.reference_id && (
                  <span style={{
                    fontSize: '0.70rem',
                    color: '#64748b',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {(t.reference_type === 'sales_order' || t.reference_type === 'order') ? (
                      <a
                        href={`/#/sales-orders/${t.reference_id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          navigate(`/sales-orders/${t.reference_id}`);
                        }}
                        style={{
                          color: '#2563eb',
                          textDecoration: 'none',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                        title="Open Sales Order"
                      >
                        Ref: #{t.reference_id} ↗
                      </a>
                    ) : (t.reference_type === 'enquiry' || t.reference_type === 'sales_enquiry' || t.reference_type === 'quotation' || t.reference_type === 'sales_quotation') ? (
                      <a
                        href={`/#/sales-quotations/${t.reference_id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          navigate(`/sales-quotations/${t.reference_id}`);
                        }}
                        style={{
                          color: '#7c3aed',
                          textDecoration: 'none',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                        title="Open Quotation"
                      >
                        {t.reference_type.includes('enquiry') ? 'ENQ' : 'QUOT'}: #{t.reference_id} ↗
                      </a>
                    ) : (
                      `Ref: ${t.reference_id}`
                    )}
                  </span>
                )}
                {t.created_at && (
                  <span style={{
                    fontSize: '0.70rem',
                    color: '#64748b',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    {t.reference_id && <span style={{ color: '#cbd5e1' }}>•</span>}
                    <span>{new Date(t.created_at).toLocaleDateString()}</span>
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <span style={{
                  backgroundColor: '#22c55e',
                  color: '#ffffff',
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  minWidth: '18px',
                  height: '18px',
                  padding: '0 5px',
                  borderRadius: '999px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  lineHeight: 1
                }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </div>
          </div>
        );
      }
    }
  ], [selectedTicket, ticketUnreadMap, notifications]);

  return (
    <div style={{
      backgroundColor: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '14px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      minHeight: 0,
      overflow: 'hidden',
      boxSizing: 'border-box',
      padding: 0
    }}>
      {/* Collapsible Advanced Filters Drawer */}
      {showFilters && (
        <div style={{
          backgroundColor: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          padding: '0.65rem 0.85rem',
          margin: '0.65rem 0.75rem 0.25rem 0.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          flexShrink: 0
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <label style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>
                Organisation
              </label>
              <Select
                value={filterCustomerId}
                onChange={(val) => setFilterCustomerId(val as string)}
                options={[
                  { value: '', label: 'All Organisations' },
                  ...organisations.map(o => ({ value: String(o.id), label: o.name }))
                ]}
                style={{ fontSize: '0.75rem' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <label style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>
                Date Range
              </label>
              <Select
                value={dateRangeFilter}
                onChange={(val) => setDateRangeFilter(val as string)}
                options={[
                  { value: 'ALL', label: 'All Time' },
                  { value: 'THIS_WEEK', label: 'This Week' },
                  { value: 'THIS_MONTH', label: 'This Month' },
                  { value: 'THIS_YEAR', label: 'This Year' },
                  { value: 'CUSTOM', label: 'Custom Date' }
                ]}
                style={{ fontSize: '0.75rem' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <label style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>
                Sort By
              </label>
              <Select
                value={sortBy}
                onChange={(val) => setSortBy(val as TicketSortOption)}
                options={[
                  { value: 'RECENT_ACTIVITY', label: 'Recent Activity (Default)' },
                  { value: 'CREATED_DESC', label: 'Order Date (Newest First)' },
                  { value: 'CREATED_ASC', label: 'Order Date (Oldest First)' },
                  { value: 'EXTERNAL_REF_DESC', label: 'External Ref (High - Low)' },
                  { value: 'EXTERNAL_REF_ASC', label: 'External Ref (Low - High)' }
                ]}
                style={{ fontSize: '0.75rem' }}
              />
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '0.2rem'
          }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.75rem',
              color: '#475569',
              cursor: 'pointer',
              fontWeight: 500
            }}>
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
                style={{ accentColor: '#17375E', cursor: 'pointer' }}
              />
              Include Archived Tickets
            </label>
            {hasAnyFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#3b82f6',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Reset All Filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Side Panel Infinite Scroll DataList Table */}
      <div style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        <DataTable
          columns={sidePanelColumns}
          data={visibleTickets}
          loading={loading}
          hideSearch={false}
          searchVal={searchQuery}
          setSearchVal={setSearchQuery}
          searchPlaceholder="Search tickets, IDs, topics..."
          hideFilterRow={true}
          hideTableHeader={true}
          hideSerialNumberColumn={true}
          seamless={true}
          selectedRowId={selectedTicket?.id}
          infiniteScroll={true}
          hasMore={hasMore}
          onLoadMore={handleLoadMore}
          hidePagination={true}
          hideItemCountMetadata={true}
          hideAutoActionColumn={true}
          onRefresh={() => fetchTickets({ silent: false })}
          subToolbar={
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
              width: '100%',
              paddingBottom: '0.2rem'
            }}>
              {/* High-level Category Tabs (All, Support, Orders, Enquiries, Unread, Mine) */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                flexWrap: 'wrap',
                width: '100%'
              }}>
                {(() => {
                  const systemTabsBefore = [
                    { label: 'All', value: '', countKey: 'all', color: '#0f172a' },
                  ];

                  const dynamicTabs = (filterTabs && filterTabs.length > 0
                    ? filterTabs.filter(ft => ft.is_active)
                    : [
                        { id: '1', name: 'Support', slug: 'support_chat', color: '#7c3aed', is_active: true },
                        { id: '2', name: 'Orders', slug: 'order_chat', color: '#059669', is_active: true },
                        { id: '3', name: 'Enquiries', slug: 'enquiry', color: '#ea580c', is_active: true },
                      ]
                  ).map(ft => ({
                    label: ft.name,
                    value: ft.slug,
                    countKey: ft.slug,
                    color: ft.color || '#059669',
                  }));

                  const systemTabsAfter = [
                    { label: 'Unread', value: 'unread', countKey: 'unread', color: '#16a34a' },
                    { label: 'Mine', value: 'assigned_to_me', countKey: 'assigned_to_me', color: '#0d9488' },
                  ];

                  return [...systemTabsBefore, ...dynamicTabs, ...systemTabsAfter];
                })().map(tab => {
                  const isActive = (tab.value === '' && (ticketTypeFilter || '') === '') || (tab.value !== '' && ticketTypeFilter === tab.value);
                  const unreadCount = tabUnreadCounts ? tabUnreadCounts[tab.countKey as keyof typeof tabUnreadCounts] || 0 : 0;
                  const totalCount = tabTotalCounts ? tabTotalCounts[tab.countKey as keyof typeof tabTotalCounts] || 0 : 0;

                  // Distinct color palette per category
                  let tabStyle = {
                    bg: isActive ? (tab.color || '#0f172a') : '#ffffff',
                    color: isActive ? '#ffffff' : (tab.color || '#334155'),
                    border: isActive ? (tab.color || '#0f172a') : '#cbd5e1',
                    badgeBg: isActive ? 'rgba(255, 255, 255, 0.25)' : (tab.color ? `${tab.color}15` : '#f1f5f9'),
                    badgeColor: isActive ? '#ffffff' : (tab.color || '#334155')
                  };

                  if (tab.value === 'support_chat') {
                    tabStyle = isActive
                      ? { bg: '#7c3aed', color: '#ffffff', border: '#6d28d9', badgeBg: '#5b21b6', badgeColor: '#ffffff' }
                      : { bg: '#f5f3ff', color: '#6d28d9', border: '#ddd6fe', badgeBg: '#ede9fe', badgeColor: '#5b21b6' };
                  } else if (tab.value === 'order_chat') {
                    tabStyle = isActive
                      ? { bg: '#059669', color: '#ffffff', border: '#047857', badgeBg: '#065f46', badgeColor: '#ffffff' }
                      : { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0', badgeBg: '#d1fae5', badgeColor: '#065f46' };
                  } else if (tab.value === 'enquiry') {
                    tabStyle = isActive
                      ? { bg: '#ea580c', color: '#ffffff', border: '#c2410c', badgeBg: '#9a3412', badgeColor: '#ffffff' }
                      : { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa', badgeBg: '#ffedd5', badgeColor: '#9a3412' };
                  } else if (tab.value === 'unread') {
                    tabStyle = isActive
                      ? { bg: '#16a34a', color: '#ffffff', border: '#15803d', badgeBg: '#15803d', badgeColor: '#ffffff' }
                      : { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', badgeBg: '#dcfce7', badgeColor: '#15803d' };
                  } else if (tab.value === 'assigned_to_me') {
                    tabStyle = isActive
                      ? { bg: '#0d9488', color: '#ffffff', border: '#0f766e', badgeBg: '#115e59', badgeColor: '#ffffff' }
                      : { bg: '#f0fdfa', color: '#0f766e', border: '#99f6e4', badgeBg: '#ccfbf1', badgeColor: '#115e59' };
                  }

                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setTicketTypeFilter && setTicketTypeFilter(tab.value)}
                      style={{
                        backgroundColor: tabStyle.bg,
                        color: tabStyle.color,
                        border: `1px solid ${tabStyle.border}`,
                        borderRadius: '20px',
                        padding: '0.22rem 0.6rem',
                        fontSize: '0.74rem',
                        fontWeight: isActive ? 700 : 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <span>{tab.label}</span>
                      <span style={{
                        fontSize: '0.66rem',
                        fontWeight: 700,
                        backgroundColor: tabStyle.badgeBg,
                        color: tabStyle.badgeColor,
                        padding: '0.05rem 0.35rem',
                        borderRadius: '10px',
                        minWidth: '16px',
                        textAlign: 'center',
                        lineHeight: '1.2'
                      }}>
                        {totalCount}
                      </span>
                      {unreadCount > 0 && tab.value !== 'unread' && (
                        <span
                          style={{
                            backgroundColor: isActive ? '#22c55e' : '#16a34a',
                            color: '#ffffff',
                            fontSize: '0.62rem',
                            fontWeight: 700,
                            padding: '0.02rem 0.35rem',
                            borderRadius: '10px',
                            minWidth: '15px',
                            textAlign: 'center',
                            lineHeight: '1.2'
                          }}
                        >
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Status Filter Row inside a Distinct Tinted Container Bar */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                flexWrap: 'wrap',
                width: '100%',
                backgroundColor: '#f1f5f9',
                padding: '4px 6px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                boxSizing: 'border-box'
              }}>
                {[
                  { label: 'All', value: '', count: counts.total },
                  { label: 'Open', value: 'open', count: counts.open },
                  { label: 'In Progress', value: 'in_progress', count: counts.inProgress },
                  { label: 'Resolved', value: 'resolved', count: counts.resolved },
                  { label: 'Closed', value: 'closed', count: counts.closed },
                  { label: 'Archived', value: 'archived', count: counts.archived },
                ].map(tab => {
                  const isActive = (tab.value === '' && !statusFilter && !showArchived) ||
                    (tab.value === 'archived' && (statusFilter === 'archived' || showArchived)) ||
                    (tab.value !== '' && tab.value !== 'archived' && statusFilter.toLowerCase() === tab.value.toLowerCase());

                  let chipStyle = {
                    bg: isActive ? '#0f172a' : '#ffffff',
                    text: isActive ? '#ffffff' : '#475569',
                    border: isActive ? '#0f172a' : '#cbd5e1',
                    badgeBg: isActive ? '#334155' : '#f1f5f9',
                    badgeText: isActive ? '#ffffff' : '#475569'
                  };

                  if (tab.value === 'open') {
                    chipStyle = isActive
                      ? { bg: '#2563eb', text: '#ffffff', border: '#1d4ed8', badgeBg: '#1d4ed8', badgeText: '#ffffff' }
                      : { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', badgeBg: '#dbeafe', badgeText: '#1e40af' };
                  } else if (tab.value === 'in_progress') {
                    chipStyle = isActive
                      ? { bg: '#d97706', text: '#ffffff', border: '#b45309', badgeBg: '#b45309', badgeText: '#ffffff' }
                      : { bg: '#fffbeb', text: '#b45309', border: '#fde68a', badgeBg: '#fef3c7', badgeText: '#92400e' };
                  } else if (tab.value === 'resolved') {
                    chipStyle = isActive
                      ? { bg: '#16a34a', text: '#ffffff', border: '#15803d', badgeBg: '#15803d', badgeText: '#ffffff' }
                      : { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0', badgeBg: '#dcfce7', badgeText: '#166534' };
                  } else if (tab.value === 'closed' || tab.value === 'archived') {
                    chipStyle = isActive
                      ? { bg: '#475569', text: '#ffffff', border: '#334155', badgeBg: '#334155', badgeText: '#ffffff' }
                      : { bg: '#ffffff', text: '#64748b', border: '#cbd5e1', badgeBg: '#f1f5f9', badgeText: '#475569' };
                  }

                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => {
                        if (tab.value === 'archived') {
                          setStatusFilter('archived');
                          setShowArchived(true);
                        } else {
                          setStatusFilter(tab.value);
                          if (tab.value !== '') {
                            setShowArchived(false);
                          }
                        }
                      }}
                      style={{
                        backgroundColor: chipStyle.bg,
                        color: chipStyle.text,
                        border: `1px solid ${chipStyle.border}`,
                        borderRadius: '6px',
                        padding: '0.14rem 0.45rem',
                        fontSize: '0.68rem',
                        fontWeight: isActive ? 700 : 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.28rem',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <span>{tab.label}</span>
                      <span style={{
                        fontSize: '0.62rem',
                        fontWeight: 700,
                        backgroundColor: chipStyle.badgeBg,
                        color: chipStyle.badgeText,
                        padding: '0.02rem 0.3rem',
                        borderRadius: '4px',
                        minWidth: '14px',
                        textAlign: 'center',
                        lineHeight: '1.2'
                      }}>
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          }
          filterDropdowns={
            <button
              type="button"
              onClick={() => setShowFilters(prev => !prev)}
              title="Filter by Organisation, Date, or Sort"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.2rem',
                backgroundColor: showFilters || activeAdvancedFilterCount > 0 ? 'rgba(23, 55, 94, 0.08)' : '#f8fafc',
                border: showFilters || activeAdvancedFilterCount > 0 ? '1px solid #17375E' : '1px solid #e2e8f0',
                borderRadius: '8px',
                width: '34px',
                height: '34px',
                cursor: 'pointer',
                color: showFilters || activeAdvancedFilterCount > 0 ? '#17375E' : '#64748b',
                transition: 'all 0.15s ease',
                flexShrink: 0
              }}
            >
              <Filter size={14} />
              {activeAdvancedFilterCount > 0 && (
                <span style={{
                  backgroundColor: '#17375E',
                  color: '#ffffff',
                  borderRadius: '10px',
                  padding: '0.05rem 0.3rem',
                  fontSize: '0.62rem',
                  fontWeight: 700
                }}>
                  {activeAdvancedFilterCount}
                </span>
              )}
            </button>
          }
          totalItems={filteredTickets.length}
          onRowClick={(row) => fetchTicketDetails(row.id)}
        />
      </div>
    </div>
  );
};
