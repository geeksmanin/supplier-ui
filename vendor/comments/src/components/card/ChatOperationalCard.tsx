import React from 'react';
import { getOperationalCard } from '@geeksman/core-ui';

export interface ChatOperationalCardProps {
  message: any;
  onDismiss?: () => void;
  onAction?: (actionId: string, payload?: any) => void;
}

export const ChatOperationalCard: React.FC<ChatOperationalCardProps> = ({ message, onDismiss, onAction }) => {
  if (!message) return null;

  const meta = typeof message.metadata === 'string'
    ? (() => {
        try {
          return JSON.parse(message.metadata);
        } catch {
          return null;
        }
      })()
    : message.metadata;

  const cardType = (message as any).card?.type || meta?.card_type || meta?.type || (message as any).type;
  if (!cardType) return null;

  const CardComponent = getOperationalCard(cardType);
  if (!CardComponent) return null;

  return (
    <div className="chat-operational-card-slot" style={{ marginTop: '0.45rem', marginBottom: '0.2rem' }}>
      <CardComponent
        card={(message as any).card || { type: cardType, data: meta || message }}
        data={(message as any).card?.data || meta || message}
        product={meta?.product || (message as any).product}
        breakdown={meta?.breakdown || (message as any).breakdown}
        message={message}
        onDismiss={onDismiss}
        onAction={onAction}
      />
    </div>
  );
};

