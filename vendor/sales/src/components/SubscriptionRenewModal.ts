// Shared re-export so both Staff (subscriptions-manager) and Customer (my-subscriptions)
// agents can import SubscriptionRenewModal from the shared components folder
// without creating cross-agent dependencies.
export { SubscriptionRenewModal } from '../agents/subscriptions-manager/components/SubscriptionRenewModal';
export type { SubscriptionRenewModalProps } from '../agents/subscriptions-manager/components/SubscriptionRenewModal';

