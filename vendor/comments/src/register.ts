import React from 'react';
import { UIRegistry, Chat3DIcon } from '@geeksman/core-ui';
import { ChatHub } from './components/ChatHub';

export function registerCommentsModule() {
  UIRegistry.registerRoute({
    path: '/chat',
    element: React.createElement(ChatHub),
    isProtected: true
  });

  // Register internal notification opener to resolve chat/conversation links without conflict
  UIRegistry.registerNotificationOpener({
    id: 'chat-notification-opener',
    name: 'Chat & Comments Opener',
    priority: 40,
    canHandle: (n) => {
      const type = n.type || '';
      const link = n.link || '';
      const meta = typeof n.metadata === 'string' ? (() => { try { return JSON.parse(n.metadata); } catch { return {}; } })() : (n.metadata || {});
      return (
        type === 'chat_reply' ||
        type === 'order_chat' ||
        n.entity_name === 'chat' ||
        n.entity_name === 'conversation' ||
        (!!meta.conversation_id && !meta.ticket_id && !link.includes('/tickets/')) ||
        link.startsWith('/chat')
      );
    },
    open: (n, navigate) => {
      const meta = typeof n.metadata === 'string' ? (() => { try { return JSON.parse(n.metadata); } catch { return {}; } })() : (n.metadata || {});
      const convId = meta.conversation_id || n.entity_id;
      if (convId) {
        (window as any).activeConversationId = convId;
      }
      window.dispatchEvent(
        new CustomEvent('chat_opened', {
          detail: { conversationId: convId, notification: n },
        })
      );
      if (convId) {
        navigate(`/chat?conversation_id=${convId}`);
        return true;
      }
      navigate('/chat');
      return true;
    },
  });
}
