import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, matchPath } from 'react-router-dom';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useLogout } from '../../hooks/useAuth';
import { UIRegistry } from '../../registry/registry';
import { apiClient } from '../../api/client';
import { useNotification } from '@geeksman/notification';
import { useToast } from '../Toast/Toast';
import { hasDirtyTabGuard, checkDirtyTabs } from '../../hooks/useUnsavedChangesGuard';
import { NavItem, LayoutTab, resolveTabTitle } from './LayoutTabUtils';
import { triggerRuntimeUpdate } from '../../hooks/useProfileView';

export function useLayout(children: React.ReactNode, customNavItems?: NavItem[]) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [tabCloseConfirm, setTabCloseConfirm] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

  const [registryNavItems, setRegistryNavItems] = useState<NavItem[]>(() =>
    UIRegistry.getNavItems().map(item => ({
      id: item.id,
      label: item.label,
      path: item.path,
      icon: item.icon,
      section: item.section,
      parentId: item.parentId,
      bgGradient: item.bgGradient,
      sublabel: item.sublabel,
      iconColor: item.iconColor,
      requiredPermission: item.requiredPermission,
    }))
  );

  useEffect(() => {
    if (customNavItems) return;
    return UIRegistry.subscribe(() => {
      setRegistryNavItems(
        UIRegistry.getNavItems().map(item => ({
          id: item.id,
          label: item.label,
          path: item.path,
          icon: item.icon,
          section: item.section,
          parentId: item.parentId,
          bgGradient: item.bgGradient,
          sublabel: item.sublabel,
          iconColor: item.iconColor,
          requiredPermission: item.requiredPermission,
        }))
      );
    });
  }, [customNavItems]);

  const [userPermissions, setUserPermissions] = useState<string[]>(() => {
    const cached = localStorage.getItem('user_permissions');
    return cached ? JSON.parse(cached) : [];
  });

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const token = localStorage.getItem('token');
        const bridge = UIRegistry.getCoreDataBridge();
        if (!token || !bridge.fetchMyPermissions) return;
        const permKeys = await bridge.fetchMyPermissions();
        localStorage.setItem('user_permissions', JSON.stringify(permKeys));
        setUserPermissions(permKeys);
      } catch (err) {
        console.error('Failed to fetch user permissions:', err);
      }
    };
    fetchPermissions();
  }, []);

  const rawNavItems: NavItem[] = customNavItems || registryNavItems;
  const navItems = rawNavItems.filter(item => {
    if (item.requiredPermission && !userPermissions.includes('*') && !userPermissions.includes(item.requiredPermission)) {
      return false;
    }
    const lowerId = item.id?.toLowerCase() || '';
    const lowerLabel = item.label?.toLowerCase() || '';
    if (lowerId.includes('requisition') || lowerLabel.includes('requisition')) return false;
    if (lowerId.includes('rfq') || lowerLabel.includes('rfq')) return false;
    if (lowerId.includes('pricing') || lowerLabel.includes('pricing') || (lowerLabel.includes('quotation') && !item.parentId)) return false;
    return true;
  });

  const sortedNavItems = React.useMemo(() => {
    return [...navItems].sort((a, b) => {
      const isASettings = a.section === 'settings' || a.id === 'tenant-settings' || a.label.toLowerCase() === 'settings';
      const isBSettings = b.section === 'settings' || b.id === 'tenant-settings' || b.label.toLowerCase() === 'settings';
      if (isASettings && !isBSettings) return 1;
      if (!isASettings && isBSettings) return -1;
      return 0;
    });
  }, [navItems]);

  const finalNavItems = React.useMemo(() => {
    return sortedNavItems.length > 0 ? sortedNavItems : [
      { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: '📊', section: 'main' as const },
      { id: 'tenant-setup', label: 'New Tenant', path: '/tenant-setup', icon: '🏢', section: 'main' as const },
    ];
  }, [sortedNavItems]);

  const { logout } = useLogout();
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [updateAvailable, setUpdateAvailable] = useState<boolean>(false);
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [installDismissed, setInstallDismissed] = useState<boolean>(false);
  const [updateDismissed, setUpdateDismissed] = useState<boolean>(false);

  const [tabs, setTabs] = useState<LayoutTab[]>([]);
  const [activeTabPath, setActiveTabPath] = useState<string>('/dashboard');
  const tabsRef = React.useRef<LayoutTab[]>([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }, [activeTabPath]);

  const routes = UIRegistry.getRoutes();

  useEffect(() => {
    const cleanPath = location.pathname;
    const fullPath = location.pathname + (location.search || '');
    if (cleanPath === '/login') return;

    let matchedRoute: (typeof routes)[number] | null = null;
    let matchedParams: Record<string, string | undefined> = {};
    let matchedPattern = '';

    for (const r of routes) {
      const match = matchPath({ path: r.path, end: true }, cleanPath);
      if (match) {
        matchedRoute = r;
        matchedParams = match.params;
        matchedPattern = r.path;
        break;
      }
    }

    setTabs(prev => {
      const currentList = tabsRef.current.length > 0 ? tabsRef.current : prev;
      if (currentList.some(t => t.path === cleanPath)) {
        tabsRef.current = currentList;
        return currentList;
      }
      if (matchedRoute) {
        const result = [
          ...currentList,
          {
            path: cleanPath,
            title: resolveTabTitle(fullPath, finalNavItems, routes),
            element: matchedRoute.element,
            pattern: matchedPattern,
            params: matchedParams,
          },
        ];
        tabsRef.current = result;
        return result;
      }
      tabsRef.current = currentList;
      return currentList;
    });
    setActiveTabPath(cleanPath);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, finalNavItems]);

  useEffect(() => {
    const handleUpdateTabTitle = (e: any) => {
      const detail = e.detail;
      if (!detail?.title) return;
      const targetPath = detail.path || location.pathname;
      setTabs(prev => {
        const next = prev.map(t => (t.path === targetPath ? { ...t, title: detail.title } : t));
        tabsRef.current = next;
        return next;
      });
    };
    window.addEventListener('update_tab_title', handleUpdateTabTitle);
    return () => window.removeEventListener('update_tab_title', handleUpdateTabTitle);
  }, [location.pathname]);

  const performCloseTab = (pathClose: string, destinationPath?: string) => {
    let cleanClose = (pathClose || '').split('?')[0];
    if (cleanClose.startsWith('#')) cleanClose = cleanClose.replace(/^#/, '');

    const current = tabsRef.current;
    let index = current.findIndex(t => t.path === cleanClose || t.path === pathClose || t.path === `#${cleanClose}`);
    if (index === -1 && (cleanClose === '/' || !cleanClose)) {
      const activePath = activeTabPath || location.pathname;
      index = current.findIndex(t => t.path === activePath);
      cleanClose = activePath;
    }
    if (index === -1) {
      if (destinationPath) navigate(destinationPath);
      return;
    }

    const matchedTab = current[index];
    const newTabs = current.filter((_, i) => i !== index);
    tabsRef.current = newTabs;
    setTabs(newTabs);

    const isCurrentActive = location.pathname === matchedTab.path || activeTabPath === matchedTab.path;
    if (isCurrentActive || destinationPath) {
      const nextPath = destinationPath || (newTabs.length > 0 ? newTabs[Math.min(index, newTabs.length - 1)].path : '/dashboard');
      navigate(nextPath);
    }
  };

  const handleCloseTab = (pathClose: string, destinationPath?: string) => {
    let cleanClose = (pathClose || '').split('?')[0];
    if (cleanClose.startsWith('#')) cleanClose = cleanClose.replace(/^#/, '');
    const targetPath = (cleanClose && cleanClose !== '/') ? cleanClose : (activeTabPath || location.pathname);
    const guard = hasDirtyTabGuard(targetPath);
    if (guard.dirty) {
      setTabCloseConfirm({
        title: 'Discard unsaved changes?',
        message: guard.message || 'This tab has unsaved changes. Closing it now will discard your work.',
        onConfirm: () => {
          setTabCloseConfirm(null);
          performCloseTab(pathClose, destinationPath);
        },
      });
      return;
    }
    performCloseTab(pathClose, destinationPath);
  };

  const performCloseAllTabs = () => {
    const dashTab = tabsRef.current.find(t => t.path === '/dashboard');
    if (dashTab) {
      tabsRef.current = [dashTab];
      setTabs([dashTab]);
    } else {
      const dashRoute = routes.find(r => r.path === '/dashboard');
      const defaultTab: LayoutTab = {
        path: '/dashboard',
        title: 'Dashboard',
        element: dashRoute ? dashRoute.element : null,
        pattern: '/dashboard',
        params: {},
      };
      tabsRef.current = [defaultTab];
      setTabs([defaultTab]);
    }
    navigate('/dashboard');
  };

  const handleCloseAllTabs = () => {
    const guard = checkDirtyTabs(tabsRef.current.map(t => t.path));
    if (guard.dirty) {
      setTabCloseConfirm({
        title: 'Discard unsaved changes?',
        message: guard.message || 'One or more open tabs have unsaved changes. Close all tabs anyway?',
        onConfirm: () => {
          setTabCloseConfirm(null);
          performCloseAllTabs();
        },
      });
      return;
    }
    performCloseAllTabs();
  };

  useEffect(() => {
    const handleCloseTabEvent = (e: any) => {
      let rawPath = e.detail?.path;
      if ((!rawPath || rawPath === '/') && typeof window !== 'undefined' && window.location.hash) {
        const hashPart = window.location.hash.replace(/^#/, '').split('?')[0];
        if (hashPart) rawPath = hashPart;
      }
      const targetPath = (rawPath && rawPath !== '/') ? rawPath : (activeTabPath || location.pathname);
      handleCloseTab(targetPath, e.detail?.destination || e.detail?.nextPath);
    };
    const handleCloseAllTabsEvent = () => handleCloseAllTabs();
    window.addEventListener('close_tab', handleCloseTabEvent);
    window.addEventListener('close_all_tabs', handleCloseAllTabsEvent);
    return () => {
      window.removeEventListener('close_tab', handleCloseTabEvent);
      window.removeEventListener('close_all_tabs', handleCloseAllTabsEvent);
    };
  }, [location.pathname, activeTabPath]);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        setSwRegistration(reg);
        if (reg.waiting) setUpdateAvailable(true);
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                setUpdateAvailable(true);
              }
            });
          }
        });
      });
    }

    const isDesktopMode = !!(window as any).wails || window.location.hostname === 'wails' || window.location.protocol === 'wails:' || window.location.hostname.includes('wails');
    if (!isDesktopMode) {
      return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    }

    const checkUpdates = async () => {
      const token = localStorage.getItem('token');
      const bridge = UIRegistry.getCoreDataBridge();
      if (!token || !bridge.checkTenantUpdates) return;
      try {
        const data = await bridge.checkTenantUpdates();
        if (data?.update_available) {
          setUpdateAvailable(true);
          if ('Notification' in window) {
            const trigger = () => {
              new Notification('Geeksman OS Update Available', {
                body: `A new version ${data.latest_version} is ready. Click the update icon in the sidebar to update.`,
                icon: '/favicon.png',
              });
            };
            if (Notification.permission === 'granted') trigger();
            else if (Notification.permission !== 'denied') {
              Notification.requestPermission().then(p => { if (p === 'granted') trigger(); });
            }
          }
        }
      } catch (err) {
        console.error('Failed to auto-check updates', err);
      }
    };

    const initialCheckTimeout = setTimeout(checkUpdates, 5000);
    const updateInterval = setInterval(checkUpdates, 10 * 60 * 1000);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      clearTimeout(initialCheckTimeout);
      clearInterval(updateInterval);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleUpdate = async () => {
    const isDesktopMode = !!(window as any).wails || window.location.hostname === 'wails' || window.location.protocol === 'wails:' || window.location.hostname.includes('wails');
    if (isDesktopMode) {
      try {
        await triggerRuntimeUpdate();
        setUpdateAvailable(false);
      } catch (err: any) {
        const errMsg = err.response?.data?.message || err.response?.data?.error?.message || err.message;
        showToast(`Failed to trigger update: ${errMsg}`, 'error');
      }
    } else {
      if (swRegistration?.waiting) swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      else if (swRegistration) swRegistration.update().catch(err => console.error('Failed to trigger service worker update', err));
      setUpdateAvailable(false);
      window.location.reload();
    }
  };

  const { unreadCount } = useNotification();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navigateHash = (path: string) => {
    if (path && typeof window !== 'undefined') {
      const clean = path.split('?')[0];
      const targetHash = '#' + (clean.startsWith('/') ? clean : '/' + clean);
      if (window.location.hash !== targetHash) window.location.hash = targetHash;
    }
    navigate(path);
  };

  return {
    isDesktop,
    navigate,
    drawerOpen,
    setDrawerOpen,
    tabCloseConfirm,
    setTabCloseConfirm,
    installPrompt,
    installDismissed,
    setInstallDismissed,
    handleInstall,
    updateAvailable,
    updateDismissed,
    setUpdateDismissed,
    handleUpdate,
    layoutProps: {
      navItems: finalNavItems,
      currentPath: location.pathname,
      onNavigate: navigateHash,
      userEmail: localStorage.getItem('user_email') || 'admin@geeksman.com',
      onLogout: () => logout(),
      children,
      searchItems: UIRegistry.getSearchItems(),
      showInstallBanner: !!installPrompt && !installDismissed,
      onInstall: handleInstall,
      showUpdateBanner: updateAvailable && !updateDismissed,
      onUpdate: handleUpdate,
      tabs,
      activeTabPath,
      onCloseTab: handleCloseTab,
      onCloseAllTabs: handleCloseAllTabs,
      onSelectTab: navigateHash,
      unreadCount,
      onOpenNotifications: () => setDrawerOpen(true),
    },
  };
}
