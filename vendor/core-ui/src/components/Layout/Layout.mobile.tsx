import React, { useState, useEffect, useRef } from 'react';
import { LayoutProps } from './Layout';
import { AppsDashboard } from './AppsDashboard';
import { MobileSubAgentHub } from './MobileSubAgentHub';
import { useAppVersion } from '../../hooks/useAppVersion';
import { VersionModal } from '../VersionModal';
import { SystemDiagnosticsModal } from '../SystemDiagnostics';
import { Dashboard3DIcon } from '../icons3d';
import { useShortcutAction, ShortcutProvider } from '../../shortcuts';
import { ArrowLeft, MessageSquare, Bell, Settings, User, X } from 'lucide-react';
import { DownloadIcon, LogOutIcon, RefreshIcon, SearchIcon } from '../../icons';

export const LayoutMobile: React.FC<any> = ({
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
  unreadCount = 0,
  onOpenNotifications,
}) => {
  const isDashboard = currentPath === '/dashboard' || currentPath === '/';
  const isAgentHub = currentPath.startsWith('/agent/');
  const activeAgentId = isAgentHub ? decodeURIComponent(currentPath.slice('/agent/'.length).split('?')[0]) : null;
  const activeAgentItem = activeAgentId ? navItems.find((item: any) => item.id === activeAgentId && !item.parentId) || null : null;
  const activeAgentSubNavs = activeAgentId ? navItems.filter((item: any) => item.parentId === activeAgentId) : [];
  const mainNavItems = navItems.filter(item => !item.parentId);

  const getActiveParentId = (path: string, items: any[]) => {
    if (path === '/' || path === '/dashboard') return null;

    // 1. Exact match for child item with parentId
    const exactChild = items.find(item => item.path === path && item.parentId);
    if (exactChild) return exactChild.parentId;

    // 2. Exact match for parent item (with no parentId) that has children
    const exactParent = items.find(item => item.path === path && !item.parentId);
    if (exactParent && items.some(child => child.parentId === exactParent.id)) {
      return exactParent.id;
    }

    // 3. Prefix match for child items (e.g. /products/123 matches /products)
    const prefixChild = items.find(item => item.path !== '/' && item.path !== '/dashboard' && (path.startsWith(item.path + '/') || path.startsWith(item.path + '?')));
    if (prefixChild && prefixChild.parentId) return prefixChild.parentId;

    // 4. Prefix match for parent items that have children
    const prefixParent = items.find(item => item.path !== '/' && item.path !== '/dashboard' && (path.startsWith(item.path + '/') || path.startsWith(item.path + '?')));
    if (prefixParent && items.some(child => child.parentId === prefixParent.id)) {
      return prefixParent.id;
    }

    return null;
  };

  const activeParentId = getActiveParentId(currentPath, navItems);
  const activeSubNavs = activeParentId ? navItems.filter(item => item.parentId === activeParentId) : [];
  const activeSubNavItem = navItems.find(
    (item: any) =>
      item.path !== '/' &&
      item.path !== '/dashboard' &&
      (currentPath === item.path || currentPath.startsWith(item.path + '/') || currentPath.startsWith(item.path + '?'))
  ) || null;
  const activeParentItem = activeParentId
    ? navItems.find((item: any) => item.id === activeParentId && !item.parentId) || null
    : (activeSubNavItem && !activeSubNavItem.parentId ? activeSubNavItem : null);
  const isSamwadRoute = currentPath.startsWith('/samwad');
  const showSubAgentTopBar = !isDashboard && !isAgentHub && !isSamwadRoute;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [diagOpen, setDiagOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const onOpenDiag = () => setDiagOpen(true);
    window.addEventListener('geeksman:open-diagnostics', onOpenDiag);
    return () => window.removeEventListener('geeksman:open-diagnostics', onOpenDiag);
  }, []);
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

  useShortcutAction(
    'global.mobile_search.close',
    () => setSearchOpen(false),
    {
      scope: 'global',
      defaultShortcut: 'escape',
      label: 'Close Mobile Search',
      allowInInput: true,
      enabled: searchOpen,
    }
  );

  useEffect(() => {
    setSearchOpen(false);
    setSearchQuery('');
    searchInputRef.current?.blur();
  }, [currentPath]);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredSearchItems = trimmedQuery.length === 0 ? [] : searchItems.filter(item => {
    return (
      item.title.toLowerCase().includes(trimmedQuery) ||
      (item.description && item.description.toLowerCase().includes(trimmedQuery)) ||
      (item.keywords && item.keywords.some(kw => kw.toLowerCase().includes(trimmedQuery)))
    );
  });

  const categories = Array.from(new Set(filteredSearchItems.map(item => item.category))) as string[];

  const topBarStyle: React.CSSProperties = {
    height: '60px',
    width: '100%',
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 20,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 1rem',
    boxSizing: 'border-box',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: '#ffffff',
  };

  const mobileNavContainer: React.CSSProperties = {
    position: 'fixed',
    top: '60px',
    left: 0,
    width: '100%',
    backgroundColor: 'var(--bg-secondary)',
    borderBottom: '1px solid var(--border-color)',
    display: menuOpen ? 'block' : 'none',
    zIndex: 19,
    padding: '1rem 0',
  };

  const bottomTabBarStyle: React.CSSProperties = {
    height: '60px',
    width: '100%',
    position: 'fixed',
    bottom: 0,
    left: 0,
    zIndex: 20,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    boxSizing: 'border-box',
    borderTop: '1px solid var(--border-color)',
  };

  const mainContentStyle: React.CSSProperties = {
    paddingTop: '0',
    paddingBottom: '70px',
    paddingLeft: '0',
    paddingRight: '0',
    minHeight: '100vh',
    boxSizing: 'border-box',
    backgroundColor: 'var(--bg-primary)',
    overflowY: 'auto',
  };

  const getTabItemStyle = (isActive: boolean): React.CSSProperties => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.25rem',
    cursor: 'pointer',
    color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
    fontSize: '0.75rem',
  });

  const getMenuItemStyle = (isActive: boolean): React.CSSProperties => ({
    padding: '0.75rem 1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    color: isActive ? 'var(--accent)' : 'var(--text-primary)',
    fontSize: '0.95rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
  });

  // Display top priority items in bottom bar, others via drawer
  const bottomItems = navItems.slice(0, 4);

  const isFormRoute = currentPath.endsWith('/new') || currentPath.includes('/create') || currentPath.endsWith('/edit') || currentPath.includes('/new?') || currentPath.includes('/edit?');
  const [isNavHiddenByEvent, setIsNavHiddenByEvent] = useState(false);

  useEffect(() => {
    const handleToggleNav = (e: any) => {
      setIsNavHiddenByEvent(Boolean(e.detail?.hide));
    };
    window.addEventListener('geeksman:hide-bottom-nav', handleToggleNav as EventListener);
    return () => {
      window.removeEventListener('geeksman:hide-bottom-nav', handleToggleNav as EventListener);
    };
  }, []);

  const shouldHideNavbar = isNavHiddenByEvent || isFormRoute || isAgentHub || showSubAgentTopBar || isSamwadRoute;

  const SUBNAV_GRADIENTS = [
    'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', // Blue
    'linear-gradient(135deg, #10b981 0%, #059669 100%)', // Emerald
    'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', // Purple
    'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', // Amber
    'linear-gradient(135deg, #ec4899 0%, #db2777 100%)', // Pink
    'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', // Cyan
    'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)', // Indigo
    'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)', // Rose
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse-dot {
          0% { transform: scale(0.85); opacity: 0.6; }
          50% { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(0.85); opacity: 0.6; }
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
      {/* Top Header Bar - Hidden on WhatsApp-style Main Agents Dashboard, Sub-Agent Hub, and inside individual apps */}
      {false && isDashboard && (
        <header className="glass" style={topBarStyle}>
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              flex: 1,
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.4rem 0.8rem',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-secondary)',
                fontSize: '0.8rem',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <SearchIcon strokeWidth={2.5} style={{ width: '13px', height: '13px', color: 'var(--text-secondary)' }} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  setSearchOpen(val.trim().length > 0);
                }}
                onFocus={() => {
                  if (searchQuery.trim().length > 0) {
                    setSearchOpen(true);
                  }
                }}
                style={{
                  flex: 1,
                  border: 'none',
                  backgroundColor: 'transparent',
                  fontSize: '0.8rem',
                  outline: 'none',
                  color: 'var(--text-primary)',
                  padding: 0,
                  width: '100%',
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchQuery('');
                    setSearchOpen(false);
                    searchInputRef.current?.blur();
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* PWA Update Action Icon */}
          {showUpdateBanner && (
            <div
              onClick={onUpdate}
              style={{
                cursor: 'pointer',
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                backgroundColor: '#3b82f6',
                boxShadow: '0 0 8px #3b82f6',
                marginRight: '0.5rem',
                animation: 'pulse-dot 1.5s infinite ease-in-out',
              }}
              title="Update Available! Click to reload."
            >
              <RefreshIcon width="14" height="14" strokeWidth="3" />
            </div>
          )}

          {/* PWA Install Action Icon */}
          {showInstallBanner && (
            <div
              onClick={onInstall}
              style={{
                cursor: 'pointer',
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                backgroundColor: '#e15b13',
                boxShadow: '0 0 8px #e15b13',
                marginRight: '0.5rem',
                animation: 'pulse-dot 2s infinite ease-in-out',
              }}
              title="Install App"
            >
              <DownloadIcon width="14" height="14" strokeWidth="3" />
            </div>
          )}
        </header>
      )}

      {/* Fixed WhatsApp-style Sub-Agent Top Bar when inside any sub-agent/app */}
      {showSubAgentTopBar && (
        <header
          data-testid="whatsapp-subagent-topbar"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: '56px',
            zIndex: 30,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 12px',
            backgroundColor: '#008069',
            color: '#FFFFFF',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.14)',
            boxSizing: 'border-box',
          }}
        >
          <button
            type="button"
            data-testid="whatsapp-subagent-back-btn"
            aria-label="Back"
            onClick={() => {
              if (activeParentId && activeSubNavs.length > 0) {
                onNavigate(`/agent/${encodeURIComponent(activeParentId)}`);
              } else {
                onNavigate('/dashboard');
              }
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              color: '#FFFFFF',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <ArrowLeft size={20} />
          </button>

          {(activeSubNavItem?.icon || activeParentItem?.icon) && (
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: activeSubNavItem?.bgGradient || activeParentItem?.bgGradient || 'rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                flexShrink: 0,
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.22)',
              }}
            >
              {activeSubNavItem?.icon || activeParentItem?.icon}
            </div>
          )}

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                lineHeight: 1.2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {activeSubNavItem?.label || activeParentItem?.label || 'Workspace'}
            </div>
            {activeParentItem && activeSubNavItem && activeParentItem.id !== activeSubNavItem.id && (
              <div
                style={{
                  fontSize: '0.7rem',
                  opacity: 0.85,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {activeParentItem.label}
              </div>
            )}
          </div>
        </header>
      )}

      {/* Main Content */}
      <main style={{
        ...mainContentStyle,
        height: (isDashboard || isAgentHub) ? undefined : '100dvh',
        paddingLeft: '0',
        paddingRight: '0',
        paddingTop: showSubAgentTopBar ? '56px' : '0',
        paddingBottom: shouldHideNavbar ? '0' : '80px',
        transition: 'padding-bottom 0.25s ease, padding-top 0.25s ease',
      }}>
        {isDashboard ? (
          <AppsDashboard
            navItems={mainNavItems}
            allNavItems={navItems}
            searchItems={searchItems}
            onNavigate={onNavigate}
            userEmail={userEmail}
            onLogout={onLogout}
            showUpdateBanner={showUpdateBanner}
            onUpdate={onUpdate}
            showInstallBanner={showInstallBanner}
            onInstall={onInstall}
          />
        ) : isAgentHub ? (
          <MobileSubAgentHub
            agent={activeAgentItem}
            subNavs={activeAgentSubNavs}
            searchItems={searchItems}
            onNavigate={onNavigate}
          />
        ) : (
          children
        )}
      </main>

      {/* Bottom Navigation Bar: WhatsApp-style fixed bar on /dashboard, floating sub-nav bar inside apps */}
      {isDashboard ? (
        <>
        <nav
          data-testid="whatsapp-bottom-nav"
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: '62px',
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid #E2E8F0',
            boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.05)',
            zIndex: 25,
            display: shouldHideNavbar ? 'none' : 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            padding: '4px 8px',
          }}
        >
          <button
            type="button"
            data-testid="whatsapp-bottom-tab-agents"
            onClick={() => onNavigate('/dashboard')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              flex: 1,
              color: '#008069',
            }}
          >
            <div
              style={{
                padding: '4px 16px',
                borderRadius: '16px',
                backgroundColor: '#D9FDD3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MessageSquare size={18} strokeWidth={2.3} />
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>Agents</span>
          </button>

          <button
            type="button"
            data-testid="whatsapp-bottom-tab-alerts"
            onClick={() => onOpenNotifications && onOpenNotifications()}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              flex: 1,
              color: '#54656F',
              position: 'relative',
            }}
          >
            <div style={{ padding: '4px 16px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bell size={18} strokeWidth={2} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '2px',
                    right: '10px',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#25D366',
                  }}
                />
              )}
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 600 }}>Alerts</span>
          </button>

          <button
            type="button"
            data-testid="whatsapp-bottom-tab-settings"
            onClick={() => {
              const settingsParent = navItems.find(
                (n: any) => !n.parentId && (n.section === 'settings' || (n.id || '').toLowerCase().includes('setting') || (n.label || '').toLowerCase().includes('setting'))
              );
              if (settingsParent) {
                const hasSubs = navItems.some((c: any) => c.parentId === settingsParent.id);
                onNavigate(hasSubs && settingsParent.id ? `/agent/${encodeURIComponent(settingsParent.id)}` : settingsParent.path);
              } else {
                onNavigate('/settings/portal');
              }
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              flex: 1,
              color: '#54656F',
            }}
          >
            <div style={{ padding: '4px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Settings size={18} strokeWidth={2} />
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 600 }}>Settings</span>
          </button>

          <button
            type="button"
            data-testid="whatsapp-bottom-tab-profile"
            onClick={() => setProfileOpen(true)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              flex: 1,
              color: profileOpen ? '#008069' : '#54656F',
            }}
          >
            <div style={{ padding: '4px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={18} strokeWidth={2} />
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 600 }}>Profile</span>
          </button>
        </nav>

        {/* Profile & Logout Bottom Sheet */}
        {profileOpen && (
          <div
            data-testid="whatsapp-profile-sheet"
            onClick={() => setProfileOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              backgroundColor: 'rgba(15, 23, 42, 0.4)',
              display: 'flex',
              alignItems: 'flex-end',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                backgroundColor: '#FFFFFF',
                borderTopLeftRadius: '20px',
                borderTopRightRadius: '20px',
                padding: '20px 16px 28px',
                boxShadow: '0 -4px 24px rgba(0, 0, 0, 0.14)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      backgroundColor: '#008069',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '1.1rem',
                      flexShrink: 0,
                    }}
                  >
                    {userEmail ? userEmail[0].toUpperCase() : 'U'}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#111B21' }}>
                      {userEmail ? userEmail.split('@')[0] : 'Logged In User'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#667781', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {userEmail || 'Active Session'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close profile"
                  onClick={() => setProfileOpen(false)}
                  style={{ border: 'none', background: '#F0F2F5', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#54656F' }}
                >
                  <X size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setVersionModalOpen(true);
                }}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  color: '#111B21',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                System & App Version ({uiVersion})
              </button>

              {onLogout && (
                <button
                  type="button"
                  data-testid="whatsapp-profile-logout"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#DC2626',
                    fontSize: '0.92rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <LogOutIcon width="16" height="16" strokeWidth="2.2" />
                  Logout
                </button>
              )}
            </div>
          </div>
        )}
        </>
      ) : (
      <footer className="glass hide-scrollbar" style={{
        position: 'fixed',
        bottom: '10px',
        left: '6px',
        right: '6px',
        height: '48px',
        backgroundColor: '#ffffff',
        borderRadius: '24px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.09)',
        zIndex: 20,
        display: 'flex',
        overflowX: 'auto',
        overflowY: 'hidden',
        justifyContent: (activeSubNavs.length > 0 ? (activeSubNavs.length + 1) : mainNavItems.length) <= 5 ? 'space-around' : 'flex-start',
        alignItems: 'center',
        padding: '0 6px',
        gap: '2px',
        whiteSpace: 'nowrap',
        scrollbarWidth: 'none',
        WebkitOverflowScrolling: 'touch',
        transform: shouldHideNavbar ? 'translateY(120px)' : 'translateY(0)',
        opacity: shouldHideNavbar ? 0 : 1,
        pointerEvents: shouldHideNavbar ? 'none' : 'auto',
        transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease',
      }}>
        {activeSubNavs.length > 0 ? (
          <>
            {/* Apps / Dashboard Home button */}
            <div
              onClick={() => onNavigate('/dashboard')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flex: (activeSubNavs.length + 1) <= 5 ? 1 : '0 0 58px',
                minWidth: (activeSubNavs.length + 1) <= 5 ? 0 : '58px',
                height: '100%',
                padding: '2px 0',
                opacity: isDashboard ? 1 : 0.8,
                transition: 'opacity var(--transition-fast)',
              }}
              title="All Applications"
            >
              <div style={{
                width: '22px',
                height: '22px',
                borderRadius: '5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1px',
                boxShadow: isDashboard ? '0 2px 5px rgba(0,0,0,0.18)' : 'none',
                transform: isDashboard ? 'scale(1.05)' : 'scale(1)',
                transition: 'transform 0.15s ease',
              }}>
                <Dashboard3DIcon size={19} />
              </div>
              <span style={{ 
                fontSize: '0.58rem', 
                fontWeight: isDashboard ? 700 : 500,
                lineHeight: '1.1',
                maxWidth: '56px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                textAlign: 'center',
                color: isDashboard ? '#1f2937' : '#64748b'
              }}>
                Apps
              </span>
            </div>

            {/* App Subnavigation Tabs */}
            {activeSubNavs.map((sub, idx) => {
              const isActive = currentPath === sub.path || (sub.path !== '/' && (currentPath.startsWith(sub.path + '/') || currentPath.startsWith(sub.path + '?')));

              return (
                <div
                  key={`${sub.id || sub.path}-${idx}`}
                  ref={(el) => {
                    if (isActive && el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                    }
                  }}
                  onClick={() => onNavigate(sub.path)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flex: (activeSubNavs.length + 1) <= 5 ? 1 : '0 0 58px',
                    minWidth: (activeSubNavs.length + 1) <= 5 ? 0 : '58px',
                    height: '100%',
                    padding: '2px 0',
                    opacity: isActive ? 1 : 0.75,
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <div style={{
                    width: '22px',
                    height: '22px',
                    background: 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isActive ? '#2563eb' : '#64748b',
                    marginBottom: '1px',
                    transform: isActive ? 'scale(1.1)' : 'scale(1)',
                    transition: 'transform 0.15s ease',
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '20px',
                      height: '20px',
                    }}>
                      {React.isValidElement(sub.icon) && typeof sub.icon.type === 'string' && sub.icon.type !== 'svg' ? (
                        sub.icon
                      ) : React.isValidElement(sub.icon) ? (
                        React.cloneElement(sub.icon as React.ReactElement<any>, { 
                          style: { 
                            color: isActive ? '#2563eb' : '#64748b',
                            width: '100%',
                            height: '100%',
                            display: 'block'
                          } 
                        })
                      ) : (
                        sub.icon
                      )}
                    </div>
                  </div>
                  <span style={{ 
                    fontSize: '0.58rem', 
                    fontWeight: isActive ? 700 : 500,
                    lineHeight: '1.1',
                    maxWidth: '68px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    textAlign: 'center',
                    color: isActive ? '#2563eb' : '#64748b'
                  }}>
                    {sub.label}
                  </span>
                </div>
              );
            })}
          </>
        ) : (
          mainNavItems.map((item, idx) => {
            const isActive = currentPath === item.path || (item.path === '/dashboard' && isDashboard);
            return (
              <div
                key={`${item.id || item.path}-${idx}`}
                ref={(el) => {
                  if (isActive && el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                  }
                }}
                onClick={() => {
                  onNavigate(item.path);
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flex: mainNavItems.length <= 5 ? 1 : '0 0 58px',
                  minWidth: mainNavItems.length <= 5 ? 0 : '58px',
                  height: '100%',
                  padding: '2px 0',
                  opacity: isActive ? 1 : 0.75,
                  transition: 'opacity var(--transition-fast)',
                }}
              >
                {/* Icon block */}
                <div style={{
                  width: '22px',
                  height: '22px',
                  background: 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isActive ? '#2563eb' : '#64748b',
                  marginBottom: '1px',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '20px',
                    height: '20px',
                  }}>
                    {React.isValidElement(item.icon) && typeof item.icon.type === 'string' && item.icon.type !== 'svg' ? (
                      item.icon
                    ) : React.isValidElement(item.icon) ? (
                      React.cloneElement(item.icon as React.ReactElement<any>, { 
                        style: { 
                          color: isActive ? '#2563eb' : '#64748b',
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
                  fontSize: '0.58rem', 
                  fontWeight: isActive ? 700 : 500,
                  lineHeight: '1.1',
                  maxWidth: '56px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  textAlign: 'center',
                  color: isActive ? '#2563eb' : '#64748b'
                }}>
                  {item.label}
                </span>
              </div>
            );
          })
        )}
      </footer>
      )}

      {/* Inline Search Dropdown Overlay */}
      {searchOpen && searchQuery.trim().length > 0 && (
        <div style={{
          position: 'fixed',
          top: '60px',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.35)',
          backdropFilter: 'blur(2px)',
          zIndex: 18,
        }}
        onClick={() => {
          setSearchOpen(false);
          setSearchQuery('');
          searchInputRef.current?.blur();
        }}
        >
          <div style={{
            position: 'absolute',
            top: '8px',
            left: '1rem',
            right: '1rem',
            maxHeight: 'calc(100vh - 140px)',
            backgroundColor: 'var(--bg-primary)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-xl)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
          onClick={(e) => e.stopPropagation()}
          >
            {/* Search Results */}
            <div style={{ overflowY: 'auto', padding: '0.85rem' }}>
              {filteredSearchItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  No results found for "{searchQuery}"
                </div>
              ) : (
                categories.map(category => (
                  <div key={category} style={{ marginBottom: '0.85rem' }}>
                    <div style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: 'var(--accent)',
                      marginBottom: '0.35rem',
                      letterSpacing: '0.05em'
                    }}>
                      {category}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                      {filteredSearchItems.filter(item => item.category === category).map(item => (
                        <div
                          key={item.id}
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery('');
                            item.action((path) => onNavigate(path));
                          }}
                          style={{
                            padding: '0.5rem 0.6rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            transition: 'background var(--transition-fast)',
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {item.title}
                          </div>
                          {item.description && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.05rem' }}>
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
        </div>
      )}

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
      <SystemDiagnosticsModal
        key={`erp-diag-m-${diagOpen ? 'open' : 'closed'}`}
        isOpen={diagOpen}
        onClose={() => setDiagOpen(false)}
        appVersion={uiVersion}
        cacheId={cacheId}
      />
      <ShortcutProvider>{null}</ShortcutProvider>
    </div>
  );
};
