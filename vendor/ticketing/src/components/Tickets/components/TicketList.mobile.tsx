import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Plus, Home, RefreshCw } from 'lucide-react';
import { apiClient, Select } from '@geeksman/core-ui';
import { Ticket, TicketSortOption, FilterTab } from './types';
import { MaxxTicketSyncButton } from '../../MaxxTicketSyncButton';

interface TicketListMobileProps {
  filteredTickets: Ticket[];
  sortBy: TicketSortOption;
  setSortBy: (sort: TicketSortOption) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: string;
  setStatusFilter: (filter: string) => void;
  fetchTicketDetails: (id: string) => Promise<void>;
  setShowCreateDrawer: (show: boolean) => void;
  loading: boolean;
  fetchTickets: (options?: { silent?: boolean }) => Promise<void>;
  notifications?: any[];
  filterCustomerId: string;
  setFilterCustomerId: (id: string) => void;
  organisations: any[];
  showArchived: boolean;
  setShowArchived: (show: boolean) => void;
  ticketTypeFilter?: string;
  setTicketTypeFilter?: (val: string) => void;
  filterTabs?: FilterTab[];
  ticketUnreadMap?: Record<string, number>;
  tabUnreadCounts?: Record<string, number>;
  tabTotalCounts?: Record<string, number>;
}

const getStatusBadgeStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case 'open':
      return { color: '#1e40af', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' };
    case 'in_progress':
      return { color: '#b45309', backgroundColor: '#fef3c7', border: '1px solid #fde68a' };
    case 'resolved':
      return { color: '#15803d', backgroundColor: '#dcfce7', border: '1px solid #bbf7d0' };
    case 'closed':
      return { color: '#4b5563', backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb' };
    case 'archived':
      return { color: '#64748b', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1' };
    default:
      return { color: '#4b5563', backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb' };
  }
};

const getPriorityStyle = (priority: string) => {
  switch (priority?.toUpperCase()) {
    case 'HIGH':
      return { color: '#ef4444' };
    case 'MEDIUM':
      return { color: '#f59e0b' };
    default:
      return { color: '#10b981' };
  }
};

const getPastelColor = (str: string) => {
  const hash = str.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const pastelColors = [
    { bg: '#e0f2fe', text: '#17375E' }, // light blue
    { bg: '#e6fffa', text: '#17375E' }, // mint
    { bg: '#f3e8ff', text: '#17375E' }, // lavender
    { bg: '#ffedd5', text: '#17375E' }  // peach
  ];
  return pastelColors[hash % pastelColors.length];
};

const SKELETON_SHIMMER_CSS = `
  @keyframes antigravity-shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  .antigravity-skeleton-bar {
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
    background-size: 200% 100%;
    animation: antigravity-shimmer 1.5s infinite linear;
    border-radius: 6px;
  }
`;

export const TicketListMobile: React.FC<TicketListMobileProps> = ({
  filteredTickets,
  sortBy,
  setSortBy,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  fetchTicketDetails,
  setShowCreateDrawer,
  loading,
  fetchTickets,
  notifications,
  filterCustomerId,
  setFilterCustomerId,
  organisations,
  showArchived,
  setShowArchived,
  ticketTypeFilter,
  setTicketTypeFilter,
  filterTabs,
  ticketUnreadMap,
  tabUnreadCounts,
  tabTotalCounts,
}) => {
  const navigate = useNavigate();
  const [showOrgDrawer, setShowOrgDrawer] = React.useState(false);
  const [orgSearchQuery, setOrgSearchQuery] = React.useState('');
  const [localOrganisations, setLocalOrganisations] = React.useState<any[]>(organisations);

  React.useEffect(() => {
    setLocalOrganisations(organisations);
  }, [organisations]);

  React.useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await apiClient.get('/contacts/organisations', {
          params: orgSearchQuery ? { search: orgSearchQuery } : {}
        });
        const data = res.data?.data || res.data || [];
        setLocalOrganisations(data);
      } catch (err) {
        console.error('Failed to fetch filtered organisations:', err);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [orgSearchQuery]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      backgroundColor: '#ffffff'
    }}>
      {/* Floating search/filters at top (Static flex child) */}
      <div style={{
        backgroundColor: '#ffffff',
        zIndex: 99,
        flexShrink: 0,
        borderBottom: '1px solid #cbd5e1',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
      }}>
        {/* Search Box */}
        <div style={{ padding: '0.75rem 1rem 0.5rem 1rem', backgroundColor: '#ffffff', borderBottom: '1px solid #cbd5e1', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            border: '1px solid #cbd5e1',
            borderRadius: '24px',
            backgroundColor: '#f8fafc',
            padding: '0.25rem 0.75rem 0.25rem 0.5rem',
            height: '2.5rem',
            boxSizing: 'border-box',
            flex: 1
          }}>
            <Search size={18} style={{ color: '#94a3b8', marginLeft: '4px' }} />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1,
                border: 'none',
                padding: '0 0.5rem',
                fontSize: '0.85rem',
                color: '#334155',
                outline: 'none',
                background: 'transparent'
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
              >
                <X size={16} />
              </button>
            )}
          </div>
          <button
            onClick={() => fetchTickets()}
            style={{
              background: '#f1f5f9',
              border: '1px solid #cbd5e1',
              color: '#475569',
              cursor: 'pointer',
              width: '2.5rem',
              height: '2.5rem',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              transition: 'all 0.15s ease',
              outline: 'none',
              flexShrink: 0
            }}
            title="Refresh List"
          >
            <RefreshCw size={16} />
          </button>
          <MaxxTicketSyncButton
            syncType={ticketTypeFilter === 'enquiry' ? 'enquiry' : 'ticket'}
            onSyncTriggered={fetchTickets}
            buttonLabel={ticketTypeFilter === 'enquiry' ? 'Enquiry' : 'Sync'}
            organisations={organisations}
            style={{ height: '2.5rem', borderRadius: '24px' }}
          />
        </div>

        {/* Ticket Channel Pill Tabs */}
        {setTicketTypeFilter && (
          <div style={{
            display: 'flex',
            gap: '0.4rem',
            padding: '0.5rem 1rem 0.25rem 1rem',
            backgroundColor: '#ffffff',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
            flexShrink: 0,
            borderBottom: '1px solid #f1f5f9'
          }}>
            {(() => {
              const systemTabsBefore = [
                { label: 'All Tickets', value: '', countKey: 'all', color: '#17375E' },
              ];

              const dynamicTabs = (filterTabs && filterTabs.length > 0
                ? filterTabs.filter(ft => ft.is_active)
                : [
                    { id: '1', name: 'Support Chat', slug: 'support_chat', color: '#7c3aed', is_active: true },
                    { id: '2', name: 'Order Chat', slug: 'order_chat', color: '#059669', is_active: true },
                    { id: '3', name: 'Enquiries', slug: 'enquiry', color: '#ea580c', is_active: true },
                  ]
              ).map(ft => ({
                label: ft.name,
                value: ft.slug,
                countKey: ft.slug,
                color: ft.color || '#059669',
              }));

              const systemTabsAfter = [
                { label: 'Assigned to Me', value: 'assigned_to_me', countKey: 'assigned_to_me', color: '#0d9488' },
                { label: 'Unread', value: 'unread', countKey: 'unread', color: '#16a34a' },
              ];

              return [...systemTabsBefore, ...dynamicTabs, ...systemTabsAfter];
            })().map((tab) => {
              const isActive = (tab.value === '' && (!ticketTypeFilter || ticketTypeFilter === '')) || (tab.value !== '' && ticketTypeFilter === tab.value);
              const unreadCount = tabUnreadCounts ? tabUnreadCounts[tab.countKey as keyof typeof tabUnreadCounts] || 0 : 0;
              const totalCount = tabTotalCounts ? tabTotalCounts[tab.countKey as keyof typeof tabTotalCounts] || 0 : 0;
              const tabColor = tab.color || '#17375E';

              return (
                <button
                  key={tab.value}
                  onClick={() => setTicketTypeFilter && setTicketTypeFilter(tab.value)}
                  style={{
                    padding: '0.3rem 0.75rem',
                    borderRadius: '16px',
                    border: isActive ? `1px solid ${tabColor}` : '1px solid #e2e8f0',
                    fontSize: '0.75rem',
                    fontWeight: isActive ? 700 : 600,
                    backgroundColor: isActive ? tabColor : '#ffffff',
                    color: isActive ? '#ffffff' : '#475569',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <span>{tab.label}</span>
                  <span
                    style={{
                      backgroundColor: isActive ? 'rgba(255, 255, 255, 0.25)' : '#f1f5f9',
                      color: isActive ? '#ffffff' : '#64748b',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      padding: '0.05rem 0.35rem',
                      borderRadius: '10px',
                      minWidth: '14px',
                      textAlign: 'center',
                      lineHeight: '1.2'
                    }}
                  >
                    {totalCount}
                  </span>
                  {unreadCount > 0 && tab.value !== 'unread' && (
                    <span
                      style={{
                        backgroundColor: '#22c55e',
                        color: '#ffffff',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        padding: '0.05rem 0.35rem',
                        borderRadius: '10px',
                        minWidth: '14px',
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
        )}

        {/* Filter Pills Container */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          padding: '0.65rem 1rem',
          backgroundColor: '#ffffff',
          overflowX: 'auto',
          whiteSpace: 'nowrap',
          flexShrink: 0
        }}>
          {[
            { value: '', label: 'All' },
            { value: 'open', label: 'Open' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'closed', label: 'Closed' },
            { value: 'archived', label: 'Archived' }
          ].map((opt) => {
            const isSelected = statusFilter === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                style={{
                  padding: '0.35rem 0.85rem',
                  borderRadius: '16px',
                  border: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  backgroundColor: isSelected ? '#17375E' : '#e2e8f0',
                  color: isSelected ? '#ffffff' : '#4b5563',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  boxShadow: 'none'
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.4rem 0.85rem', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', minWidth: 0, flex: 1 }}>
            <span style={{ fontSize: '0.72rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Org: <strong style={{ color: '#1e293b' }}>{organisations.find(o => String(o.id) === String(filterCustomerId))?.name || 'All'}</strong>
            </span>
            <button
              onClick={() => setShowOrgDrawer(true)}
              style={{
                padding: '0.15rem 0.45rem',
                borderRadius: '6px',
                backgroundColor: '#eff6ff',
                border: '1px solid #bfdbfe',
                color: '#1e40af',
                fontSize: '0.68rem',
                fontWeight: 600,
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              Filter
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
            <Select
              value={sortBy}
              onChange={(val) => setSortBy(val as TicketSortOption)}
              options={[
                { value: 'RECENT_ACTIVITY', label: 'Recent Activity (Default)' },
                { value: 'CREATED_DESC', label: 'Order Date (Newest First)' },
                { value: 'CREATED_ASC', label: 'Order Date (Oldest First)' },
                { value: 'EXTERNAL_REF_DESC', label: 'Ext Ref (High - Low)' },
                { value: 'EXTERNAL_REF_ASC', label: 'Ext Ref (Low - High)' }
              ]}
              style={{ fontSize: '0.72rem', minWidth: '135px' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.35rem 0.85rem', borderBottom: '1px solid #f1f5f9', backgroundColor: '#ffffff' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', fontWeight: 600, color: '#475569', cursor: 'pointer', userSelect: 'none' }}>
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              style={{ cursor: 'pointer', width: '13px', height: '13px', accentColor: '#17375E' }}
            />
            <span>Show archived tickets</span>
          </label>
        </div>

      </div>

      {/* Ticket List Area (Scrollable flex child) */}
      <div style={{ flex: 1, overflowY: 'auto', backgroundColor: '#ffffff', padding: '0.5rem 1rem' }}>
        {loading && filteredTickets.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', padding: '0.5rem 0' }}>
            <style dangerouslySetInnerHTML={{ __html: SKELETON_SHIMMER_CSS }} />
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={`m-skel-${i}`} style={{ display: 'flex', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9', gap: '0.75rem' }}>
                <div className="antigravity-skeleton-bar" style={{ width: '42px', height: '42px', borderRadius: '50%', flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div className="antigravity-skeleton-bar" style={{ width: '65%', height: '14px', borderRadius: '4px' }} />
                  <div className="antigravity-skeleton-bar" style={{ width: '40%', height: '12px', borderRadius: '4px' }} />
                </div>
              </div>
            ))}
          </div>
        ) : filteredTickets.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#94a3b8', fontSize: '0.9rem' }}>
            No support chats found.
          </div>
        ) : (
          filteredTickets.map((ticket) => {
            const statusStyle = getStatusBadgeStyle(ticket.status);
            const priorityStyle = getPriorityStyle(ticket.priority || 'MEDIUM');
            const pastelStyle = getPastelColor(ticket.title || 'Ticket');
            const unreadCount = ticketUnreadMap
              ? (ticketUnreadMap[ticket.id] || (ticket.reference_id ? ticketUnreadMap[ticket.reference_id] : 0) || 0)
              : (notifications || []).filter((n: any) => {
                  if (n.is_read) return false;
                  const isTicketType = n.type === 'ticket_update' || n.type === 'support_chat' || n.type === 'chat_reply' || n.type === 'order_chat';
                  const linkMatch = n.link?.includes(ticket.id);
                  const metaMatch = (n.metadata?.entity_name === 'ticket' || n.metadata?.entity_name === 'order_chat') && (n.metadata?.entity_id === ticket.id || n.metadata?.ticket_id === ticket.id);
                  return isTicketType && (linkMatch || metaMatch);
                }).length;

            return (
              <div
                key={ticket.id}
                onClick={() => fetchTicketDetails(ticket.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.85rem 1rem',
                  borderBottom: '1px solid #E5E7EB',
                  cursor: 'pointer',
                  backgroundColor: '#ffffff',
                  transition: 'background-color 0.2s',
                  textAlign: 'left'
                }}
              >
                {/* Avatar Icon */}
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '12px',
                  backgroundColor: '#f1f5f9',
                  color: '#17375E',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                  marginRight: '0.85rem',
                  border: '1px solid rgba(23, 55, 94, 0.08)',
                  flexShrink: 0
                }}>
                  {(() => {
                    const isGeneric = !ticket.title || ticket.title === 'Support Chat' || ticket.title === 'Org Account' || ticket.title === 'Support';
                    const titleToUse = ticket.subscription_name || (isGeneric ? (ticket.owner_name || ticket.caller_name || (typeof ticket.created_by === 'object' && ticket.created_by?.name)) : ticket.title) || ticket.title || 'TK';
                    return titleToUse.substring(0, 2).toUpperCase();
                  })()}
                </div>

                {/* Details info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.2rem' }}>
                    <h4 style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, marginRight: '0.5rem' }}>
                      {(() => {
                        const isGeneric = !ticket.title || ticket.title === 'Support Chat' || ticket.title === 'Org Account' || ticket.title === 'Support';
                        return ticket.subscription_name || (isGeneric ? (ticket.owner_name || ticket.caller_name || (typeof ticket.created_by === 'object' && ticket.created_by?.name)) : ticket.title) || ticket.title || 'Support';
                      })()}
                    </h4>
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                      {new Date(ticket.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.825rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '0.3rem' }}>
                    {ticket.description}
                  </p>

                  {/* Status, Priority, Reference labels */}
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    {unreadCount > 0 && (
                      <span style={{
                        backgroundColor: '#10b981',
                        color: '#fff',
                        fontSize: '0.7rem',
                        fontWeight: 900,
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)'
                      }}>
                        {unreadCount}
                      </span>
                    )}
                    <span style={{
                      fontSize: '0.625rem',
                      fontWeight: 800,
                      padding: '0.15rem 0.4rem',
                      borderRadius: '8px',
                      ...statusStyle
                    }}>{ticket.status.toUpperCase()}</span>

                    {ticket.business_code && (
                      <span style={{
                        fontSize: '0.625rem',
                        fontWeight: 800,
                        padding: '0.15rem 0.4rem',
                        borderRadius: '8px',
                        backgroundColor: '#eff6ff',
                        color: '#2563eb',
                        border: '1px solid #bfdbfe'
                      }}>
                        [{ticket.business_code}]
                      </span>
                    )}

                    {ticket.payment_status && (
                      <span style={{
                        fontSize: '0.625rem',
                        fontWeight: 800,
                        padding: '0.15rem 0.4rem',
                        borderRadius: '8px',
                        backgroundColor: (ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? '#dcfce7' : '#fee2e2',
                        color: (ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? '#15803d' : '#b91c1c',
                        border: (ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? '1px solid #bbf7d0' : '1px solid #fecaca'
                      }}>
                        {(ticket.payment_status.toLowerCase() === 'paid' || ticket.payment_status.toLowerCase() === 'success') ? 'PAID' : 'UNPAID'}
                      </span>
                    )}

                    <span style={{
                      fontSize: '0.625rem',
                      fontWeight: 800,
                      color: priorityStyle.color,
                      backgroundColor: 'rgba(0,0,0,0.03)',
                      padding: '0.15rem 0.4rem',
                      borderRadius: '8px'
                    }}>{(ticket.priority || 'MEDIUM').toUpperCase()}</span>

                    {ticket.reference_type && (
                      <span style={{
                        fontSize: '0.625rem',
                        color: '#64748b',
                        backgroundColor: '#f1f5f9',
                        padding: '0.15rem 0.4rem',
                        borderRadius: '8px',
                        fontWeight: 600,
                        maxWidth: '130px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {(ticket.reference_type === 'sales_order' || ticket.reference_type === 'order') && ticket.reference_id ? (
                          <a
                            href={`/#/sales-orders/${ticket.reference_id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              navigate(`/sales-orders/${ticket.reference_id}`);
                            }}
                            style={{
                              color: '#2563eb',
                              textDecoration: 'none',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                            title="Open Sales Order"
                          >
                            Ref: #{ticket.reference_id} ↗
                          </a>
                        ) : (ticket.reference_type === 'enquiry' || ticket.reference_type === 'sales_enquiry' || ticket.reference_type === 'quotation' || ticket.reference_type === 'sales_quotation') && ticket.reference_id ? (
                          <a
                            href={`/#/sales-quotations/${ticket.reference_id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              navigate(`/sales-quotations/${ticket.reference_id}`);
                            }}
                            style={{
                              color: '#7c3aed',
                              textDecoration: 'none',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                            title="Open Quotation"
                          >
                            {ticket.reference_type.includes('enquiry') ? 'ENQ' : 'QUOT'}: #{ticket.reference_id} ↗
                          </a>
                        ) : (
                          `Ref: ${ticket.reference_type.replace('_', ' ')}${ticket.reference_id ? ` #${ticket.reference_id}` : ''}`
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showOrgDrawer && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end'
        }} onClick={() => setShowOrgDrawer(false)}>
          <div style={{
            backgroundColor: '#ffffff',
            borderTopLeftRadius: '16px',
            borderTopRightRadius: '16px',
            height: '75vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontWeight: 'bold', fontSize: '1rem', color: '#1e293b' }}>Filter by Organisation</span>
              <button onClick={() => setShowOrgDrawer(false)} style={{ border: 'none', background: 'none', fontSize: '1.25rem', color: '#64748b', cursor: 'pointer' }}>×</button>
            </div>
            <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
              <input
                type="text"
                placeholder="Search organisation..."
                value={orgSearchQuery}
                onChange={(e) => setOrgSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div style={{ overflowY: 'auto', padding: '0.5rem 0', flex: 1 }}>
              <div
                onClick={() => { setFilterCustomerId(''); setShowOrgDrawer(false); setOrgSearchQuery(''); }}
                style={{
                  padding: '1rem',
                  backgroundColor: filterCustomerId === '' ? '#eff6ff' : '#ffffff',
                  color: filterCustomerId === '' ? '#1e40af' : '#1e293b',
                  fontWeight: filterCustomerId === '' ? 'bold' : 'normal',
                  borderBottom: '1px solid #f8fafc',
                  cursor: 'pointer'
                }}
              >
                All Organisations
              </div>
              {localOrganisations.map(o => (
                <div
                  key={o.id}
                  onClick={() => { setFilterCustomerId(String(o.id)); setShowOrgDrawer(false); setOrgSearchQuery(''); }}
                  style={{
                    padding: '1rem',
                    backgroundColor: String(filterCustomerId) === String(o.id) ? '#eff6ff' : '#ffffff',
                    color: String(filterCustomerId) === String(o.id) ? '#1e40af' : '#1e293b',
                    fontWeight: String(filterCustomerId) === String(o.id) ? 'bold' : 'normal',
                    borderBottom: '1px solid #f8fafc',
                    cursor: 'pointer'
                  }}
                >
                  {o.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
