import React from 'react';
import { registerAgent, registerOperationalCard, AgentConfig } from '@geeksman/core-ui';
import { StaffSubscriptionsManagerAgent } from './subscriptions-manager/StaffSubscriptionsManagerAgent';
import { CustomerSubscriptionsAgent } from './my-subscriptions/CustomerSubscriptionsAgent';
import { EphemeralSubscriptionKpiCard } from './subscriptions-manager/components/EphemeralSubscriptionKpiCard';
import { SubscriptionOperationCard } from './subscriptions-manager/components/SubscriptionOperationCard';
import { WhatsAppSubscriptionVoucherCard } from './subscriptions-manager/components/WhatsAppSubscriptionVoucherCard';
import { CustomerSubscriptionCard } from './my-subscriptions/components/CustomerSubscriptionCard';

export { StaffSubscriptionsManagerAgent } from './subscriptions-manager/StaffSubscriptionsManagerAgent';
export { CustomerSubscriptionsAgent } from './my-subscriptions/CustomerSubscriptionsAgent';
export { EphemeralSubscriptionKpiCard } from './subscriptions-manager/components/EphemeralSubscriptionKpiCard';
export { SubscriptionOperationCard } from './subscriptions-manager/components/SubscriptionOperationCard';
export { WhatsAppSubscriptionVoucherCard } from './subscriptions-manager/components/WhatsAppSubscriptionVoucherCard';
export { CustomerSubscriptionCard } from './my-subscriptions/components/CustomerSubscriptionCard';

// ─── Staff Agent: Subscriptions Manager ───────────────────────────────────────
export const staffSubscriptionAgentConfig: AgentConfig = {
  id: 'agent-staff-subscriptions-manager',
  slug: 'subscriptions-manager',
  name: 'Subscriptions Manager',
  subtitle: 'Staff software licenses & subscriptions manager',
  description: 'Dedicated workspace for staff members to search, view, create, and manage customer software subscriptions, rate overrides, and staff assignments.',
  isVerified: true,
  isPinned: true,
  hideHeader: true,
  avatarBg: '#FFFFFF',
  avatarIcon: 'subscriptions-manager',
  searchPlaceholder: 'Search subscriptions by customer, plan, license key...',
  applications: ['samwad', 'staff'],
  tags: ['samwad', 'staff', 'sales', 'subscriptions', 'subscriptions-manager'],
  component: StaffSubscriptionsManagerAgent as any,
  tabs: [
    {
      id: 'workspace',
      label: 'SUBSCRIPTIONS DIRECTORY & MANAGER',
      component: ({ agent, context, onBack, isMobile }: any) => {
        return React.createElement(StaffSubscriptionsManagerAgent, { agent, context, onBack, isMobile });
      },
    },
  ],
};

// ─── Customer Agent: My Subscriptions ─────────────────────────────────────────
export const customerSubscriptionAgentConfig: AgentConfig = {
  id: 'agent-customer-subscriptions',
  slug: 'my-subscriptions',
  name: 'My Subscriptions',
  subtitle: 'Manage software subscriptions, license keys & renewals',
  description: 'Official customer assistant for viewing active licenses, copying keys, seat quotas, and self-service renewals.',
  isVerified: true,
  isPinned: true,
  avatarBg: '#EFF6FF',
  avatarIcon: 'subscription',
  searchPlaceholder: 'Search your software subscriptions & license keys...',
  applications: ['customer'],
  tags: ['customer', 'subscriptions', 'my-subscriptions', 'licenses'],
  component: CustomerSubscriptionsAgent as any,
  tabs: [
    {
      id: 'workspace',
      label: 'MY SUBSCRIPTIONS',
      component: ({ agent, context, onBack, isMobile }: any) => {
        return React.createElement(CustomerSubscriptionsAgent, { agent, context, onBack, isMobile });
      },
    },
  ],
};

// Auto-register both agents in the Agent Registry
registerAgent(staffSubscriptionAgentConfig);
registerAgent(customerSubscriptionAgentConfig);

// Register Core Operational Cards
try {
  registerOperationalCard('subscription_kpi', EphemeralSubscriptionKpiCard as any);
  registerOperationalCard('subscription_operation', SubscriptionOperationCard as any);
  registerOperationalCard('subscription_voucher', WhatsAppSubscriptionVoucherCard as any);
  registerOperationalCard('subscription_card', CustomerSubscriptionCard as any);
} catch (e) {
  // Silent fallback if cards are already registered
}
