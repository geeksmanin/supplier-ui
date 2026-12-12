import React from 'react';
import { SupportAgentDesktopViewProps } from './SupportAgentView.types';
import { TicketListSidebar } from './components/TicketListSidebar';
import { CommonChatStream } from './components/CommonChatStream';
import { TicketChatRoom } from './components/TicketChatRoom';

export const SupportAgentViewDesktop: React.FC<SupportAgentDesktopViewProps> = ({
  support,
  onBack,
}) => {
  const {
    activeView,
    activeTicketId,
    activeTicket,
    selectCommonChat,
    selectTicket,
    createFollowUpTicket,
    filteredTickets,
    loadingTickets,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    refreshTickets,
    commonMessages,
    sendingCommonMsg,
    sendCommonMessage,
    isOpCardOpen,
    opCardPrefill,
    openOpCard,
    closeOpCard,
    createTicket,
    isSubmittingTicket,
    ticketMessages,
    loadingTicketMessages,
    sendTicketReply,
    resolveTicket,
    portalPolicy,
    organisations,
    orders,
    subscriptions,
    invoices,
    hasMoreTickets,
    loadMoreTickets,
    loadingMoreTickets,
    totalTickets,
    queryTypes,
    loadingOrderLines,
    fetchOrderLines,
  } = support;

  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#ffffff',
      }}
    >
      {/* 1. Left Sidebar: Pinned Assistant + Past Tickets List */}
      <div style={{ width: '380px', minWidth: '340px', maxWidth: '420px', height: '100%', flexShrink: 0 }}>
        <TicketListSidebar
          tickets={filteredTickets}
          loading={loadingTickets}
          activeView={activeView}
          activeTicketId={activeTicketId}
          onSelectCommonChat={selectCommonChat}
          onSelectTicket={selectTicket}
          onOpenCreateCard={() => {
            selectCommonChat();
            openOpCard();
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onRefresh={refreshTickets}
          hasMore={hasMoreTickets}
          onLoadMore={loadMoreTickets}
          loadingMore={loadingMoreTickets}
          totalCount={totalTickets}
        />
      </div>

      {/* 2. Right Pane: Common Chat Assistant OR Active Ticket Chatroom */}
      <div style={{ flex: 1, minWidth: 0, height: '100%' }}>
        {activeView === 'COMMON_CHAT' ? (
          <CommonChatStream
            messages={commonMessages}
            onSendMessage={sendCommonMessage}
            sending={sendingCommonMsg}
            isOpCardOpen={isOpCardOpen}
            opCardPrefill={opCardPrefill}
            onCloseOpCard={closeOpCard}
            onOpenOpCard={openOpCard}
            onSubmitTicket={createTicket}
            isSubmittingTicket={isSubmittingTicket}
            organisations={organisations}
            portalPolicy={portalPolicy}
            orders={orders}
            subscriptions={subscriptions}
            invoices={invoices}
            queryTypes={queryTypes}
            loadingOrderLines={loadingOrderLines}
            onFetchOrderLines={fetchOrderLines}
            onSelectTicket={selectTicket}
            onBack={onBack}
          />
        ) : activeTicket ? (
          <TicketChatRoom
            ticket={activeTicket}
            messages={ticketMessages}
            loadingMessages={loadingTicketMessages}
            onSendMessage={sendTicketReply}
            onResolveTicket={resolveTicket}
            onCreateFollowUp={createFollowUpTicket}
            onBack={selectCommonChat}
          />
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              backgroundColor: '#efeae2',
              color: '#64748b',
              fontSize: '14px',
            }}
          >
            Select a ticket from the left or open Support Assistant to start.
          </div>
        )}
      </div>
    </div>
  );
};

