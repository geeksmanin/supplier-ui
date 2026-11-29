import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { MobileBottomBanner } from '@geeksman/core-ui';
import { TicketsProps } from './Tickets.desktop';
import { TicketListMobile } from './components/TicketList.mobile';
import { TicketChatMobile } from './components/TicketChat.mobile';
import { CreateTicketMobile } from './components/CreateTicket.mobile';

export const TicketsMobile: React.FC<TicketsProps> = (props) => {
  const navigate = useNavigate();
  const [cachedTicket, setCachedTicket] = React.useState<any>(null);

  React.useEffect(() => {
    if (props.selectedTicket) {
      setCachedTicket(props.selectedTicket);
    } else {
      const timer = setTimeout(() => {
        setCachedTicket(null);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [props.selectedTicket]);

  const isChatOpen = !!props.selectedTicket;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      width: '100%',
      backgroundColor: '#ffffff',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Full-Screen Mobile Ticket List with Top Search & Filters */}
      <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
        <TicketListMobile
          filteredTickets={props.filteredTickets}
          sortBy={props.sortBy}
          setSortBy={props.setSortBy}
          searchQuery={props.searchQuery}
          setSearchQuery={props.setSearchQuery}
          statusFilter={props.statusFilter}
          setStatusFilter={props.setStatusFilter}
          fetchTicketDetails={props.fetchTicketDetails}
          setShowCreateDrawer={props.setShowCreateDrawer}
          loading={props.loading}
          fetchTickets={props.fetchTickets}
          notifications={props.notifications}
          filterCustomerId={props.filterCustomerId}
          setFilterCustomerId={props.setFilterCustomerId}
          organisations={props.organisations}
          showArchived={props.showArchived}
          setShowArchived={props.setShowArchived}
          ticketTypeFilter={props.ticketTypeFilter}
          setTicketTypeFilter={props.setTicketTypeFilter}
          filterTabs={props.filterTabs}
          ticketUnreadMap={props.ticketUnreadMap}
          tabUnreadCounts={props.tabUnreadCounts}
          tabTotalCounts={props.tabTotalCounts}
        />
      </div>

      {/* Floating Action Button for Creating Ticket */}
      {!isChatOpen && (
        <button
          onClick={() => navigate('/tickets/new')}
          style={{
            position: 'fixed',
            bottom: '5.25rem',
            right: '1.25rem',
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: '#17375E',
            color: '#ffffff',
            border: 'none',
            boxShadow: '0 4px 12px rgba(23, 55, 94, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 99
          }}
        >
          <Plus size={24} />
        </button>
      )}

      {/* Ticket Chat Bottom Banner Sheet */}
      <MobileBottomBanner
        isOpen={isChatOpen}
        onClose={() => props.setSelectedTicket(null)}
        fullHeight={true}
        hideHeader={true}
        showDragHandle={true}
      >
        {cachedTicket && (
          <TicketChatMobile
            selectedTicket={cachedTicket}
            setSelectedTicket={props.setSelectedTicket}
            currentUserId={props.currentUserId}
            comments={props.comments}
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
            handleCommentFilesUpload={props.handleCommentFilesUpload}
            handleAddComment={props.handleAddComment}
            fetchComments={props.fetchComments}
            retryComment={props.retryComment}
          />
        )}
      </MobileBottomBanner>

      <CreateTicketMobile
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
      />
    </div>
  );
};
export default TicketsMobile;
