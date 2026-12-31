import React from 'react';
import { UIRegistry, Samwad3DIcon, registerNotificationConsumer } from '@geeksman/core-ui';
import { handleSamwadNotificationEvent } from './consumer';
import { Home } from './pages/Home';
import { ChatRoomPage } from './pages/ChatRoomPage';
import { AgentRoomPage } from './pages/AgentRoomPage';
import './agents/system';
import './agents/stock';
import './agents/task';
import './agents/purchase';
import './agents/support';
import '@geeksman/contacts';
import '@geeksman/sales';

export const SAMWAD_MODULE_NAME = 'samwad';

// Purge legacy notification/thread IndexedDB stores on app launch to flush any old base64 payloads
if (typeof window !== 'undefined' && window.indexedDB) {
  try {
    const purgeFlag = 'samwad_db_purged_v4';
    if (!localStorage.getItem(purgeFlag)) {
      window.indexedDB.deleteDatabase('SamwadThreadsStore');
      window.indexedDB.deleteDatabase('GeeksmanEventStreamDB');
      window.indexedDB.deleteDatabase('NotificationStreamDB');
      localStorage.setItem(purgeFlag, 'true');
    }
  } catch (e) {}
}

export function registerSamwadModule() {
  // 1. Primary Samwad application routes
  UIRegistry.registerRoute({
    path: '/samwad',
    title: 'संवाद (Samvad)',
    element: React.createElement(Home),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/samwad/agent/:id',
    title: 'Agent Room',
    element: React.createElement(AgentRoomPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/agent/:id',
    title: 'Agent Room',
    element: React.createElement(AgentRoomPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/samwad/chat/:id',
    title: 'Chat Room',
    element: React.createElement(ChatRoomPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/chat/:id',
    title: 'Chat Room',
    element: React.createElement(ChatRoomPage),
    isProtected: true,
  });

  // 2. Apps Dashboard Launcher & Sidebar Navigation Item
  UIRegistry.registerNavItem({
    id: 'samwad-main',
    label: 'संवाद (Samvad)',
    sublabel: 'Team Chat & Operations',
    path: '/samwad',
    icon: React.createElement(Samwad3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    iconColor: '#ffffff',
  });

  // 3. Register high-priority Samwad notification opener in UIRegistry
  UIRegistry.registerNotificationOpener({
    id: 'samwad-app-notification-opener',
    name: 'Samvad In-App Opener',
    priority: 100,
    canHandle: (n) => {
      const meta = typeof n.metadata === 'string' ? (() => { try { return JSON.parse(n.metadata); } catch { return {}; } })() : (n.metadata || {});
      return !!(meta.thread_id || meta.conversation_id || n.link?.includes('/samwad/threads/') || n.link?.includes('/chat') || n.link?.includes('/agent'));
    },
    open: (n, navFn) => {
      const meta = typeof n.metadata === 'string' ? (() => { try { return JSON.parse(n.metadata); } catch { return {}; } })() : (n.metadata || {});
      const rawId = meta.thread_id || meta.conversation_id || n.link?.split('/').pop()?.split('?')[0] || n.entity_id;
      if (rawId) {
        const cleanId = String(rawId).replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
        if (cleanId.startsWith('agent-') || n.link?.includes('/agent')) {
          navFn(`/samwad/agent/${cleanId.replace('agent-', '')}`);
          return true;
        }
        navFn(`/chat/${cleanId}`);
        return true;
      }
      navFn('/samwad');
      return true;
    }
  });

  // 4. Command Palette Search Registration (Ctrl+K)
  UIRegistry.registerSearchItem({
    id: 'samwad-chat-search',
    title: 'संवाद Team Chat & Discussions',
    description: 'Internal communications, staff groups, orders, stock agent, and tickets chat',
    category: 'Communication',
    keywords: ['samwad', 'samvad', 'chat', 'team', 'messages', 'talk', 'whatsapp', 'discussion', 'tickets', 'stock', 'agent'],
    action: (navigate) => navigate('/samwad'),
  });

  // 5. Ingest real-time notification events when embedded in micro-frontend shells (e.g. erp-ui)
  registerNotificationConsumer('samwad', handleSamwadNotificationEvent);
}
