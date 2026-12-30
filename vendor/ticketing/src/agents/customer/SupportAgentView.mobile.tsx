import React from 'react';
import { SupportAgentMobileViewProps } from './SupportAgentView.types';
import { TicketListSidebar } from './components/TicketListSidebar';
import { CommonChatStream } from './components/CommonChatStream';
import { TicketChatRoom } from './components/TicketChatRoom';

export const SupportAgentViewMobile: React.FC<SupportAgentMobileViewProps> = ({
  support,
  onBack,
  mobileScreen,
  setMobileScreen,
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

  // View 1: Active Ticket Chatroom
  if (mobileScreen === 'TICKET_CHAT' && activeTicket) {
    return (
      <div style={{ width: '100%', height: '100%' }}>
        <TicketChatRoom
          ticket={activeTicket}
          messages={ticketMessages}
          loadingMessages={loadingTicketMessages}
          onSendMessage={sendTicketReply}
          onResolveTicket={resolveTicket}
          onCreateFollowUp={(t) => {
            createFollowUpTicket(t);
            setMobileScreen('COMMON_CHAT');
          }}
          onBack={() => setMobileScreen('LIST')}
        />
      </div>
    );
  }

  // View 2: Common Chat Stream
  if (mobileScreen === 'COMMON_CHAT') {
    return (
      <div style={{ width: '100%', height: '100%' }}>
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
          onSelectTicket={(id) => {
            selectTicket(id);
            setMobileScreen('TICKET_CHAT');
          }}
          onBack={() => setMobileScreen('LIST')}
        />
      </div>
    );
  }

  // View 3: Primary Tickets List Feed + Pinned Assistant
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <TicketListSidebar
        tickets={filteredTickets}
        loading={loadingTickets}
        activeView={activeView}
        activeTicketId={activeTicketId}
        onSelectCommonChat={() => {
          selectCommonChat();
          setMobileScreen('COMMON_CHAT');
        }}
        onSelectTicket={(id) => {
          selectTicket(id);
          setMobileScreen('TICKET_CHAT');
        }}
        onBack={onBack}
        onOpenCreateCard={() => {
          selectCommonChat();
          openOpCard();
          setMobileScreen('COMMON_CHAT');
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
  );
};

