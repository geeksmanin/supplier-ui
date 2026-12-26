import React from 'react';
import { UIRegistry } from '@geeksman/core-ui';
import { NotificationObservabilityPage } from './components/NotificationObservabilityPage';
import { IntegrationsIcon } from './components/IntegrationsIcon';
import { MetaWhatsAppPage } from './components/metaWhatsapp';
import { SMSIntegrationPage } from './components/sms';
import { WhatsApp3DIcon } from './components/WhatsApp3DIcon';

export function registerNotificationModule() {
  // 1. Register Integrations Parent Route (/integrations) defaulting to Official Meta WhatsApp Business
  UIRegistry.registerRoute({
    path: '/integrations',
    element: React.createElement(MetaWhatsAppPage),
    isProtected: true,
  });

  // 2. Register Integrations Category Nav Item with 3D IntegrationsIcon in main sidebar
  UIRegistry.registerNavItem({
    id: 'integrations-hub',
    label: 'Integrations',
    path: '/integrations',
    icon: React.createElement(IntegrationsIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Connected Services',
  });

  // 3. Register Meta WhatsApp Business Cloud API sub-route (/integrations/meta-whatsapp)
  UIRegistry.registerRoute({
    path: '/integrations/meta-whatsapp',
    element: React.createElement(MetaWhatsAppPage),
    isProtected: true,
  });

  // 4. Register Meta WhatsApp Business sub-nav item under Integrations parent
  UIRegistry.registerNavItem({
    id: 'integrations-meta-whatsapp',
    label: 'Meta WhatsApp Business',
    path: '/integrations/meta-whatsapp',
    icon: React.createElement(WhatsApp3DIcon, { size: 18 }),
    section: 'extended',
    parentId: 'integrations-hub',
  });

  // 5. Register SMS Gateway sub-route (/integrations/sms)
  UIRegistry.registerRoute({
    path: '/integrations/sms',
    element: React.createElement(SMSIntegrationPage),
    isProtected: true,
  });

  // 6. Register SMS Gateway sub-nav item under Integrations parent
  UIRegistry.registerNavItem({
    id: 'integrations-sms',
    label: 'SMS Gateway',
    path: '/integrations/sms',
    icon: '💬',
    section: 'extended',
    parentId: 'integrations-hub',
  });

  // 7. Legacy route alias for settings menu compatibility (/settings/integrations/sms)
  UIRegistry.registerRoute({
    path: '/settings/integrations/sms',
    element: React.createElement(SMSIntegrationPage),
    isProtected: true,
  });

  // 8. Register Notification Observability sub-route (/integrations/notifications)
  UIRegistry.registerRoute({
    path: '/integrations/notifications',
    element: React.createElement(NotificationObservabilityPage),
    isProtected: true,
  });

  // 9. Register Notification Observability sub-nav item under Integrations parent
  UIRegistry.registerNavItem({
    id: 'integrations-notifications',
    label: 'Notification & Devices',
    path: '/integrations/notifications',
    icon: '🔔',
    section: 'extended',
    parentId: 'integrations-hub',
  });

  // 10. Register Global Search Items (Ctrl+K)
  UIRegistry.registerSearchItem({
    id: 'integrations-notifications-search',
    title: 'Notification & Live Devices',
    description: 'Monitor active SSE streams, FCM device tokens, WebPush, and dispatch test notifications',
    category: 'Integrations',
    keywords: ['notifications', 'devices', 'fcm', 'push', 'sse', 'live stream', 'integrations', 'mobile'],
    action: (navigate: (path: string) => void) => navigate('/integrations/notifications'),
  });

  UIRegistry.registerSearchItem({
    id: 'meta-whatsapp-integrations-search',
    title: 'Meta Official WhatsApp Business Settings',
    description: 'Manage WhatsApp accounts, message templates, webhooks and delivery logs',
    category: 'Integrations',
    keywords: ['whatsapp', 'meta', 'waba', 'chat', 'messages', 'integration', 'hsm', 'template', 'cloud api'],
    action: (navigate: (path: string) => void) => navigate('/integrations/meta-whatsapp'),
  });

  UIRegistry.registerSearchItem({
    id: 'sms-integrations-search',
    title: 'SMS Gateway & DLT Templates',
    description: 'Configure YourBulkSMS HTTP API, Sender ID, DLT templates, and view SMS delivery logs',
    category: 'Integrations',
    keywords: ['sms', 'otp', 'dlt', 'yourbulksms', 'synchx', 'text', 'integration'],
    action: (navigate: (path: string) => void) => navigate('/integrations/sms'),
  });

  // 11. Legacy settings route alias
  UIRegistry.registerRoute({
    path: '/settings/integrations/notifications',
    element: React.createElement(NotificationObservabilityPage),
    isProtected: true,
  });
}
