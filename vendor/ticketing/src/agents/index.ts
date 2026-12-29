import { registerAgent } from '@geeksman/core-ui';
import { customerTicketingAgentConfig } from './customer/customerAgentConfig';
import { staffTicketingAgentConfig } from './staff/staffAgentConfig';

// 1. Customer Agent exports
export { customerTicketingAgentConfig };
export { SupportAgentView } from './customer/SupportAgentView';
export type { SupportAgentViewProps } from './customer/SupportAgentView';
export { TicketOperationCard } from './customer/components/TicketOperationCard';
export type { TicketOperationCardProps } from './customer/components/TicketOperationCard';
export { CommonChatStream } from './customer/components/CommonChatStream';
export type { CommonChatStreamProps } from './customer/components/CommonChatStream';
export { TicketChatRoom } from './customer/components/TicketChatRoom';
export type { TicketChatRoomProps } from './customer/components/TicketChatRoom';
export { TicketListSidebar } from './customer/components/TicketListSidebar';
export type { TicketListSidebarProps } from './customer/components/TicketListSidebar';
export { TicketAgentView as CustomerTicketAgentView } from './ticketing/TicketAgentView';
export { TicketChatTab as CustomerTicketChatTab } from './ticketing/tabs/TicketChatTab';
export { TicketListTab as CustomerTicketListTab } from './ticketing/tabs/TicketListTab';
export { useTicketingAgent as useCustomerTicketing } from './ticketing/hooks/useTicketingAgent';

// 2. Staff Agent exports
export { staffTicketingAgentConfig };
export { StaffTicketAgentView } from './staff/StaffTicketAgentView';
export { StaffTicketChatTab } from './staff/StaffTicketChatTab';
export { StaffTicketInboxTab } from './staff/StaffTicketInboxTab';
export { StaffTicketTransferModal } from './staff/StaffTicketTransferModal';
export { TicketDetailDrawer } from './staff/TicketDetailDrawer';
export type { TicketDetailDrawerProps, TicketCallerInfo, TicketBusinessInfo } from './staff/TicketDetailDrawer.types';
export { useStaffTicketing, fetchTicketsPage, createStaffSupportTicket } from './hooks/useStaffTicketing';
export { useTicketThreads, normalizeTicketThread, fetchTicketThreadMetrics, invalidateTicketThreadMetricsCache } from './hooks/useTicketThreads';
export type { TicketThreadItem, TicketScopeFilter } from './hooks/useTicketThreads';

// 3. Backwards compatibility exports
export { customerTicketingAgentConfig as ticketingAgentConfig };
export { TicketAgentView } from './ticketing/TicketAgentView';
export { TicketChatTab } from './ticketing/tabs/TicketChatTab';
export { TicketListTab } from './ticketing/tabs/TicketListTab';
export { useTicketingAgent } from './ticketing/hooks/useTicketingAgent';

// Auto-register both agents in the Agent Registry
registerAgent(customerTicketingAgentConfig);
registerAgent(staffTicketingAgentConfig);
