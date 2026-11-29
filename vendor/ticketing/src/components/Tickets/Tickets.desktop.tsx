import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, RefreshCw, Trash2, Eraser, AlertTriangle, ShieldAlert, Settings } from 'lucide-react';
import { Button, DataTable, Select, useBranch } from '@geeksman/core-ui';
import { Ticket, Comment, TicketSortOption, FilterTab } from './components/types';
import { TicketListDesktop } from './components/TicketList.desktop';
import { TicketChatDesktop } from './components/TicketChat.desktop';
import { CreateTicketDesktop } from './components/CreateTicket.desktop';
import { MaxxTicketSyncButton } from '../MaxxTicketSyncButton';

export interface TicketsProps {
  tickets: Ticket[];
  filteredTickets: Ticket[];
  sortBy: TicketSortOption;
  setSortBy: (sort: TicketSortOption) => void;
  currentUserId: string;
  selectedTicket: Ticket | null;
  setSelectedTicket: (t: Ticket | null) => void;
  comments: Comment[];
  activities: any[];
  newComment: string;
  setNewComment: (c: string) => void;
  uploadedImages: string[];
  setUploadedImages: (urls: string[]) => void;
  commentUploading: boolean;
  replyingTo: Comment | null;
  setReplyingTo: (c: Comment | null) => void;
  commentFileInputRef: React.RefObject<HTMLInputElement>;
  previewUrl: string | null;
  setPreviewUrl: (url: string | null) => void;
  previewTitle: string;
  setPreviewTitle: (title: string) => void;
  showCreateDrawer: boolean;
  setShowCreateDrawer: (show: boolean) => void;
  createCustomerId: string;
  setCreateCustomerId: (id: string) => void;
  createTitle: string;
  setCreateTitle: (title: string) => void;
  createDescription: string;
  setCreateDescription: (desc: string) => void;
  createReferenceType: string;
  setCreateReferenceType: (type: string) => void;
  createReferenceId: string;
  setCreateReferenceId: (id: string) => void;
  createSubscriptionId: string;
  setCreateSubscriptionId: (id: string) => void;
  subscriptions: any[];
  createImages: string[];
  setCreateImages: (urls: string[]) => void;
  organisations: any[];
  setOrganisations: React.Dispatch<React.SetStateAction<any[]>>;
  teams: any[];
  staffList: any[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  dateRangeFilter: string;
  setDateRangeFilter: (filter: string) => void;
  customStartDate: string;
  setCustomStartDate: (date: string) => void;
  customEndDate: string;
  setCustomEndDate: (date: string) => void;
  references: any[];
  loadingReferences: boolean;
  orderLines: any[];
  loadingLines: boolean;
  selectedProducts: string[];
  handleProductToggle: (productId: string) => void;
  handleCreateTicket: (e: React.FormEvent) => Promise<void>;
  handleCommentFilesUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  fetchTickets: (options?: { silent?: boolean }) => Promise<void>;
  fetchTicketDetails: (id: string) => Promise<void>;
  fetchComments: (ticketId: string) => Promise<any[]>;
  handleUpdateStatus: (newStatus: string) => Promise<void>;
  handleAssign: (teamId: string | null, staffId: string | null, reason?: string) => Promise<void>;
  handleAddComment: (e: React.FormEvent) => Promise<void>;
  retryComment?: (tempId: string) => Promise<void>;
  loading: boolean;
  statusFilter: string;
  setStatusFilter: (filter: string) => void;
  ticketTypeFilter: string;
  setTicketTypeFilter: (filter: string) => void;
  filterCustomerId: string;
  setFilterCustomerId: (id: string) => void;
  showArchived: boolean;
  setShowArchived: (val: boolean) => void;
  notifications?: any[];
  ticketUnreadMap?: Record<string, number>;
  filterTabs?: FilterTab[];
  tabUnreadCounts?: Record<string, number>;
  tabTotalCounts?: Record<string, number>;
  isCustomerUser?: boolean;
  canReassign?: boolean;
  selectedCustomerFilter: string;
  setSelectedCustomerFilter: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  createTicketType: string;
  setCreateTicketType: (val: string) => void;
  handleDeleteTicket: (ticketId: string) => Promise<void>;
  handleClearTicketHistory: (ticketId: string) => Promise<void>;
  handleDeleteAllTickets: () => Promise<void>;
  handleClearAllTicketComments: () => Promise<void>;
}

const getStatusBadgeStyle = (status: string): React.CSSProperties => {
  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0.25rem 0.5rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
  };
  switch (status.toLowerCase()) {
    case 'open':
      return { ...base, backgroundColor: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' };
    case 'in_progress':
      return { ...base, backgroundColor: '#fef3c7', color: '#b45309', border: '1px solid #fde68a' };
    case 'resolved':
      return { ...base, backgroundColor: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' };
    case 'closed':
      return { ...base, backgroundColor: '#f3f4f6', color: '#4b5563', border: '1px solid #e5e7eb' };
    default:
      return { ...base, backgroundColor: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb' };
  }
};

export const TicketsDesktop: React.FC<TicketsProps> = (props) => {
  const navigate = useNavigate();
  const { activeBranch, isMultiBranch, availableBranches } = useBranch();
  const [viewMode, setViewMode] = useState<'split' | 'table'>('split');
  const [showAdminMenu, setShowAdminMenu] = useState<boolean>(false);
  const [adminModal, setAdminModal] = useState<'clear_all_comments' | 'delete_all_tickets' | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const tableColumns = useMemo(() => [
    {
      key: 'ticket_number',
      label: 'Ticket #',
      render: (_: any, row: Ticket) => row.ticket_number || `TKT-${row.id.substring(0, 8).toUpperCase()}`,
    },
    ...(activeBranch === 'ALL' || isMultiBranch ? [{
      key: 'business_code',
      label: 'Branch',
      render: (_: any, row: Ticket) => (
        <span style={{
          fontSize: '0.75rem',
          padding: '2px 8px',
          borderRadius: '6px',
          fontWeight: 700,
          backgroundColor: '#eff6ff',
          color: '#2563eb',
          border: '1px solid #bfdbfe'
        }}>
          [{row.business_code || 'HQ'}]
        </span>
      )
    }] : []),
    {
      key: 'title',
      label: 'Title',
      render: (_: any, row: Ticket) => (
        <span style={{ fontWeight: 600, color: '#17375E' }}>
          {row.ticket_type === 'support_chat' && row.subscription_name ? row.subscription_name : row.title}
        </span>
      ),
    },
    {
      key: 'ticket_type',
      label: 'Type',
      render: (_: any, row: Ticket) => (
        <span style={{
          textTransform: 'capitalize',
          fontSize: '0.75rem',
          padding: '0.2rem 0.5rem',
          borderRadius: '4px',
          backgroundColor: '#F3F4F6',
          color: '#374151',
          fontWeight: 600
        }}>
          {(row.ticket_type || 'general').replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (_: any, row: Ticket) => (
        <span style={getStatusBadgeStyle(row.status)}>
          {row.status.replace('_', ' ').toUpperCase()}
        </span>
      ),
    },
    {
      key: 'assigned_to',
      label: 'Assignee',
      render: (_: any, row: Ticket) => (
        <span style={{ color: '#4B5563', fontSize: '0.85rem' }}>
          {row.assigned_to?.name || row.assigned_to?.display_name || row.assigned_to?.username || 'Unassigned'}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: 'Created',
      render: (_: any, row: Ticket) => (
        <span style={{ color: '#6B7280', fontSize: '0.8rem' }}>
          {row.created_at ? new Date(row.created_at).toLocaleDateString() : '-'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_: any, row: Ticket) => (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => {
              props.setSelectedTicket(row);
              setViewMode('split');
            }}
            style={{
              padding: '0.3rem 0.75rem', borderRadius: '6px',
              border: '1px solid #17375E', background: 'transparent',
              color: '#17375E', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer'
            }}
          >
            Open Chat
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Delete this ticket?')) {
                props.handleDeleteTicket(row.id);
              }
            }}
            style={{
              padding: '0.3rem 0.75rem', borderRadius: '6px',
              border: 'none', background: '#fef2f2',
              color: '#dc2626', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer'
            }}
          >
            Delete
          </button>
        </div>
      ),
    }
  ], [props]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const paginatedTickets = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return props.filteredTickets.slice(startIndex, startIndex + pageSize);
  }, [props.filteredTickets, currentPage, pageSize]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: 'calc(100vh - 105px)',
      padding: '0.4rem 0.5rem 0.25rem',
      backgroundColor: '#F8FAFC',
      boxSizing: 'border-box',
      overflow: 'hidden'
    }}>
      {/* Top Header & Channel Tabs Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '0.55rem',
        flexShrink: 0
      }}>
        {/* Left: Section Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#17375E' }}>
            Support Tickets
          </span>
        </div>

        {/* Right: Admin Action Menu & Create Ticket (Right-Aligned) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', position: 'relative', flexShrink: 0, marginLeft: 'auto' }}>
          {/* Admin Manage Dropdown Trigger */}
          <button 
            type="button"
            onClick={() => setShowAdminMenu(prev => !prev)}
            style={{ 
              backgroundColor: showAdminMenu ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.06)', 
              color: '#dc2626', 
              border: '1px solid rgba(239, 68, 68, 0.2)', 
              borderRadius: '0.5rem', 
              padding: '0.45rem 0.85rem', 
              fontSize: '0.8rem', 
              fontWeight: 700, 
              cursor: 'pointer',
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.35rem',
              transition: 'all 0.15s ease'
            }}
            title="Admin: Clear / Delete All Chats"
          >
            <Trash2 size={14} />
            <span>Clear / Delete Chats</span>
          </button>

          {/* Admin Dropdown Menu */}
          {showAdminMenu && (
            <div style={{
              position: 'absolute',
              top: '115%',
              right: '130px',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)',
              padding: '0.5rem',
              zIndex: 200,
              width: '240px',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.25rem'
            }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#94a3b8', padding: '0.35rem 0.6rem', textTransform: 'uppercase' }}>
                Admin Controls
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAdminMenu(false);
                  setAdminModal('clear_all_comments');
                }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%',
                  padding: '0.5rem 0.6rem', border: 'none', background: 'transparent',
                  borderRadius: '6px', color: '#475569', fontSize: '0.8rem', fontWeight: 600,
                  cursor: 'pointer', textAlign: 'left'
                }}
                onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#f1f5f9'; }}
                onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <Eraser size={14} color="#64748b" />
                <span>Clear All Chat Messages</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAdminMenu(false);
                  setAdminModal('delete_all_tickets');
                }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%',
                  padding: '0.5rem 0.6rem', border: 'none', background: 'transparent',
                  borderRadius: '6px', color: '#dc2626', fontSize: '0.8rem', fontWeight: 600,
                  cursor: 'pointer', textAlign: 'left'
                }}
                onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.08)'; }}
                onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <Trash2 size={14} color="#dc2626" />
                <span>Delete All Tickets & Chats</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('/tickets/settings')}
            style={{
              backgroundColor: '#ffffff',
              color: '#334155',
              border: '1px solid #cbd5e1',
              borderRadius: '0.5rem',
              padding: '0.45rem 0.85rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.15s ease'
            }}
            title="Ticket & Query Type Settings"
          >
            <Settings size={15} color="#475569" />
            <span>Ticket Settings</span>
          </button>

          <MaxxTicketSyncButton
            syncType={props.ticketTypeFilter === 'enquiry' ? 'enquiry' : 'ticket'}
            buttonLabel={props.ticketTypeFilter === 'enquiry' ? 'Fetch Maxx Enquiry' : 'Sync Maxx Tickets'}
            onSyncTriggered={props.fetchTickets}
            organisations={props.organisations}
          />

          <button
            onClick={() => navigate('/tickets/new')}
            style={{
              backgroundColor: '#17375E',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.45rem 1rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(23, 55, 94, 0.15)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.15s ease'
            }}
          >
            <MessageSquare size={15} />
            Create Ticket
          </button>
        </div>
      </div>

      {/* Main View: Continuous DataList + Chat */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '480px 1fr',
        gap: '0.85rem',
        flex: 1,
        minHeight: 0,
        overflow: 'hidden'
      }}>
        {/* Left Column: Ticket List */}
        <TicketListDesktop
          tickets={props.tickets}
            filteredTickets={props.filteredTickets}
            sortBy={props.sortBy}
            setSortBy={props.setSortBy}
            selectedTicket={props.selectedTicket}
            searchQuery={props.searchQuery}
            setSearchQuery={props.setSearchQuery}
            statusFilter={props.statusFilter}
            setStatusFilter={props.setStatusFilter}
            ticketTypeFilter={props.ticketTypeFilter}
            setTicketTypeFilter={props.setTicketTypeFilter}
            filterTabs={props.filterTabs}
            tabUnreadCounts={props.tabUnreadCounts}
            tabTotalCounts={props.tabTotalCounts}
            dateRangeFilter={props.dateRangeFilter}
            setDateRangeFilter={props.setDateRangeFilter}
            customStartDate={props.customStartDate}
            setCustomStartDate={props.setCustomStartDate}
            customEndDate={props.customEndDate}
            setCustomEndDate={props.setCustomEndDate}
            filterCustomerId={props.filterCustomerId}
            setFilterCustomerId={props.setFilterCustomerId}
            organisations={props.organisations}
            showArchived={props.showArchived}
            setShowArchived={props.setShowArchived}
            fetchTickets={props.fetchTickets}
            fetchTicketDetails={props.fetchTicketDetails}
            loading={props.loading}
            notifications={props.notifications}
            ticketUnreadMap={props.ticketUnreadMap}
          />

          {/* Right Column: Ticket Chat / Details */}
          <TicketChatDesktop
            selectedTicket={props.selectedTicket}
            currentUserId={props.currentUserId}
            comments={props.comments}
            activities={props.activities}
            newComment={props.newComment}
            setNewComment={props.setNewComment}
            uploadedImages={props.uploadedImages}
            setUploadedImages={props.setUploadedImages}
            commentUploading={props.commentUploading}
            replyingTo={props.replyingTo}
            setReplyingTo={props.setReplyingTo}
            commentFileInputRef={props.commentFileInputRef}
            previewUrl={props.previewUrl}
            setPreviewUrl={props.setPreviewUrl}
            previewTitle={props.previewTitle}
            setPreviewTitle={props.setPreviewTitle}
            teams={props.teams}
            staffList={props.staffList}
            handleUpdateStatus={props.handleUpdateStatus}
            handleAssign={props.handleAssign}
            canReassign={props.canReassign}
            handleCommentFilesUpload={props.handleCommentFilesUpload}
            handleAddComment={props.handleAddComment}
            fetchComments={props.fetchComments}
            retryComment={props.retryComment}
            onCloseChat={() => props.setSelectedTicket(null)}
            handleDeleteTicket={props.handleDeleteTicket}
            handleClearTicketHistory={props.handleClearTicketHistory}
          />
        </div>

      {/* Admin Action Modal */}
      {adminModal && (
        <div style={{
          position: 'fixed', inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '1rem'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            width: '100%',
            maxWidth: '440px',
            padding: '1.75rem',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.12)', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldAlert size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#1e293b' }}>
                  {adminModal === 'clear_all_comments' ? 'Clear All Ticket Comments?' : 'Delete All Tickets & Chats?'}
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#dc2626', fontWeight: 600 }}>Admin Organization Action</p>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569', lineHeight: 1.5 }}>
              {adminModal === 'clear_all_comments'
                ? 'This will wipe all chat messages across all support tickets for this organization. Tickets themselves will remain open.'
                : 'This will permanently remove ALL support tickets, customer chats, assignments, and message logs for this organization.'}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setAdminModal(null)}
                style={{
                  padding: '0.6rem 1.2rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#475569',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={async () => {
                  setActionLoading(true);
                  try {
                    if (adminModal === 'clear_all_comments') {
                      await props.handleClearAllTicketComments();
                    } else {
                      await props.handleDeleteAllTickets();
                    }
                    setAdminModal(null);
                  } finally {
                    setActionLoading(false);
                  }
                }}
                style={{
                  padding: '0.6rem 1.25rem',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: actionLoading ? 'not-allowed' : 'pointer'
                }}
              >
                {actionLoading ? 'Processing…' : (adminModal === 'clear_all_comments' ? 'Yes, Clear All Messages' : 'Yes, Delete All Tickets')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drawer */}
      <CreateTicketDesktop
        showCreateDrawer={props.showCreateDrawer}
        setShowCreateDrawer={props.setShowCreateDrawer}
        createCustomerId={props.createCustomerId}
        setCreateCustomerId={props.setCreateCustomerId}
        createTitle={props.createTitle}
        setCreateTitle={props.setCreateTitle}
        createDescription={props.createDescription}
        setCreateDescription={props.setCreateDescription}
        createReferenceType={props.createReferenceType}
        setCreateReferenceType={props.setCreateReferenceType}
        createReferenceId={props.createReferenceId}
        setCreateReferenceId={props.setCreateReferenceId}
        createSubscriptionId={props.createSubscriptionId}
        setCreateSubscriptionId={props.setCreateSubscriptionId}
        subscriptions={props.subscriptions}
        createImages={props.createImages}
        setCreateImages={props.setCreateImages}
        organisations={props.organisations}
        setOrganisations={props.setOrganisations}
        references={props.references}
        orderLines={props.orderLines}
        loadingLines={props.loadingLines}
        selectedProducts={props.selectedProducts}
        handleProductToggle={props.handleProductToggle}
        handleCreateTicket={props.handleCreateTicket}
        isCustomerUser={props.isCustomerUser}
        createTicketType={props.createTicketType}
        setCreateTicketType={props.setCreateTicketType}
      />
    </div>
  );
};
