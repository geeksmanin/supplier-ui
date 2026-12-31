import React from 'react';
import { shortcutManager } from '../shortcuts/ShortcutManager';
import type { ActionDefinition } from '../shortcuts/types';

export interface RouteConfig {
  path: string;
  element: React.ReactNode;
  isProtected?: boolean;
  title?: string | ((path: string, searchParams: URLSearchParams) => string);
}

export interface NavItemConfig {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
  section: 'main' | 'extended' | 'settings';
  parentId?: string; // Links extended items to main nav items
  bgGradient?: string;
  sublabel?: string;
  iconColor?: string;
  requiredPermission?: string;
  visible?: () => boolean;
}

export interface SearchItemConfig {
  id: string;
  title: string;
  description?: string;
  category: string;
  keywords?: string[];
  action: (navigate: (path: string) => void) => void;
  visible?: () => boolean;
}

export interface NotificationOpenerConfig {
  id: string;
  name?: string;
  priority?: number; // Higher numbers run first (e.g. 100 > 10 > 0)
  canHandle: (notification: {
    id?: string;
    link?: string;
    title?: string;
    body?: string;
    message?: string;
    type?: string;
    entity_name?: string;
    entity_id?: string;
    metadata?: Record<string, any> | string;
    [key: string]: any;
  }) => boolean;
  open: (
    notification: any,
    navigate: (path: string) => void
  ) => void | boolean | Promise<void | boolean>;
}

export interface PartyDataBridge {
  fetchSubscriptions?: (orgId: string) => Promise<any[]>;
  fetchSalesOrders?: (orgId: string, params?: any) => Promise<any[]>;
  fetchSalesInvoices?: (orgId: string, params?: any) => Promise<any[]>;
  fetchSalesChallans?: (orgId: string, params?: any) => Promise<any[]>;
  fetchAccountingMappings?: () => Promise<any[]>;
  fetchAccountingJournalLines?: (params: any) => Promise<any[]>;
  fetchAccountingLedgerStatement?: (params: any) => Promise<any>;
  fetchCatalogueVariants?: (limit?: number) => Promise<any[]>;
  fetchMaxxSyncStatus?: () => Promise<any>;
  fetchRewardsStatement?: (params: any) => Promise<any>;
  assignRewards?: (payload: any) => Promise<any>;
  deductRewards?: (payload: any) => Promise<any>;
  voidRewardsVoucher?: (voucherId: string, payload: any) => Promise<any>;
}

export interface CoreDataBridge {
  fetchTeams?: () => Promise<any[]>;
  getTeam?: (id: string) => Promise<any>;
  fetchStaff?: () => Promise<any[]>;
  fetchUsers?: (params?: Record<string, any>) => Promise<any[]>;
  fetchRoles?: () => Promise<any[]>;
  fetchContacts?: () => Promise<any[]>;
  fetchMyPermissions?: () => Promise<string[]>;
  checkTenantUpdates?: () => Promise<{ update_available?: boolean; latest_version?: string } | null>;
  findTicketByReference?: (params: { reference_type: string; reference_id: string }) => Promise<any>;
  fetchTicketActivities?: (ticketId: string) => Promise<any>;
}

type RegistryListener = () => void;

class UIRegistryClass {
  private routes: RouteConfig[] = [];
  private navItems: NavItemConfig[] = [];
  private searchItems: SearchItemConfig[] = [];
  private notificationOpeners: NotificationOpenerConfig[] = [];
  private partyDataBridge: PartyDataBridge = {};
  private coreDataBridge: CoreDataBridge = {};
  private listeners: Set<RegistryListener> = new Set();

  subscribe(listener: RegistryListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(listener => {
      try {
        listener();
      } catch (err) {
        console.error('Registry listener error:', err);
      }
    });
  }

  registerRoute(route: RouteConfig) {
    // Prevent duplicate paths
    this.routes = this.routes.filter(r => r.path !== route.path);
    this.routes.push(route);
    this.notify();
  }

  getRoutes(): RouteConfig[] {
    return this.routes;
  }

  registerNavItem(item: NavItemConfig) {
    this.navItems = this.navItems.filter(n => n.id !== item.id);
    this.navItems.push(item);
    this.notify();
  }

  unregisterNavItem(id: string) {
    this.navItems = this.navItems.filter(n => n.id !== id);
    this.notify();
  }

  unregisterRoute(path: string) {
    this.routes = this.routes.filter(r => r.path !== path);
    this.notify();
  }

  getNavItems(): NavItemConfig[] {
    return this.navItems.filter(item => !item.visible || item.visible());
  }

  registerSearchItem(item: SearchItemConfig) {
    this.searchItems = this.searchItems.filter(s => s.id !== item.id);
    this.searchItems.push(item);
    this.notify();
  }

  unregisterSearchItem(id: string) {
    this.searchItems = this.searchItems.filter(s => s.id !== id);
    this.notify();
  }

  getSearchItems(): SearchItemConfig[] {
    return this.searchItems.filter(item => !item.visible || item.visible());
  }

  registerNotificationOpener(opener: NotificationOpenerConfig) {
    this.notificationOpeners = this.notificationOpeners.filter(o => o.id !== opener.id);
    this.notificationOpeners.push(opener);
    this.notificationOpeners.sort((a, b) => (b.priority || 0) - (a.priority || 0));
    this.notify();
  }

  unregisterNotificationOpener(id: string) {
    this.notificationOpeners = this.notificationOpeners.filter(o => o.id !== id);
    this.notify();
  }

  getNotificationOpeners(): NotificationOpenerConfig[] {
    return [...this.notificationOpeners];
  }

  openNotification(notification: any, navigate: (path: string) => void): boolean {
    if (!notification) return false;
    for (const opener of this.notificationOpeners) {
      try {
        if (opener.canHandle(notification)) {
          const res = opener.open(notification, navigate);
          if (res !== false) {
            return true;
          }
        }
      } catch (err) {
        console.error(`[UIRegistry] Notification opener "${opener.id}" failed:`, err);
      }
    }
    return false;
  }

  registerPartyDataBridge(provider: Partial<PartyDataBridge>) {
    this.partyDataBridge = { ...this.partyDataBridge, ...provider };
    this.notify();
  }

  getPartyDataBridge(): PartyDataBridge {
    return this.partyDataBridge;
  }

  registerCoreDataBridge(provider: Partial<CoreDataBridge>) {
    this.coreDataBridge = { ...this.coreDataBridge, ...provider };
    this.notify();
  }

  getCoreDataBridge(): CoreDataBridge {
    return this.coreDataBridge;
  }

  registerAction(action: ActionDefinition): () => void {
    const unregister = shortcutManager.registerAction(action);
    this.notify();
    return () => {
      unregister();
      this.notify();
    };
  }

  unregisterAction(actionId: string) {
    shortcutManager.unregisterAction(actionId);
    this.notify();
  }

  getActions(): ActionDefinition[] {
    return shortcutManager.getActions();
  }
}


export const UIRegistry = new UIRegistryClass();
export default UIRegistry;
