import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { ToastProvider, usePushNotifications, useToast, AppUpdateBanner, PlayStoreUpdateBanner, AppNotice, useNotificationConsumer, UIRegistry, getCurrentUser, getAuthToken, GalaxyLoader, BranchProvider, isNativePlatform, isPlayStoreInstall, migrateAllLegacyCoreIndexedDBs } from '@geeksman/core-ui';
import { NotificationProvider, NotificationToastContainer } from '@geeksman/notification';
import { PortalSettingsProvider, usePortalSettings } from '@geeksman/tenant';
import { insertCachedMessage, deleteCachedMessagesForThread } from './store/samwadStore';
import { handleSamwadNotificationEvent } from './consumer';
import { useGlobalOutboxSync } from './hooks/useOutboxSync';
import { useAppConfig } from './config';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Home } from './pages/Home';
import { ChatRoomPage } from './pages/ChatRoomPage';
import { AgentRoomPage } from './pages/AgentRoomPage';
import './agents/system';
import './agents/stock';
import './agents/purchase';
import './agents/support';
import '@geeksman/contacts';
import '@geeksman/sales';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { UpdateBanner } from './components/UpdateBanner';
import { backStack } from './utils/backNavigationStack';

import { getValidAuth } from './utils/samwadAuth';

const NotificationWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { apiBaseUrl, config: appConfig, tenantCode: activeTenantCode } = useAppConfig();

  const [auth, setAuth] = useState(() => getValidAuth(activeTenantCode));

  useEffect(() => {
    // Keep window.runtimeConfig populated so apiClient & notifications always know the notification backend
    if (typeof window !== 'undefined') {
      const rawApiBase = appConfig?.apiBaseUrl || apiBaseUrl || '';
      (window as any).runtimeConfig = {
        apiBaseUrl: rawApiBase,
        notificationApiBaseUrl: appConfig?.notificationApiBaseUrl || (rawApiBase ? rawApiBase.replace(/\/api\/v1$/, '') : ''),
        ticketingApiBaseUrl: appConfig?.ticketingApiBaseUrl || (rawApiBase ? `${rawApiBase}/ticketing` : ''),
        commentsApiBaseUrl: appConfig?.commentsApiBaseUrl || (rawApiBase ? `${rawApiBase}/comments` : ''),
      };
    }

    const syncAuth = () => {
      setAuth(getValidAuth(activeTenantCode));
    };

    window.addEventListener('app_login_event', syncAuth);
    window.addEventListener('app_logout_event', syncAuth);
    window.addEventListener('app_workspace_change_event', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('app_login_event', syncAuth);
      window.removeEventListener('app_logout_event', syncAuth);
      window.removeEventListener('app_workspace_change_event', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, [apiBaseUrl, appConfig, activeTenantCode]);

  const rawBase = appConfig?.apiBaseUrl || apiBaseUrl || '';
  const isAuthenticated = Boolean(auth.token && auth.userId);

  useEffect(() => {
    if (isAuthenticated) {
      migrateAllLegacyCoreIndexedDBs().catch(() => {});
    }
  }, [isAuthenticated]);

  return (
    <NotificationProvider
      baseUrl={rawBase}
      userId={isAuthenticated ? auth.userId : ''}
      tenantCode={isAuthenticated ? auth.tenantCode : ''}
      token={isAuthenticated ? (auth.token || '') : ''}
    >
      {children}
    </NotificationProvider>
  );
};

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
  } catch (e) { }
}

const ChatRedirect: React.FC = () => {
  const [searchParams] = useSearchParams();
  const convId = searchParams.get('conversation_id') || searchParams.get('id');
  if (convId) {
    const cleanId = convId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
    return <Navigate to={`/chat/${cleanId}`} replace />;
  }
  return <Navigate to="/" replace />;
};

const AppContent: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const lastBackPressTimeRef = useRef<number>(0);
  const [isOutboxSyncEnabled, setIsOutboxSyncEnabled] = useState<boolean>(() =>
    Boolean(getAuthToken() && getCurrentUser()?.userId)
  );

  useEffect(() => {
    const syncAuth = () => {
      setIsOutboxSyncEnabled(Boolean(getAuthToken() && getCurrentUser()?.userId));
    };
    window.addEventListener('app_login_event', syncAuth);
    window.addEventListener('app_logout_event', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('app_login_event', syncAuth);
      window.removeEventListener('app_logout_event', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  useGlobalOutboxSync(isOutboxSyncEnabled);

  // Canonical notification link resolver: translates any thread link to /chat/:id
  const handleNotificationNavigate = useCallback((link: string) => {
    if (!link) return;
    let threadId = '';
    if (link.includes('conversation_id=')) {
      const match = link.match(/conversation_id=([^&]+)/);
      if (match && match[1]) threadId = decodeURIComponent(match[1]);
    } else if (link.includes('/threads/')) {
      threadId = link.split('/threads/').pop()?.split('?')[0] || '';
    } else if (link.includes('/chat/')) {
      threadId = link.split('/chat/').pop()?.split('?')[0] || '';
    }

    if (threadId) {
      const cleanId = threadId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
      navigate(`/chat/${cleanId}`);
      return;
    }
    navigate(link);
  }, [navigate]);

  // Register high-priority Samwad notification opener in UIRegistry
  useEffect(() => {
    UIRegistry.registerNotificationOpener({
      id: 'samwad-app-notification-opener',
      name: 'Samvad In-App Opener',
      priority: 100,
      canHandle: (n) => {
        const meta = typeof n.metadata === 'string' ? (() => { try { return JSON.parse(n.metadata); } catch { return {}; } })() : (n.metadata || {});
        return !!(meta.thread_id || meta.conversation_id || n.link?.includes('/samwad/threads/') || n.link?.includes('/chat'));
      },
      open: (n, navFn) => {
        const meta = typeof n.metadata === 'string' ? (() => { try { return JSON.parse(n.metadata); } catch { return {}; } })() : (n.metadata || {});
        const rawId = meta.thread_id || meta.conversation_id || n.link?.split('/').pop()?.split('?')[0] || n.entity_id;
        if (rawId) {
          const cleanId = String(rawId).replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
          navFn(`/chat/${cleanId}`);
          return true;
        }
        navFn('/');
        return true;
      }
    });
  }, []);

  // Listen for notification click from Service Worker postMessage
  useEffect(() => {
    const handleSWMessage = (event: MessageEvent) => {
      if (event.data?.type === 'NOTIFICATION_CLICKED') {
        const rawUrl = event.data.url;
        const threadId = event.data.threadId || event.data.data?.thread_id || event.data.data?.conversation_id || rawUrl?.split('/').pop();
        if (threadId) {
          const cleanId = String(threadId).replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
          navigate(`/chat/${cleanId}`);
        }
      }
    };
    navigator.serviceWorker?.addEventListener('message', handleSWMessage);
    return () => navigator.serviceWorker?.removeEventListener('message', handleSWMessage);
  }, [navigate]);


  // Resolve native Android install source (Play Store vs sideload) in code
  const [installSource, setInstallSource] = useState<'unknown' | 'playstore' | 'sideload'>(() =>
    isNativePlatform() ? 'unknown' : 'sideload'
  );
  useEffect(() => {
    if (!isNativePlatform()) return;
    let active = true;
    isPlayStoreInstall()
      .then((isPlay) => {
        if (active) setInstallSource(isPlay ? 'playstore' : 'sideload');
      })
      .catch(() => {
        if (active) setInstallSource('sideload');
      });
    return () => {
      active = false;
    };
  }, []);

  // Receives notification payloads for 'samwad' and 'ticketing' (Task Agent) and populates samwad_db.
  useNotificationConsumer('samwad', handleSamwadNotificationEvent);
  useNotificationConsumer('ticketing', handleSamwadNotificationEvent);
  // Initialize Capacitor FCM Push Notifications
  usePushNotifications((route) => {
    if (route) handleNotificationNavigate(route);
  }, { userType: 'staff' });

  // Android Back Button Handler
  useEffect(() => {
    let backListener: any = null;

    const setupBackHandler = async () => {
      const cap = (window as any).Capacitor;
      if (!cap) return;

      const AppPlugin = cap.Plugins?.App || (typeof cap.registerPlugin === 'function' ? cap.registerPlugin('App') : null);
      if (!AppPlugin || !AppPlugin.addListener) return;

      try {
        const res = AppPlugin.addListener('backButton', () => {
          // 1. Check custom BackNavigationStack (for slide-overs, drilldowns, scanner)
          if (backStack.triggerBack()) {
            return;
          }

          // 2. Close any open overlays/drawers in priority order
          const openDrawer = document.querySelector('#ticket-transfer-drawer, #ticket-transfer-modal-desktop, #create-group-drawer, .modal-overlay, [role="dialog"], .stock-drilldown-slide');
          if (openDrawer) {
            const closeBtn = openDrawer.querySelector('button[aria-label="Close"], button[aria-label="Back"], button.modal-close, button.close-button') as HTMLButtonElement;
            if (closeBtn) {
              closeBtn.click();
              return;
            }
          }

          // 3. If in a Chat Room, Agent Room, Order, or Thread sub-view, navigate safely back to Home (Chats)
          const hash = window.location.hash || '';
          const isSubView =
            (location.pathname !== '/' && location.pathname !== '/login') ||
            new URLSearchParams(location.search).has('channel') ||
            hash.includes('/chat') ||
            hash.includes('/agent') ||
            hash.includes('/orders') ||
            hash.includes('/threads');

          if (isSubView) {
            navigate('/');
            return;
          }

          // 4. On Home view with no open modals: double-tap to exit safeguard (2 seconds)
          const now = Date.now();
          if (now - lastBackPressTimeRef.current < 2000) {
            AppPlugin.exitApp?.();
          } else {
            lastBackPressTimeRef.current = now;
            showToast('Press back again to exit', 'info');
          }
        });
        backListener = (res && typeof res.then === 'function') ? await res : res;
      } catch (e) {
        console.warn('Failed to attach backButton listener:', e);
      }
    };

    setupBackHandler();

    return () => {
      if (backListener && typeof backListener.remove === 'function') {
        backListener.remove();
      }
    };
  }, [location, navigate, showToast]);

  return (
    <>
      <AppNotice
        appName="संवाद"
        appSubtitle="Staff Operations & Chat"
        hasNativeApk={true}
        apkDownloadUrl="/downloads/samwad.apk"
        appIcon="/samwad-icon-3d.png?v=2"
      />
      {installSource === 'playstore' && <PlayStoreUpdateBanner appName="Samvad" bottomOffset={72} />}
      {installSource === 'sideload' && (
        <AppUpdateBanner
          appName="Samvad"
          versionUrl="/downloads/version.json"
          fallbackVersion={typeof __ANDROID_VERSION__ !== 'undefined' ? __ANDROID_VERSION__ : '1.0.0'}
          fallbackBuild={typeof __ANDROID_VERSION_CODE__ !== 'undefined' ? __ANDROID_VERSION_CODE__ : 1}
          bottomOffset={72}
        />
      )}
      <NotificationToastContainer onNavigate={handleNotificationNavigate} />
      <UpdateBanner />
      <React.Suspense fallback={<GalaxyLoader />}>
      <Routes>
        {/* Public Auth */}
        <Route path="/login" element={<Login />} />

        {/* Protected Home Feed */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        {/* Protected Agent Room */}
        <Route
          path="/samwad/agent/:id"
          element={
            <ProtectedRoute>
              <AgentRoomPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/agent/:id"
          element={
            <ProtectedRoute>
              <AgentRoomPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Chat Room & Deep Link Aliases */}
        <Route
          path="/chat/:id"
          element={
            <ProtectedRoute>
              <ChatRoomPage />
            </ProtectedRoute>
          }
        />
        <Route path="/chat" element={<ChatRedirect />} />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <ChatRoomPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/samwad/threads/:id"
          element={
            <ProtectedRoute>
              <ChatRoomPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/threads/:id"
          element={
            <ProtectedRoute>
              <ChatRoomPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<SamwadDefaultRedirect />} />
      </Routes>
      </React.Suspense>
    </>
  );
};

const SamwadDefaultRedirect: React.FC = () => {
  const { defaultLandingRoute } = usePortalSettings('samwad');
  return <Navigate to={defaultLandingRoute || '/'} replace />;
};

export const App: React.FC = () => {
  return (
    <AppErrorBoundary>
      <BranchProvider>
        <ToastProvider>
          <PortalSettingsProvider portalCode="samwad">
            <HashRouter>
              <NotificationWrapper>
                <React.Suspense fallback={<GalaxyLoader theme="green" fullscreen />}>
                  <AppContent />
                </React.Suspense>
              </NotificationWrapper>
            </HashRouter>
          </PortalSettingsProvider>
        </ToastProvider>
      </BranchProvider>
    </AppErrorBoundary>
  );
};
