export { Login } from './components/Login/Login';
export { TicketList } from './components/TicketList/TicketList';
export { TicketForm } from './components/TicketForm/TicketForm';
export { TicketDetail } from './components/TicketDetail/TicketDetail';
export { TicketSettings } from './components/TicketSettings/TicketSettings';
export { Tickets } from './components/Tickets/Tickets';
export type { TicketsProps } from './components/Tickets/Tickets.desktop';
export type { Ticket as TicketingTicket, Comment as TicketComment } from './components/Tickets/components/types';
export { registerTicketingModule } from './register';
export { MaxxTicketSyncButton } from './components/MaxxTicketSyncButton';
export type { MaxxTicketSyncButtonProps } from './components/MaxxTicketSyncButton';
export { defaultBrandResolver } from './api/contactsAndBrands';
export * from './types/ticket';
export * from './types/customerSupport';
export * from './agents';
export { StaffTaskAgentView } from './agents/staff/StaffTaskAgentView';
export type {
  StaffTaskAgentViewProps,
  TaskThreadClient,
  TaskThreadSummary,
  TaskTagsApiClient,
} from './agents/staff/StaffTaskAgentView.types';
export { IncomingStockTaskCard } from './components/IncomingStockTaskCard';
export {
  parseIncomingStockTaskMessage,
  isCheckedReplyMessage,
} from './utils/incomingStockParser';
export type {
  ParsedIncomingStockTask,
  ParsedTaskItem,
} from './utils/incomingStockParser';
export {
  registerTaskMessageParser,
  getRegisteredTaskParsers,
  getEnabledTaskParserIds,
  setEnabledTaskParserIds,
  parseTaskMessageWithRegistry,
} from './utils/taskMessageParserRegistry';
export type { TaskMessageParserPlugin } from './utils/taskMessageParserRegistry';
export { useCustomerTickets } from './hooks/useCustomerTickets';
export type { CustomerTicket } from './hooks/useCustomerTickets';
export { useCustomerSupportAgent } from './hooks/useCustomerSupportAgent';
export type { UseCustomerSupportAgentOptions } from './hooks/useCustomerSupportAgent';
export {
  dedupeSubscriptionSegments,
  normalizeSubscriptionLabel,
  resolveSubscriptionDisplayName,
  formatSubscriptionReferenceName,
  formatSubscriptionDropdownLabel,
} from './utils/subscriptionLabel';
export { Support3DIcon } from './components/icons/Support3DIcon';
export { ModernTicketIcon } from './components/icons/ModernTicketIcon';
export type { ModernTicketIconProps } from './components/icons/ModernTicketIcon';
export {
  TicketCategoryIcon,
  OrderIssue3DIcon,
  SubscriptionCategory3DIcon,
  BillingPayment3DIcon,
  ProductEnquiry3DIcon,
  TechSupport3DIcon,
} from './components/icons/TicketCategory3DIcon';
export type { TicketCategoryIconProps, Category3DIconProps } from './components/icons/TicketCategory3DIcon';

