import React, { useState, useEffect, useRef } from 'react';
import { LayoutProps, NavItem, TabContentWrapper } from './Layout';
import { SearchItemConfig } from '../../registry/registry';
import { AppsDashboard } from './AppsDashboard';
import { CommandPalette } from '../CommandPalette';
import { useAppVersion } from '../../hooks/useAppVersion';
import { VersionModal } from '../VersionModal';
import { VersionBadge } from '../VersionBadge';
import { BranchSelector } from '../BranchSelector';
import { getWorkspaceFromUrl } from '../../api/client';
import { useShortcutAction, isInputElement, ShortcutProvider } from '../../shortcuts';
import {
  Location3DIcon,
  Contacts3DIcon,
  Catalogue3DIcon,
  Sales3DIcon,
  PurchaseOrder3DIcon,
  Invoices3DIcon,
  Accounts3DIcon,
  Inventory3DIcon,
  StockLedger3DIcon,
  WMS3DIcon,
  CRM3DIcon,
  Chat3DIcon,
  Settings3DIcon,
  Dashboard3DIcon,
  Tenant3DIcon,
  Automations3DIcon,
  HR3DIcon,
  Backupsync3DIcon,
  CloudSync3DIcon,
  Pricing3DIcon,
  Requisition3DIcon,
  RFQ3DIcon,
  Product3DIcon,
  Variant3DIcon,
  Integrations3DIcon,
  Subscription3DIcon,
  SamwadMiniIcon,
  APM3DIcon,
} from '../icons3d';


export const LayoutDesktop: React.FC<any> = ({
  navItems,
  currentPath,
  onNavigate,
  userEmail,
  onLogout,
  children,
  searchItems,
  showInstallBanner,
  onInstall,
  showUpdateBanner,
  onUpdate,
  // New props:
  tabs = [],
  activeTabPath = '/dashboard',
  onCloseTab = () => { },
  onCloseAllTabs = () => { },
  onSelectTab = () => { },
  unreadCount = 0,
  onOpenNotifications,
}) => {
  const isDashboard = currentPath === '/dashboard' || currentPath === '/';
  const isAgentRoute =
    activeTabPath.startsWith('/samwad/agent') ||
    activeTabPath.startsWith('/agent') ||
    currentPath.startsWith('/samwad/agent') ||
    currentPath.startsWith('/agent');

  const isFullScreenTab = !isDashboard && !isAgentRoute && (
    activeTabPath === '/samwad' ||
    activeTabPath.startsWith('/samwad') ||
    activeTabPath === '/chat' ||
    activeTabPath.startsWith('/chat') ||
    currentPath === '/samwad' ||
    currentPath.startsWith('/samwad') ||
    currentPath === '/chat' ||
    currentPath.startsWith('/chat')
  );
  const [activeMainMenuId, setActiveMainMenuId] = useState<string | null>('tenant-settings');
  const [isSubNavCollapsed, setIsSubNavCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const {
    uiVersion,
    cacheId,
    backendVersion,
    updateReady,
    modalOpen: versionModalOpen,
    setModalOpen: setVersionModalOpen,
    checkForUpdates,
    copySystemInfo,
  } = useAppVersion();

  const activeTenant = getWorkspaceFromUrl() || 'geeksman';

  const [tabSearchOpen, setTabSearchOpen] = useState(false);
  const [tabSearchQuery, setTabSearchQuery] = useState('');

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollSubnavLeft, setCanScrollSubnavLeft] = useState(false);
  const [canScrollSubnavRight, setCanScrollSubnavRight] = useState(false);

  const checkSubnavScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollSubnavLeft(scrollLeft > 2);
      setCanScrollSubnavRight(scrollLeft < scrollWidth - clientWidth - 2);
    }
  };

  const handleScrollSubnav = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
      setTimeout(checkSubnavScroll, 300);
    }
  };

  const handleScrollTabs = (direction: 'left' | 'right') => {
    if (tabsContainerRef.current) {
      const scrollAmount = 250;
      try {
        tabsContainerRef.current.scrollBy({
          left: direction === 'left' ? -scrollAmount : scrollAmount,
          behavior: 'smooth'
        });
      } catch {
        tabsContainerRef.current.scrollLeft += direction === 'left' ? -scrollAmount : scrollAmount;
      }
    }
  };

  const getTabIcon = (path: string) => {
    const p = path.toLowerCase();
    if (p.includes('samwad')) {
      return <SamwadMiniIcon size={16} />;
    }
    if (p.includes('dashboard') || p === '/' || p === '/home' || p.includes('/dashboard')) {
      return <Dashboard3DIcon size={16} />;
    }
    if (p.includes('contact') || p.includes('customer') || p.includes('supplier') || p.includes('vendor')) {
      return <Contacts3DIcon size={16} />;
    }
    if (p.includes('crm') || p.includes('lead')) {
      return <CRM3DIcon size={16} />;
    }
    if (p.includes('subscription') || p.includes('license')) {
      return <Subscription3DIcon size={16} />;
    }
    if (p.includes('sales') || p.includes('quote') || p.includes('challan') || p.includes('quotation')) {
      return <Sales3DIcon size={16} />;
    }
    if (p.includes('purchaseorder') || p.includes('purchase-order') || p.includes('po/')) {
      return <PurchaseOrder3DIcon size={16} />;
    }
    if (p.includes('invoice') || p.includes('billing')) {
      return <Invoices3DIcon size={16} />;
    }
    if (p.includes('account') || p.includes('payment') || p.includes('ledger') || p.includes('voucher') || p.includes('journal')) {
      return <Accounts3DIcon size={16} />;
    }
    if (p.includes('product')) {
      return <Product3DIcon size={16} />;
    }
    if (p.includes('variant')) {
      return <Variant3DIcon size={16} />;
    }
    if (p.includes('catalogue') || p.includes('category') || p.includes('brand') || p.includes('hsn')) {
      return <Catalogue3DIcon size={16} />;
    }
    if (p.includes('stock-ledger') || p.includes('inventory-ledger') || p === '/stock' || p.startsWith('/stock/')) {
      return <StockLedger3DIcon size={16} />;
    }
    if (p.includes('inventory') || p.includes('item') || p.includes('stock')) {
      return <Inventory3DIcon size={16} />;
    }
    if (p.includes('warehouse') || p.includes('wms') || p.includes('gateentry') || p.includes('grn') || p.includes('batch')) {
      return <WMS3DIcon size={16} />;
    }
    if (p.includes('location')) {
      return <Location3DIcon size={16} />;
    }
    if (p.includes('chat') || p.includes('ticket') || p.includes('support')) {
      return <Chat3DIcon size={16} />;
    }
    if (p.includes('tenant') || p.includes('onboard')) {
      return <Tenant3DIcon size={16} />;
    }
    if (p.includes('hr') || p.includes('staff') || p.includes('employee') || p.includes('designation')) {
      return <HR3DIcon size={16} />;
    }
    if (p.includes('cloud')) {
      return <CloudSync3DIcon size={16} />;
    }
    if (p.includes('backup') || p.includes('sync')) {
      return <Backupsync3DIcon size={16} />;
    }
    if (p.includes('automation') || p.includes('rule')) {
      return <Automations3DIcon size={16} />;
    }
    if (p.includes('pricing') || p.includes('price')) {
      return <Pricing3DIcon size={16} />;
    }
    if (p.includes('rfq')) {
      return <RFQ3DIcon size={16} />;
    }
    if (p.includes('requisition')) {
      return <Requisition3DIcon size={16} />;
    }
    if (p.includes('integration') || p.includes('whatsapp')) {
      return <Integrations3DIcon size={16} />;
    }
    if (p.includes('setting') || p.includes('config')) {
      return <Settings3DIcon size={16} />;
    }
    if (p.includes('telemetry') || p.includes('apm')) {
      return <APM3DIcon size={16} />;
    }
    const brandingLogo = localStorage.getItem('tenant_logo_url') || localStorage.getItem('branding_logo') || '/logo.png';
    return (
      <img
        src={brandingLogo}
        alt="Geeksman"
        style={{ width: '15px', height: '15px', objectFit: 'contain', display: 'block', borderRadius: '2px' }}
        onError={(e) => {
          const target = e.currentTarget;
          if (!target.src.endsWith('/favicon.png')) {
            target.src = '/favicon.png';
          }
        }}
      />
    );
  };


  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [connSpeed, setConnSpeed] = useState<string>('4g');
  const [downlink, setDownlink] = useState<number>(9.2);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const updateConnection = () => {
      const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      if (conn) {
        setConnSpeed(conn.effectiveType || '4g');
        setDownlink(conn.downlink || 9.2);
      }
    };
    const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    if (conn) {
      conn.addEventListener('change', updateConnection);
      updateConnection();
    }
    return () => {
      if (conn) {
        conn.removeEventListener('change', updateConnection);
      }
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!navigator.onLine) return;
      const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      const base = conn?.downlink || 9.2;
      const variation = (Math.random() - 0.5) * 0.8;
      setDownlink(Math.max(0.1, +(base + variation).toFixed(1)));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const getNetworkIndicator = () => {
    if (!isOnline) {
      return {
        color: '#ef4444',
        statusText: 'OFFLINE',
        speedText: '0.0 Mbps',
      };
    }
    if (downlink < 5.0) {
      return {
        color: '#f97316',
        statusText: 'DEGRADED',
        speedText: `${downlink.toFixed(1)} Mbps`,
      };
    } else {
      return {
        color: '#10b981',
        statusText: 'STABLE',
        speedText: `${downlink.toFixed(1)} Mbps`,
      };
    }
  };

  const netInfo = getNetworkIndicator();

  // Close profile dropdown & search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.profile-menu-container')) {
        setProfileMenuOpen(false);
      }
      if (!target.closest('.desktop-search-container')) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Group items
  const mainNavItems = navItems.filter(item => !item.parentId);
  const extendedNavItems = navItems.filter(item => item.parentId === activeMainMenuId);

  // Auto-activate main menu parent based on active route path (including child prefix matching)
  useEffect(() => {
    const getMatchingNavItem = (path: string) => {
      // Prioritize exact matches that are main menu items (no parentId)
      let found = navItems.find(item => item.path === path && !item.parentId);
      if (found) return found;

      // Otherwise, find any exact match
      found = navItems.find(item => item.path === path);
      if (found) return found;

      // Prefix matching
      found = navItems.find(item => item.path !== '/' && path.startsWith(item.path + '/'));
      return found;
    };

    const activeItem = getMatchingNavItem(currentPath);
    if (activeItem) {
      if (activeItem.parentId) {
        setActiveMainMenuId(activeItem.parentId);
        const hasChildren = navItems.some(child => child.parentId === activeItem.parentId);
        setIsSubNavCollapsed(!hasChildren);
      } else if (activeItem.id) {
        setActiveMainMenuId(activeItem.id);
        const hasChildren = navItems.some(child => child.parentId === activeItem.id);
        setIsSubNavCollapsed(!hasChildren);
      }
    }
  }, [currentPath, navItems]);

  useEffect(() => {
    checkSubnavScroll();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkSubnavScroll, { passive: true });
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => checkSubnavScroll()) : null;
      if (ro) ro.observe(container);
      return () => {
        container.removeEventListener('scroll', checkSubnavScroll);
        if (ro) ro.disconnect();
      };
    }
  }, [extendedNavItems, currentPath]);

  // Expanded Keyboard Engine (TDI Navigation, cycling, escape blur, Ctrl+K search)
  useShortcutAction(
    'global.escape',
    () => {
      const active = document.activeElement;
      const inInput = isInputElement(active);
      if (!searchOpen && !inInput) return false;
      setSearchOpen(false);
      if (inInput && active instanceof HTMLElement) {
        active.blur();
      }
    },
    {
      scope: 'global',
      defaultShortcut: 'escape',
      label: 'Close Search / Blur Input',
      category: 'Navigation',
      allowInInput: true,
    }
  );

  useShortcutAction(
    'nav.tab.next',
    () => {
      if (!tabs || tabs.length <= 1) return false;
      const currentIndex = tabs.findIndex(t => t.path === activeTabPath);
      if (currentIndex !== -1) {
        const nextIndex = (currentIndex + 1) % tabs.length;
        onSelectTab(tabs[nextIndex].path);
      }
    },
    {
      scope: 'global',
      defaultShortcut: 'ctrl+tab',
      label: 'Next Tab',
      category: 'Navigation',
      allowInInput: true,
    }
  );

  useShortcutAction(
    'nav.tab.prev',
    () => {
      if (!tabs || tabs.length <= 1) return false;
      const currentIndex = tabs.findIndex(t => t.path === activeTabPath);
      if (currentIndex !== -1) {
        const nextIndex = currentIndex - 1 < 0 ? tabs.length - 1 : currentIndex - 1;
        onSelectTab(tabs[nextIndex].path);
      }
    },
    {
      scope: 'global',
      defaultShortcut: 'ctrl+shift+tab',
      label: 'Previous Tab',
      category: 'Navigation',
      allowInInput: true,
    }
  );

  useShortcutAction(
    'nav.search.toggle',
    () => {
      const active = document.activeElement;
      if (isInputElement(active) && active !== searchInputRef.current) {
        return false;
      }
      setSearchOpen(prev => !prev);
    },
    {
      scope: 'global',
      defaultShortcut: 'mod+k',
      label: 'Toggle Global Search',
      category: 'Navigation',
      allowInInput: true,
    }
  );

  useShortcutAction(
    'nav.command_palette.toggle',
    () => {
      setCommandPaletteOpen(prev => !prev);
    },
    {
      scope: 'global',
      defaultShortcut: 'ctrl+space',
      label: 'Toggle Command Palette',
      category: 'Navigation',
      allowInInput: true,
      globalOverride: true,
    }
  );

  useShortcutAction(
    'nav.tab.close',
    () => {
      if (activeTabPath && activeTabPath !== '/dashboard') {
        onCloseTab(activeTabPath);
      } else {
        return false;
      }
    },
    {
      scope: 'global',
      defaultShortcut: 'alt+w',
      label: 'Close Active Tab',
      category: 'Navigation',
      allowInInput: true,
    }
  );

  for (let tabNum = 1; tabNum <= 9; tabNum++) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useShortcutAction(
      `nav.tab.jump_${tabNum}`,
      () => {
        const target = tabs?.[tabNum - 1];
        if (!target) return false;
        onSelectTab(target.path);
      },
      {
        scope: 'global',
        defaultShortcut: `g ${tabNum}`,
        label: `Jump to Tab ${tabNum}`,
        category: 'Navigation',
        allowInInput: false,
      }
    );
  }

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  const handleMainMenuClick = (item: NavItem) => {
    const hasChildren = navItems.some(child => child.parentId === item.id);
    if (hasChildren) {
      setActiveMainMenuId(item.id || null);
      setIsSubNavCollapsed(false);

      const firstChild = navItems.find(child => child.parentId === item.id);
      if (firstChild && firstChild.path) {
        onNavigate(firstChild.path);
      }
    } else {
      setActiveMainMenuId(item.id || null);
      setIsSubNavCollapsed(true);
      if (item.path) {
        onNavigate(item.path);
      }
    }
  };

  const filteredSearchItems = searchItems.filter(item => {
    const query = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(query) ||
      (item.description && item.description.toLowerCase().includes(query)) ||
      (item.keywords && item.keywords.some(kw => kw.toLowerCase().includes(query)))
    );
  });

  const categories = Array.from(new Set(filteredSearchItems.map(item => item.category))) as string[];

  // Width calculations based on state
  const leftSidebarWidth = '72px';
  const subNavWidth = '0px';
  const mainMarginLeft = `calc(${leftSidebarWidth} + ${subNavWidth})`;

  const activeParentItem = mainNavItems.find(item => item.id === activeMainMenuId);
  const subNavTitle = activeParentItem ? activeParentItem.label : 'Settings';

  return (
    <div style={{
      display: 'flex',
      height: isFullScreenTab ? '100vh' : undefined,
      maxHeight: isFullScreenTab ? '100vh' : undefined,
      minHeight: '100vh',
      overflow: isFullScreenTab ? 'hidden' : undefined,
      backgroundColor: '#f9fafb'
    }}>
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes pulse-dot {
          0% { transform: scale(0.85); opacity: 0.6; }
          50% { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(0.85); opacity: 0.6; }
        }
      `}} />

      {/* 1. Persistent Leftmost Dock Sidebar */}
      <aside style={{
        width: leftSidebarWidth,
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        backgroundColor: '#ffffff', // Matched to main app theme
        borderRight: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '1.25rem 0',
        zIndex: 30,
      }}>
        {/* Apps Grid Trigger Icon (nine dots) */}
        <div
          onClick={() => onNavigate('/dashboard')}
          style={{
            cursor: 'pointer',
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            backgroundColor: isDashboard ? '#eff6ff' : 'transparent', // Light blue active highlight
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isDashboard ? 'var(--primary)' : '#4b5563',
            marginBottom: '1.5rem',
            transition: 'all var(--transition-fast)',
            border: isDashboard ? '1px solid #dbeafe' : '1px solid transparent',
          }}
          onMouseEnter={(e) => {
            if (!isDashboard) {
              e.currentTarget.style.backgroundColor = '#f3f4f6';
              e.currentTarget.style.color = '#111827';
            }
          }}
          onMouseLeave={(e) => {
            if (!isDashboard) {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#4b5563';
            }
          }}
          title="All Applications"
        >
          {/* 3x3 Grid Icon */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <rect x="4" y="4" width="4" height="4" rx="1" />
            <rect x="10" y="4" width="4" height="4" rx="1" />
            <rect x="16" y="4" width="4" height="4" rx="1" />
            <rect x="4" y="10" width="4" height="4" rx="1" />
            <rect x="10" y="10" width="4" height="4" rx="1" />
            <rect x="16" y="10" width="4" height="4" rx="1" />
            <rect x="4" y="16" width="4" height="4" rx="1" />
            <rect x="10" y="16" width="4" height="4" rx="1" />
            <rect x="16" y="16" width="4" height="4" rx="1" />
          </svg>
        </div>

        {/* Vertical Icon Menu List */}
        <div className="custom-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1, width: '100%', alignItems: 'center', overflowY: 'auto', paddingRight: '2px' }}>
          {mainNavItems.map((item) => {
            const isActive = activeMainMenuId === item.id && !isDashboard;

            // Map item to a beautiful, modern, colored SVG icon matching the main dashboard look
            const getAppIcon = (id: string, label: string) => {
              const lowerLabel = label.toLowerCase();
              const lowerId = id.toLowerCase();

              if (lowerId.includes('dashboard') || lowerLabel.includes('dashboard')) {
                return (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isActive ? 'var(--primary)' : '#3b82f6' }}>
                    <rect x="3" y="3" width="7" height="9" rx="1" fill={isActive ? 'rgba(59, 130, 246, 0.15)' : 'none'} />
                    <rect x="14" y="3" width="7" height="5" rx="1" fill={isActive ? 'rgba(59, 130, 246, 0.15)' : 'none'} />
                    <rect x="14" y="12" width="7" height="9" rx="1" fill={isActive ? 'rgba(59, 130, 246, 0.15)' : 'none'} />
                    <rect x="3" y="16" width="7" height="5" rx="1" fill={isActive ? 'rgba(59, 130, 246, 0.15)' : 'none'} />
                  </svg>
                );
              }
              if (lowerId.includes('catalogue') || lowerLabel.includes('catalogue')) {
                return (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isActive ? 'var(--primary)' : '#ec4899' }}>
                    <path d="M12 2L2 7l10 5 10-5-10-5z" fill={isActive ? 'rgba(236, 72, 153, 0.15)' : 'none'} />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                );
              }
              if (lowerId.includes('location') || lowerLabel.includes('location')) {
                return (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isActive ? 'var(--primary)' : '#14b8a6' }}>
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" fill={isActive ? 'rgba(20, 184, 166, 0.15)' : 'none'} />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                );
              }
              if (lowerId.includes('inventory') || lowerLabel.includes('inventory')) {
                return (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isActive ? 'var(--primary)' : '#6366f1' }}>
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" fill={isActive ? 'rgba(99, 102, 241, 0.15)' : 'none'} />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                );
              }
              if (lowerId.includes('contact') || lowerLabel.includes('contacts')) {
                return (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isActive ? 'var(--primary)' : '#ea580c' }}>
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" fill={isActive ? 'rgba(234, 88, 12, 0.15)' : 'none'} />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                );
              }

              if (lowerId.includes('sales') || lowerLabel.includes('sales')) {
                return (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isActive ? 'var(--primary)' : '#e11d48' }}>
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" fill={isActive ? 'rgba(225, 29, 72, 0.15)' : 'none'} />
                  </svg>
                );
              }
              if (lowerId.includes('purchase') || lowerLabel.includes('purchase')) {
                return (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isActive ? 'var(--primary)' : '#2563eb' }}>
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" fill={isActive ? 'rgba(37, 99, 235, 0.15)' : 'none'} />
                    <line x1="7" y1="7" x2="7.01" y2="7" />
                  </svg>
                );
              }
              if (lowerId.includes('account') || lowerLabel.includes('accounts')) {
                return (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isActive ? 'var(--primary)' : '#2563eb' }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" fill={isActive ? 'rgba(37, 99, 235, 0.15)' : 'none'} />
                    <line x1="3" y1="9" x2="21" y2="9" />
                    <line x1="9" y1="21" x2="9" y2="9" />
                  </svg>
                );
              }
              if (lowerId.includes('payment') || lowerLabel.includes('payment')) {
                return (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isActive ? 'var(--primary)' : '#10b981' }}>
                    <rect x="2" y="5" width="20" height="14" rx="2" fill={isActive ? 'rgba(16, 185, 129, 0.15)' : 'none'} />
                    <line x1="2" y1="10" x2="22" y2="10" />
                  </svg>
                );
              }
              if (lowerId.includes('setting') || lowerLabel.includes('setting')) {
                return (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: isActive ? 'var(--primary)' : '#4b5563' }}>
                    <circle cx="12" cy="12" r="3" fill={isActive ? 'rgba(75, 85, 99, 0.15)' : 'none'} />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                );
              }
              if (lowerId.includes('telemetry') || lowerLabel.includes('telemetry') || lowerId.includes('apm')) {
                return <APM3DIcon size={22} />;
              }

              // Fallback default icon (e.g. RFQs, Quotations, Requisitions use their original screen SVG icons)
              return item.icon;
            };

            return (
              <div
                key={item.id || item.path}
                onClick={() => handleMainMenuClick(item)}
                style={{
                  cursor: 'pointer',
                  width: '58px',
                  height: '62px',
                  borderRadius: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.2rem',
                  backgroundColor: isActive ? '#eff6ff' : 'transparent',
                  transition: 'all var(--transition-fast)',
                  border: isActive ? '1px solid #bfdbfe' : '1px solid transparent',
                  padding: '4px 0',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
                title={item.label}
              >
                {/* Icon wrapper block */}
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: (item.bgGradient && item.bgGradient !== 'transparent' && item.bgGradient !== 'none') ? '8px' : '0px',
                  background: (item.bgGradient && item.bgGradient !== 'transparent' && item.bgGradient !== 'none') ? item.bgGradient : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: (item.bgGradient && item.bgGradient !== 'transparent' && item.bgGradient !== 'none') ? (item.iconColor || '#ffffff') : (isActive ? '#2563eb' : '#64748b'),
                  boxShadow: (isActive && item.bgGradient && item.bgGradient !== 'transparent' && item.bgGradient !== 'none') ? '0 2px 4px rgba(0,0,0,0.08)' : 'none',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '28px',
                    height: '28px',
                  }}>
                    {React.isValidElement(item.icon) && typeof item.icon.type === 'string' && item.icon.type !== 'svg' ? (
                      item.icon
                    ) : React.isValidElement(item.icon) ? (
                      React.cloneElement(item.icon as React.ReactElement<any>, {
                        style: {
                          width: '100%',
                          height: '100%',
                          display: 'block'
                        }
                      })
                    ) : (
                      item.icon
                    )}
                  </div>
                </div>
                <span style={{
                  fontSize: '0.62rem',
                  fontWeight: isActive ? 600 : 500,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '54px',
                  textAlign: 'center',
                  lineHeight: 1.1,
                  color: '#4b5563',
                }}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* PWA Update Banner Icon Action */}
        {showUpdateBanner && (
          <div
            onClick={onUpdate}
            style={{
              cursor: 'pointer',
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              backgroundColor: '#3b82f6', // Glowing blue update badge
              boxShadow: '0 0 12px #3b82f6',
              marginBottom: '0.6rem',
              transition: 'all var(--transition-fast)',
              animation: 'pulse-dot 1.5s infinite ease-in-out',
            }}
            title="A new version of Geeksman OS is available! Click to update."
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10"></polyline>
              <polyline points="1 20 1 14 7 14"></polyline>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
            </svg>
          </div>
        )}

        {/* PWA Install Banner Icon Action */}
        {showInstallBanner && (
          <div
            onClick={onInstall}
            style={{
              cursor: 'pointer',
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              backgroundColor: '#e15b13', // Ubuntu orange highlight style install badge
              boxShadow: '0 0 12px #e15b13',
              marginBottom: '0.6rem',
              transition: 'all var(--transition-fast)',
              animation: 'pulse-dot 2s infinite ease-in-out',
            }}
            title="Install Geeksman OS as an App"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
          </div>
        )}

        {/* UI Version Badge & Trigger in Left Sidebar */}
        <div
          onClick={() => setVersionModalOpen(true)}
          style={{
            cursor: 'pointer',
            padding: '4px 6px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: updateReady ? '#fee2e2' : '#f1f5f9',
            border: updateReady ? '1px solid #fecaca' : '1px solid #e2e8f0',
            color: updateReady ? '#b91c1c' : '#64748b',
            fontSize: '0.65rem',
            fontWeight: 800,
            fontFamily: 'monospace, sans-serif',
            marginBottom: '0.6rem',
            transition: 'all var(--transition-fast)',
            maxWidth: '54px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = updateReady ? '#fecaca' : '#e2e8f0';
            e.currentTarget.style.color = '#0f172a';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = updateReady ? '#fee2e2' : '#f1f5f9';
            e.currentTarget.style.color = updateReady ? '#b91c1c' : '#64748b';
          }}
          title={`Active UI Version: ${uiVersion}\nClick for full system diagnostics`}
        >
          {uiVersion.replace('geeksman-os-', '').replace('erp-staff-', '')}
        </div>

        {/* Logout Bottom Icon */}
        <div
          onClick={onLogout}
          style={{
            cursor: 'pointer',
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#4b5563',
            transition: 'all var(--transition-fast)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#fef2f2';
            e.currentTarget.style.color = '#ef4444';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = '#4b5563';
          }}
          title="Logout"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
        </div>
      </aside>



      {/* 3. Main content frame */}
      <div style={{
        marginLeft: mainMarginLeft,
        height: isFullScreenTab ? '100vh' : undefined,
        maxHeight: isFullScreenTab ? '100vh' : undefined,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        transition: 'margin-left var(--transition-normal)',
        flexGrow: 1,
        maxWidth: `calc(100vw - ${mainMarginLeft})`,
        overflow: isFullScreenTab ? 'hidden' : undefined,
      }}>
        {/* Top Header containing Search Bar & Profile drop */}
        <header style={{
          height: '50px',
          flexShrink: 0,
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 2rem',
          backgroundColor: '#ffffff',
          position: 'relative',
          zIndex: 100,
        }}>
          {/* Left panel placeholder (Logo/Breadcrumb) */}
          <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            {!isDashboard && isSubNavCollapsed && (
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#111827' }}>
                {subNavTitle}
              </h2>
            )}
          </div>

          {/* Center: Search Bar with inline Dropdown */}
          <div className="desktop-search-container" style={{ display: 'flex', justifyContent: 'center', flex: 1, position: 'relative' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '0.3rem 0.8rem',
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                backgroundColor: '#f9fafb',
                color: '#8e9aa8',
                fontSize: '0.85rem',
                width: '320px',
                justifyContent: 'space-between',
                transition: 'all 0.15s ease',
                position: 'relative'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                <svg
                  style={{ width: '14px', height: '14px', color: '#8e9aa8', flexShrink: 0 }}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search settings, pages, products..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  style={{
                    flex: 1,
                    border: 'none',
                    backgroundColor: 'transparent',
                    fontSize: '0.85rem',
                    outline: 'none',
                    color: '#111827',
                    padding: 0,
                    width: '100%'
                  }}
                />
              </span>
              {searchQuery ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchQuery('');
                    setSearchOpen(false);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#9ca3af',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  ✕
                </button>
              ) : (
                <kbd style={{
                  fontSize: '0.7rem',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  padding: '0.05rem 0.25rem',
                  borderRadius: '4px',
                  color: '#9ca3af',
                  fontWeight: 500,
                  flexShrink: 0
                }}>Ctrl+K</kbd>
              )}
            </div>

            {/* Inline search dropdown menu (absolute positioned under search input) */}
            {searchOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  marginTop: '8px',
                  width: '450px',
                  maxHeight: '350px',
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  boxShadow: 'var(--shadow-xl)',
                  display: 'flex',
                  flexDirection: 'column',
                  zIndex: 100,
                  overflow: 'hidden'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
                  {filteredSearchItems.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 0', color: '#6b7280', fontSize: '0.9rem' }}>
                      No results found for "{searchQuery}"
                    </div>
                  ) : (
                    categories.map(category => (
                      <div key={category} style={{ marginBottom: '1rem' }}>
                        <div style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: 'var(--primary)',
                          marginBottom: '0.4rem',
                          letterSpacing: '0.05em'
                        }}>
                          {category}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                          {filteredSearchItems.filter(item => item.category === category).map(item => (
                            <div
                              key={item.id}
                              onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery('');
                                item.action((path) => onNavigate(path));
                              }}
                              style={{
                                padding: '0.6rem 0.75rem',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'background var(--transition-fast)',
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>
                                {item.title}
                              </div>
                              {item.description && (
                                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.1rem' }}>
                                  {item.description}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Header items */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', justifyContent: 'flex-end', flex: 1 }}>
            {/* Operating Branch Selector */}
            <BranchSelector />

            {/* Premium Network Strength Status Indicator */}
            {localStorage.getItem('disable_network_status') !== 'true' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.35rem 0.85rem',
                border: '1px solid #e5e7eb',
                borderRadius: '24px',
                backgroundColor: '#ffffff',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                whiteSpace: 'nowrap',
                fontFamily: 'Inter, system-ui, sans-serif'
              }} title={`Network Status: ${netInfo.statusText} (${netInfo.speedText})`}>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={netInfo.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ overflow: 'visible' }}>
                    <path d="M5 12.55a11 11 0 0 1 14 0" />
                    <path d="M9 16.55a6 6 0 0 1 6 0" />
                    <circle cx="12" cy="20" r="1.5" fill={netInfo.color} />
                  </svg>
                  <span style={{
                    position: 'absolute',
                    top: '-3px',
                    right: '-3px',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: netInfo.color,
                    animation: 'pulse-dot 1.5s infinite ease-in-out',
                    boxShadow: `0 0 8px ${netInfo.color}`,
                  }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.25 }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: netInfo.color, letterSpacing: '0.05em' }}>
                    {netInfo.statusText}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.65rem', color: '#6b7280', marginTop: '0.05rem' }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 12h3l3-9 4 18 3-9h5" />
                    </svg>
                    {netInfo.speedText}
                  </span>
                </div>
              </div>
            )}

            {/* Samwad Mini Header Quick Opener */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <button
                style={{
                  background: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  width: '32px',
                  height: '32px',
                  transition: 'all 0.15s ease',
                  position: 'relative'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dcfce7'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f0fdf4'}
                onClick={() => onNavigate('/samwad')}
                title="संवाद (Samvad) - Operations & Team Chat"
              >
                <SamwadMiniIcon size={20} />
                <span style={{
                  position: 'absolute',
                  top: '1px',
                  right: '1px',
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#16a34a',
                  borderRadius: '50%',
                  border: '1.5px solid #ffffff'
                }} />
              </button>
            </div>

            {/* Notification Bell */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <button
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4b5563',
                  transition: 'all 0.15s ease',
                  outline: 'none',
                  backgroundColor: '#f3f4f6',
                  width: '32px',
                  height: '32px'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                onClick={onOpenNotifications}
                title={`${unreadCount} Notifications`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                {/* Red dot badge */}
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '2px',
                    right: '2px',
                    width: '8px',
                    height: '8px',
                    backgroundColor: '#ef4444',
                    borderRadius: '50%',
                    border: '1.5px solid #ffffff'
                  }} />
                )}
              </button>
            </div>

            {/* Profile Dropdown */}
            <div className="profile-menu-container" style={{ position: 'relative' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '8px',
                  transition: 'background var(--transition-fast)',
                  userSelect: 'none'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '0.85rem'
                }}>
                  {userEmail ? userEmail[0].toUpperCase() : 'A'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#111827', lineHeight: 1.2 }}>
                    {userEmail ? userEmail.split('@')[0] : 'Administrator'}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: '#6b7280' }}>
                    admin
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>▼</span>
              </div>

              {profileMenuOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '8px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  boxShadow: 'var(--shadow-lg)',
                  zIndex: 100,
                  width: '210px',
                  textAlign: 'left',
                  overflow: 'hidden',
                  padding: '4px'
                }}>
                  <div style={{ padding: '0.6rem 0.8rem', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc', borderRadius: '6px 6px 0 0' }}>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Workspace</div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0f172a' }}>{activeTenant.toUpperCase()}</div>
                    <div style={{ marginTop: '0.35rem' }}>
                      <VersionBadge
                        version={uiVersion}
                        updateReady={updateReady}
                        onClick={() => {
                          setProfileMenuOpen(false);
                          setVersionModalOpen(true);
                        }}
                      />
                    </div>
                  </div>
                  <div
                    onClick={() => { setProfileMenuOpen(false); onNavigate('/settings/profile'); }}
                    style={{ padding: '0.6rem 0.8rem', fontSize: '0.85rem', cursor: 'pointer', borderRadius: '6px', color: '#374151' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    👤 My Profile
                  </div>
                  <div
                    onClick={() => { setProfileMenuOpen(false); onNavigate('/settings/workspace'); }}
                    style={{ padding: '0.6rem 0.8rem', fontSize: '0.85rem', cursor: 'pointer', borderRadius: '6px', color: '#374151' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    ⚙️ Workspace Settings
                  </div>
                  <div
                    onClick={() => { setProfileMenuOpen(false); setVersionModalOpen(true); }}
                    style={{ padding: '0.6rem 0.8rem', fontSize: '0.85rem', cursor: 'pointer', borderRadius: '6px', color: '#0284c7', fontWeight: 600, borderBottom: '1px solid #e5e7eb' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f0f9ff'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    🛡️ System & Version Info
                  </div>
                  <div
                    onClick={() => { setProfileMenuOpen(false); onLogout(); }}
                    style={{ padding: '0.6rem 0.8rem', fontSize: '0.85rem', cursor: 'pointer', borderRadius: '6px', color: '#ef4444', fontWeight: 600 }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    🚪 Sign Out
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Unified Sticky Header Extension (Tabs + Sub-Navbar Docked Together) */}
        {((tabs && tabs.length > 0 && localStorage.getItem('disable_tabs') !== 'true') || (!isDashboard && extendedNavItems.length > 0)) && (
          <div style={{
            position: 'sticky',
            top: '50px',
            zIndex: 90,
            width: '100%',
            backgroundColor: '#ffffff',
            boxSizing: 'border-box',
          }}>
            {/* Tab Bar */}
            {tabs && tabs.length > 0 && localStorage.getItem('disable_tabs') !== 'true' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#f1f5f9',
                borderBottom: '1px solid #e2e8f0',
                padding: '0 6px',
                height: '28px',
                flexShrink: 0,
                width: '100%',
                boxSizing: 'border-box',
              }}>
                {/* Left Scroll Button */}
                <button
                  type="button"
                  onClick={() => handleScrollTabs('left')}
                  style={{
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    fontSize: '0.65rem',
                    color: '#64748b',
                    padding: '0 6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    flexShrink: 0,
                    userSelect: 'none',
                  }}
                  title="Scroll Tabs Left"
                >
                  ◀
                </button>

                {/* Scrollable Tabs Wrapper */}
                <div
                  ref={tabsContainerRef}
                  onWheel={(e) => {
                    if (tabsContainerRef.current) {
                      tabsContainerRef.current.scrollLeft += (e.deltaX || e.deltaY);
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: '2px',
                    flexGrow: 1,
                    overflowX: 'auto',
                    overflowY: 'hidden',
                    scrollbarWidth: 'none',
                    height: '100%',
                  }}
                >
                  <style dangerouslySetInnerHTML={{
                    __html: `
                    div::-webkit-scrollbar {
                      display: none;
                    }
                  `}} />
                  {(() => {
                    const getTabColor = (path: string, isActive: boolean) => {
                      const p = path.toLowerCase();
                      if (p.includes('catalogue') || p.includes('products') || p.includes('variants') || p.includes('categories') || p.includes('groups') || p.includes('brands') || p.includes('hsn')) {
                        return isActive
                          ? { bg: 'linear-gradient(to bottom, #fdf2f8, #fce7f3)', text: '#be185d', borderTop: '2.5px solid #db2777' }
                          : { bg: '#fbcfe8', text: '#9d174d', borderTop: '2.5px solid transparent' };
                      }
                      if (p.includes('inventory') || p.includes('items') || p.includes('locations')) {
                        return isActive
                          ? { bg: 'linear-gradient(to bottom, #faf5ff, #f3e8ff)', text: '#6d28d9', borderTop: '2.5px solid #7c3aed' }
                          : { bg: '#e9d5ff', text: '#5b21b6', borderTop: '2.5px solid transparent' };
                      }
                      if (p.includes('crm') || p.includes('leads')) {
                        return isActive
                          ? { bg: 'linear-gradient(to bottom, #f0fdf4, #dcfce7)', text: '#15803d', borderTop: '2.5px solid #16a34a' }
                          : { bg: '#bbf7d0', text: '#166534', borderTop: '2.5px solid transparent' };
                      }
                      if (p.includes('subscription') || p.includes('license')) {
                        return isActive
                          ? { bg: 'linear-gradient(to bottom, #eff6ff, #dbeafe)', text: '#1d4ed8', borderTop: '2.5px solid #2563eb' }
                          : { bg: '#bfdbfe', text: '#1e40af', borderTop: '2.5px solid transparent' };
                      }
                      if (p.includes('sales')) {
                        return isActive
                          ? { bg: 'linear-gradient(to bottom, #fff1f2, #ffe4e6)', text: '#be123c', borderTop: '2.5px solid #e11d48' }
                          : { bg: '#fecdd3', text: '#9f1239', borderTop: '2.5px solid transparent' };
                      }
                      if (p.includes('contact')) {
                        return isActive
                          ? { bg: 'linear-gradient(to bottom, #fff7ed, #ffedd5)', text: '#c2410c', borderTop: '2.5px solid #ea580c' }
                          : { bg: '#fed7aa', text: '#9a3412', borderTop: '2.5px solid transparent' };
                      }
                      if (p.includes('location')) {
                        return isActive
                          ? { bg: 'linear-gradient(to bottom, #f0fdfa, #ccfbf1)', text: '#0f766e', borderTop: '2.5px solid #0d9488' }
                          : { bg: '#99f6e4', text: '#115e59', borderTop: '2.5px solid transparent' };
                      }
                      return isActive
                        ? { bg: 'linear-gradient(to bottom, #eff6ff, #dbeafe)', text: '#1d4ed8', borderTop: '2.5px solid #2563eb' }
                        : { bg: '#bfdbfe', text: '#1e40af', borderTop: '2.5px solid transparent' };
                    };

                    return tabs.map((tab: any, idx: number) => {
                      const isActive = tab.path === activeTabPath;
                      const theme = getTabColor(tab.path, isActive);
                      return (
                        <div
                          key={tab.path}
                          onClick={() => onSelectTab(tab.path)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '0 8px',
                            height: '24px',
                            borderTop: theme.borderTop,
                            borderLeft: '1px solid rgba(0, 0, 0, 0.08)',
                            borderRight: '1px solid rgba(0, 0, 0, 0.08)',
                            borderRadius: '5px 5px 0 0',
                            cursor: 'pointer',
                            fontSize: '0.74rem',
                            fontWeight: isActive ? 600 : 500,
                            color: theme.text,
                            background: theme.bg,
                            transition: 'all 0.15s ease',
                            userSelect: 'none',
                            marginBottom: '-1px',
                          }}
                          onMouseEnter={(e) => {
                            if (!isActive) e.currentTarget.style.filter = 'brightness(0.95)';
                          }}
                          onMouseLeave={(e) => {
                            if (!isActive) e.currentTarget.style.filter = 'none';
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            {getTabIcon(tab.path)}
                          </span>
                          <span
                            style={{
                              maxWidth: '120px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              display: 'inline-block',
                              verticalAlign: 'middle',
                            }}
                            title={tab.title}
                          >
                            {tab.title}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              onCloseTab(tab.path);
                            }}
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                            }}
                            onMouseUp={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                            }}
                            style={{
                              border: 'none',
                              background: 'none',
                              color: theme.text,
                              opacity: 0.7,
                              fontSize: '10px',
                              cursor: 'pointer',
                              width: '16px',
                              height: '16px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: '50%',
                              flexShrink: 0,
                              padding: 0,
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.08)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      );
                    });
                  })()}
                </div>

                {/* Right Scroll Button */}
                <button
                  type="button"
                  onClick={() => handleScrollTabs('right')}
                  style={{
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    fontSize: '0.65rem',
                    color: '#64748b',
                    padding: '0 6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    flexShrink: 0,
                    userSelect: 'none',
                  }}
                  title="Scroll Tabs Right"
                >
                  ▶
                </button>

                {/* Quick Close All Button */}
                {tabs && tabs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onCloseAllTabs()}
                    style={{
                      border: '1px solid #fecaca',
                      background: '#fff1f2',
                      borderRadius: '4px',
                      color: '#e11d48',
                      cursor: 'pointer',
                      fontSize: '0.68rem',
                      fontWeight: 600,
                      padding: '1px 6px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                      flexShrink: 0,
                      height: '20px',
                      margin: '0 4px',
                      transition: 'all 0.15s ease',
                      userSelect: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#e11d48';
                      e.currentTarget.style.color = '#ffffff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#fff1f2';
                      e.currentTarget.style.color = '#e11d48';
                    }}
                    title="Close all open tabs"
                  >
                    ✕ Close All
                  </button>
                )}

                {/* Tab Search Toggle Button */}
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', height: '100%' }}>
                  <button
                    onClick={() => setTabSearchOpen(!tabSearchOpen)}
                    style={{
                      border: 'none',
                      background: 'none',
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      color: '#64748b',
                      padding: '0 8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '100%',
                    }}
                    title="Search Tabs"
                  >
                    ▼
                  </button>

                  {tabSearchOpen && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      marginTop: '4px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                      zIndex: 200,
                      width: '320px',
                      padding: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      fontFamily: 'Inter, system-ui, sans-serif',
                    }}
                      onMouseLeave={() => setTabSearchOpen(false)}
                    >
                      <input
                        type="text"
                        placeholder="Search tabs..."
                        value={tabSearchQuery}
                        onChange={(e) => setTabSearchQuery(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '6px 10px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                        autoFocus
                      />
                      <div style={{
                        maxHeight: '240px',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                      }}>
                        {tabs
                          .filter((tab: any) => tab.title.toLowerCase().includes(tabSearchQuery.toLowerCase()))
                          .map((tab: any, idx: number) => {
                            return (
                              <div
                                key={`${tab.path}-${idx}`}
                                onClick={() => {
                                  onSelectTab(tab.path);
                                  setTabSearchOpen(false);
                                }}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  padding: '6px 8px',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  backgroundColor: tab.path === activeTabPath ? '#f1f5f9' : 'transparent',
                                  transition: 'all 0.15s ease',
                                }}
                                onMouseEnter={(e) => {
                                  if (tab.path !== activeTabPath) e.currentTarget.style.backgroundColor = '#f8fafc';
                                }}
                                onMouseLeave={(e) => {
                                  if (tab.path !== activeTabPath) e.currentTarget.style.backgroundColor = 'transparent';
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                                  <span style={{ display: 'inline-flex', flexShrink: 0 }}>
                                    {getTabIcon(tab.path)}
                                  </span>
                                  <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {tab.title}
                                    </span>
                                    <span style={{ fontSize: '0.65rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {tab.path}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onCloseTab(tab.path);
                                  }}
                                  style={{
                                    border: 'none',
                                    background: 'none',
                                    color: '#94a3b8',
                                    cursor: 'pointer',
                                    fontSize: '10px',
                                    padding: '4px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '50%',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#fee2e2';
                                    e.currentTarget.style.color = '#ef4444';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                    e.currentTarget.style.color = '#94a3b8';
                                  }}
                                >
                                  ✕
                                </button>
                              </div>
                            );
                          })}
                      </div>
                      {tabs && tabs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            onCloseAllTabs();
                            setTabSearchOpen(false);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            width: '100%',
                            padding: '6px',
                            backgroundColor: '#fff1f2',
                            border: '1px solid #fecaca',
                            borderRadius: '6px',
                            color: '#e11d48',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            marginTop: '4px',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#e11d48';
                            e.currentTarget.style.color = '#ffffff';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#fff1f2';
                            e.currentTarget.style.color = '#e11d48';
                          }}
                        >
                          ✕ Close All Tabs ({tabs.length})
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Horizontal Module Sub-Navigation Bar - Seamlessly Fixed & Docked with Tab Bar */}
            {!isDashboard && extendedNavItems.length > 0 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#ffffff',
                borderBottom: '1px solid #e2e8f0',
                padding: '0.4rem 1.25rem',
                minHeight: '44px',
                boxSizing: 'border-box',
                gap: '0.65rem'
              }}>
                {/* Parent Module Context Badge on the Left */}
                {activeParentItem && (
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 10px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: '#1E293B',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                  }}>
                    {activeParentItem.icon && (
                      <span style={{ display: 'inline-flex', width: '18px', height: '18px', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {React.isValidElement(activeParentItem.icon) ? (
                          React.cloneElement(activeParentItem.icon as React.ReactElement<any>, {
                            width: 18,
                            height: 18,
                            size: 18,
                            style: { width: '18px', height: '18px', display: 'block', maxWidth: '100%', maxHeight: '100%' }
                          })
                        ) : (
                          activeParentItem.icon
                        )}
                      </span>
                    )}
                    <span>{activeParentItem.label}</span>
                    <span style={{ color: '#94A3B8', fontWeight: 400, marginLeft: '2px' }}>/</span>
                  </div>
                )}

                {/* Left Scroll Button (Smart Overflow) */}
                {canScrollSubnavLeft && (
                  <button
                    type="button"
                    onClick={() => handleScrollSubnav('left')}
                    style={{
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      color: '#475569',
                      padding: 0,
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#F1F5F9';
                      e.currentTarget.style.color = '#1E293B';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#FFFFFF';
                      e.currentTarget.style.color = '#475569';
                    }}
                    title="Scroll Left"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                  </button>
                )}

                {/* Segmented Pill Track */}
                <div
                  ref={scrollContainerRef}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    flexGrow: 1,
                    overflowX: 'auto',
                    scrollbarWidth: 'none',
                    backgroundColor: '#F1F5F9',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    padding: '3px 4px',
                    boxSizing: 'border-box'
                  }}
                >
                  <style dangerouslySetInnerHTML={{
                    __html: `
                    div::-webkit-scrollbar {
                      display: none;
                    }
                  `}} />

                  {extendedNavItems.map((item: any) => {
                    const isActive = currentPath === item.path || currentPath.startsWith(item.path + '/');
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => onNavigate(item.path)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '5px 12px',
                          borderRadius: '7px',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '0.78rem',
                          fontWeight: isActive ? 700 : 500,
                          color: isActive ? '#FFFFFF' : '#475569',
                          backgroundColor: isActive ? '#17375E' : 'transparent',
                          boxShadow: isActive ? '0 2px 4px rgba(23, 55, 94, 0.18)' : 'none',
                          transition: 'all 0.15s ease',
                          userSelect: 'none',
                          whiteSpace: 'nowrap',
                          lineHeight: 1
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
                            e.currentTarget.style.color = '#0F172A';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = '#475569';
                          }
                        }}
                      >
                        {item.icon && (
                          <span style={{
                            display: 'inline-flex',
                            width: '16px',
                            height: '16px',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isActive ? '#FFFFFF' : '#64748B',
                            flexShrink: 0
                          }}>
                            {React.isValidElement(item.icon) ? (
                              React.cloneElement(item.icon as React.ReactElement<any>, {
                                width: 16,
                                height: 16,
                                size: 16,
                                style: { width: '16px', height: '16px', display: 'block', maxWidth: '100%', maxHeight: '100%' }
                              })
                            ) : (
                              item.icon
                            )}
                          </span>
                        )}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Scroll Button (Smart Overflow) */}
                {canScrollSubnavRight && (
                  <button
                    type="button"
                    onClick={() => handleScrollSubnav('right')}
                    style={{
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      color: '#475569',
                      padding: 0,
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#F1F5F9';
                      e.currentTarget.style.color = '#1E293B';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#FFFFFF';
                      e.currentTarget.style.color = '#475569';
                    }}
                    title="Scroll Right"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Content body wrapper */}
        <main style={{
          padding: isDashboard || isFullScreenTab ? '0' : '0.75rem 1.25rem',
          flex: 1,
          boxSizing: 'border-box',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          minHeight: 0,
          overflow: isFullScreenTab ? 'hidden' : 'auto',
          position: 'relative',
          display: isFullScreenTab ? 'flex' : undefined,
          flexDirection: isFullScreenTab ? 'column' : undefined,
        }}>
          {/* Apps Dashboard View */}
          <div style={{ width: '100%', height: '100%', display: isDashboard ? 'block' : 'none' }}>
            <AppsDashboard navItems={mainNavItems} onNavigate={onNavigate} />
          </div>

          {/* Open Tabs Container - preserved in background */}
          <div style={{
            width: '100%',
            maxWidth: '100%',
            minWidth: 0,
            height: '100%',
            minHeight: 0,
            flex: isFullScreenTab ? 1 : undefined,
            display: isDashboard ? 'none' : (isFullScreenTab ? 'flex' : 'block'),
            flexDirection: isFullScreenTab ? 'column' : undefined,
            overflow: isFullScreenTab ? 'hidden' : undefined,
          }}>
            {tabs.map((tab: any) => {
              const isTabActive = !isDashboard && tab.path === activeTabPath;
              return (
                <div
                  key={tab.path}
                  style={{
                    display: isTabActive ? (isFullScreenTab ? 'flex' : 'block') : 'none',
                    width: '100%',
                    maxWidth: '100%',
                    minWidth: 0,
                    height: '100%',
                    minHeight: 0,
                    flex: isFullScreenTab ? 1 : undefined,
                    flexDirection: isFullScreenTab ? 'column' : undefined,
                    overflow: isFullScreenTab ? 'hidden' : undefined,
                  }}
                >
                  <TabContentWrapper tab={tab} isActive={isTabActive} />
                </div>
              );
            })}
          </div>
        </main>
      </div>
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        activePath={currentPath}
        onNavigate={onNavigate}
      />
      <VersionModal
        isOpen={versionModalOpen}
        onClose={() => setVersionModalOpen(false)}
        uiVersion={uiVersion}
        cacheId={cacheId}
        backendVersion={backendVersion}
        onCheckUpdates={checkForUpdates}
        onCopyInfo={copySystemInfo}
        updateReady={updateReady}
      />
      <ShortcutProvider>{null}</ShortcutProvider>
    </div>
  );
};
