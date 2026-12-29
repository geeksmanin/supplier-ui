import React from 'react';
import { getCurrentUser } from '../../utils/auth';
import { LayoutDesktop } from './Layout.desktop';
import { LayoutMobile } from './Layout.mobile';
import { getWorkspaceFromUrl, getBaseUrl } from '../../api/client';
import { NotificationProvider, NotificationDrawer, NotificationToastContainer } from '@geeksman/notification';
import { NativeContainer } from '../../native/NativeContainer';
import { BranchProvider } from '../../context/BranchContext';
import { ConfirmModal } from '../ConfirmModal';
import { useLayout } from './useLayout';
import { LayoutPwaBanners } from './LayoutPwaBanners';
import {
  TabActiveContext,
  useIsTabActive,
  TabContentWrapper,
  updateTabTitle,
  closeTab,
  closeAllTabs,
  NavItem,
  LayoutProps,
  CustomLayoutProps,
} from './LayoutTabUtils';

export {
  TabActiveContext,
  useIsTabActive,
  TabContentWrapper,
  updateTabTitle,
  closeTab,
  closeAllTabs,
};
export type { NavItem, LayoutProps };

const LayoutInner: React.FC<CustomLayoutProps> = ({ children, customNavItems }) => {
  const layout = useLayout(children, customNavItems);

  return (
    <>
      {layout.isDesktop ? <LayoutDesktop {...(layout.layoutProps as any)} /> : <LayoutMobile {...(layout.layoutProps as any)} />}

      <LayoutPwaBanners
        isDesktop={layout.isDesktop}
        showInstall={!!layout.installPrompt && !layout.installDismissed}
        onDismissInstall={() => layout.setInstallDismissed(true)}
        onInstall={layout.handleInstall}
        showUpdate={layout.updateAvailable && !layout.updateDismissed}
        onDismissUpdate={() => layout.setUpdateDismissed(true)}
        onUpdate={layout.handleUpdate}
      />

      <NotificationDrawer isOpen={layout.drawerOpen} onClose={() => layout.setDrawerOpen(false)} onNavigate={(path) => layout.navigate(path)} />
      <NotificationToastContainer onNavigate={(path) => layout.navigate(path)} />
      {layout.tabCloseConfirm && (
        <ConfirmModal
          isOpen={true}
          title={layout.tabCloseConfirm.title}
          message={layout.tabCloseConfirm.message}
          confirmText="Close Tab"
          cancelText="Stay"
          variant="danger"
          onConfirm={layout.tabCloseConfirm.onConfirm}
          onCancel={() => layout.setTabCloseConfirm(null)}
        />
      )}
    </>
  );
};

export const Layout: React.FC<CustomLayoutProps> = (props) => {
  const baseUrl = getBaseUrl() || '';
  const user = getCurrentUser();
  const userId = user.userId || localStorage.getItem('user_id') || localStorage.getItem('user_email') || 'admin@geeksman.com';
  const tenantCode = getWorkspaceFromUrl() || user.tenantCode || localStorage.getItem('tenant_code') || localStorage.getItem('last_used_workspace') || 'platform';
  const token = localStorage.getItem('token') || '';

  return (
    <BranchProvider>
      <NotificationProvider baseUrl={baseUrl} userId={userId} tenantCode={tenantCode} token={token}>
        <NativeContainer>
          <LayoutInner {...props} />
        </NativeContainer>
      </NotificationProvider>
    </BranchProvider>
  );
};
