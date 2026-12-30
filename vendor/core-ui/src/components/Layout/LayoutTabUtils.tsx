import React from 'react';
import { useLocation, matchPath, UNSAFE_RouteContext, UNSAFE_LocationContext } from 'react-router-dom';
import { RouteConfig, SearchItemConfig } from '../../registry/registry';
import { TabActiveContext } from '../../context/TabActiveContext';

export { TabActiveContext, useIsTabActive } from '../../context/TabActiveContext';

export interface NavItem {
  id?: string;
  label: string;
  path: string;
  icon: React.ReactNode;
  section?: 'main' | 'extended' | 'settings';
  parentId?: string;
  bgGradient?: string;
  sublabel?: string;
  iconColor?: string;
  requiredPermission?: string;
}

export interface LayoutProps {
  navItems: NavItem[];
  currentPath: string;
  onNavigate: (path: string) => void;
  userEmail?: string;
  onLogout: () => void;
  children: React.ReactNode;
  searchItems: SearchItemConfig[];
}

export interface CustomLayoutProps {
  children: React.ReactNode;
  customNavItems?: NavItem[];
}

export interface LayoutTab {
  path: string;
  title: string;
  element: React.ReactNode;
  pattern: string;
  params: any;
}

export const resolveTabTitle = (path: string, navItems: NavItem[], routes: RouteConfig[]) => {
  const cleanPath = path.split('?')[0];
  const queryStr = path.includes('?') ? path.split('?')[1] : '';
  const searchParams = new URLSearchParams(queryStr);

  for (const r of routes) {
    const match = matchPath({ path: r.path, end: true }, cleanPath);
    if (match && r.title) {
      return typeof r.title === 'function' ? r.title(path, searchParams) : r.title;
    }
  }

  const exact = navItems.find(item => item.path === cleanPath || item.path === path);
  if (exact) return exact.label;

  let bestMatch: NavItem | null = null;
  for (const item of navItems) {
    if (item.path !== '/' && cleanPath.startsWith(item.path)) {
      if (!bestMatch || item.path.length > bestMatch.path.length) {
        bestMatch = item;
      }
    }
  }

  if (!bestMatch) {
    const segments = cleanPath.split('/').filter(Boolean);
    if (segments.length === 0) return 'Home Dashboard';

    const lastSegment = segments[segments.length - 1];
    const isNew = lastSegment === 'new' || lastSegment.endsWith('-create');
    const isEdit = lastSegment === 'edit' || segments.includes('edit');

    const roleParam = searchParams.get('role');
    if (isNew && roleParam) {
      const cleanRole = roleParam.charAt(0).toUpperCase() + roleParam.slice(1).toLowerCase();
      return `New ${cleanRole}`;
    }

    const mainResource = segments.filter(s => s !== 'new' && s !== 'edit' && !s.startsWith('01') && !Number(s) && !s.includes('-create'))[0] || lastSegment;

    const words = mainResource
      .replace(/^inventory-/, '')
      .replace(/^contacts-/, '')
      .replace(/^sales-/, '')
      .replace(/[-_]/g, ' ')
      .trim()
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');

    if (isNew) return `New ${words}`;
    if (isEdit) return `Edit ${words}`;
    return words;
  }

  const baseTitle = bestMatch.label;

  if (cleanPath.endsWith('/new')) {
    const singleName = baseTitle.endsWith('ies') ? baseTitle.slice(0, -3) + 'y' : baseTitle.endsWith('s') ? baseTitle.slice(0, -1) : baseTitle;
    return `New ${singleName}`;
  }
  if (cleanPath.includes('/edit')) {
    const parts = cleanPath.split('/');
    const editIndex = parts.indexOf('edit');
    const id = editIndex > 0 ? parts[editIndex - 1] : parts[parts.length - 1];
    const singleName = baseTitle.endsWith('ies') ? baseTitle.slice(0, -3) + 'y' : baseTitle.endsWith('s') ? baseTitle.slice(0, -1) : baseTitle;
    return `Edit ${singleName} #${id}`;
  }
  return baseTitle;
};

export const TabContentWrapper: React.FC<{ tab: LayoutTab; isActive: boolean }> = ({ tab, isActive }) => {
  const globalLocation = useLocation();
  const [localLocation, setLocalLocation] = React.useState(globalLocation);

  React.useEffect(() => {
    if (isActive) {
      setLocalLocation(globalLocation);
    }
  }, [isActive, globalLocation]);

  const routeContextValue = React.useMemo(() => ({
    matches: [
      {
        params: tab.params,
        pathname: tab.path,
        pathnameBase: tab.path,
        route: { path: tab.pattern },
      },
    ],
    isPrimary: true,
  }), [tab.params, tab.path, tab.pattern]);

  const locationContextValue = React.useMemo(() => ({
    location: localLocation,
    navigationType: 'PUSH' as const,
  }), [localLocation]);

  return (
    <TabActiveContext.Provider value={isActive}>
      <UNSAFE_LocationContext.Provider value={locationContextValue as any}>
        <UNSAFE_RouteContext.Provider value={routeContextValue as any}>
          {tab.element}
        </UNSAFE_RouteContext.Provider>
      </UNSAFE_LocationContext.Provider>
    </TabActiveContext.Provider>
  );
};

export const updateTabTitle = (title: string, path?: string) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('update_tab_title', { detail: { title, path } }));
  }
};

export const closeTab = (path?: string) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('close_tab', { detail: { path } }));
  }
};

export const closeAllTabs = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('close_all_tabs'));
  }
};
