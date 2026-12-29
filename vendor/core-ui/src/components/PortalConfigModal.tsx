import React, { useState, useEffect } from 'react';
import { getDefaultBackendUrl, getWorkspaceFromUrl } from '../api/client';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { shortcutManager, useShortcutAction, useShortcutScope } from '../shortcuts';
import { PortalConfigModalDesktop } from './PortalConfigModal.desktop';
import { PortalConfigModalMobile } from './PortalConfigModal.mobile';

if (typeof window !== 'undefined') {
  const win = window as any;
  if (!win.__portalConfigListenerRegistered) {
    shortcutManager.registerAction({
      id: 'global.portal_config.toggle',
      label: 'Toggle Portal Config',
      category: 'Developer',
      defaultShortcut: 'mod+shift+e mod+shift+n',
      scope: 'global',
      allowInInput: false,
      globalOverride: true,
      handler: () => {
        window.dispatchEvent(new CustomEvent('toggle-portal-config'));
      },
    });
    win.__portalConfigListenerRegistered = true;
  }
}

export const PortalConfigModal: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [isOpen, setIsOpen] = useState(false);
  const [tenantCode, setTenantCode] = useState('platform');
  const [backendUrl, setBackendUrl] = useState(getDefaultBackendUrl());
  const [overrideBackendUrl, setOverrideBackendUrl] = useState(false);

  useShortcutScope('modal:portal-config', isOpen);
  useShortcutAction('modal.portal_config.close', () => setIsOpen(false), {
    scope: 'modal:portal-config',
    defaultShortcut: 'escape',
    label: 'Close Portal Config',
    allowInInput: true,
    enabled: isOpen,
  });

  useEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
      setTenantCode(localStorage.getItem('portal_tenant_code') || getWorkspaceFromUrl());
      setBackendUrl(localStorage.getItem('portal_backend_url') || getDefaultBackendUrl());
      setOverrideBackendUrl(localStorage.getItem('portal_override_backend_url') === 'true');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleToggle = () => setIsOpen((prev) => !prev);
    window.addEventListener('toggle-portal-config', handleToggle);
    return () => window.removeEventListener('toggle-portal-config', handleToggle);
  }, []);

  const handleSave = () => {
    localStorage.setItem('portal_tenant_code', tenantCode);
    localStorage.setItem('portal_backend_url', backendUrl);
    localStorage.setItem('portal_override_backend_url', overrideBackendUrl ? 'true' : 'false');
    setIsOpen(false);
    window.location.reload();
  };

  if (!isOpen) return null;

  const View = isDesktop ? PortalConfigModalDesktop : PortalConfigModalMobile;
  return (
    <View
      tenantCode={tenantCode}
      setTenantCode={setTenantCode}
      backendUrl={backendUrl}
      setBackendUrl={setBackendUrl}
      overrideBackendUrl={overrideBackendUrl}
      setOverrideBackendUrl={setOverrideBackendUrl}
      onClose={() => setIsOpen(false)}
      onSave={handleSave}
    />
  );
};
