import { AgentConfig, AgentContext } from '@geeksman/core-ui';
import { CustomerTicketSummary, CustomerTicketStatus } from '../../types/customerSupport';
import { useCustomerSupportAgent } from '../../hooks/useCustomerSupportAgent';

export interface SupportAgentViewProps {
  agent: AgentConfig;
  context: AgentContext;
  onBack?: () => void;
}

export type CustomerSupportHookReturn = ReturnType<typeof useCustomerSupportAgent>;

export interface SupportAgentDesktopViewProps {
  agent: AgentConfig;
  context: AgentContext;
  onBack?: () => void;
  support: CustomerSupportHookReturn;
}

export interface SupportAgentMobileViewProps {
  agent: AgentConfig;
  context: AgentContext;
  onBack?: () => void;
  support: CustomerSupportHookReturn;
  mobileScreen: 'LIST' | 'COMMON_CHAT' | 'TICKET_CHAT';
  setMobileScreen: (screen: 'LIST' | 'COMMON_CHAT' | 'TICKET_CHAT') => void;
}

