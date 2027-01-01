import React from 'react';
import {
  ConfirmModal,
  MobileFAB,
  MobileSearchBar,
  WhatsAppListItem,
} from '@geeksman/core-ui';
import type { PortalManagementViewProps } from './PortalManagement.types';
import { RegisterPortalModal } from './RegisterPortalModal';
import { PortalLogoAvatar, getPortalDisplayName } from './PortalLogoAvatar';
import { PortalMobileChatEditor } from './PortalMobileChatEditor';
import './PortalManagement.css';

export const PortalManagementMobile: React.FC<PortalManagementViewProps> = ({
  portals,
  selectedPortal,
  formData,
  registerForm,
  saving,
  searchQuery,
  isPlatformAdmin,
  isRegisterModalOpen,
  isResetConfirmOpen,
  mobileEditorOpen,
  onSearchChange,
  onSelectPortal,
  onCloseMobileEditor,
  onFieldChange,
  onRegisterFieldChange,
  onSettingChange,
  onToggleVisibleAgent,
  onToggleCustomerAgents,
  onSave,
  onSaveAndCloseDrawer,
  onOpenResetConfirm,
  onCloseResetConfirm,
  onConfirmReset,
  onOpenRegisterModal,
  onCloseRegisterModal,
  onRegisterSubmit,
}) => {
  return (
    <div className="ptl-mobile-wrap">
      <MobileSearchBar
        value={searchQuery}
        onChange={onSearchChange}
        placeholder="Search registered apps..."
      />

      <div style={{ backgroundColor: '#FFFFFF' }}>
        {portals.map((portal) => (
          <div
            key={portal.portal_code}
            id={`row-${portal.portal_code}`}
            data-testid={`portal-card-mobile-${portal.portal_code}`}
          >
            <WhatsAppListItem
              isMobile={true}
              onClick={() => onSelectPortal(portal.portal_code, true)}
              data={{
                id: portal.portal_code,
                title: getPortalDisplayName(portal),
                subtitle: `${portal.portal_code} • ${portal.default_route}`,
                avatarBg: '#F0F2F5',
                avatarIcon: (
                  <PortalLogoAvatar
                    portalCode={portal.portal_code}
                    logoUrl={portal.logo_url}
                    displayName={getPortalDisplayName(portal)}
                    size={28}
                    imgClassName="ptl-portal-card-logo"
                  />
                ),
                statusBadge: {
                  label: portal.is_enabled ? 'Active' : 'Off',
                  color: portal.is_enabled ? '#008069' : '#64748b',
                  bg: portal.is_enabled ? '#E7FCE3' : '#F1F5F9',
                },
              }}
            />
          </div>
        ))}
      </div>

      {isPlatformAdmin && (
        <MobileFAB label="Register" onClick={onOpenRegisterModal} />
      )}

      {mobileEditorOpen && selectedPortal && (
        <PortalMobileChatEditor
          selectedPortal={selectedPortal}
          formData={formData}
          saving={saving}
          onClose={onCloseMobileEditor}
          onFieldChange={onFieldChange}
          onSettingChange={onSettingChange}
          onToggleVisibleAgent={onToggleVisibleAgent}
          onToggleCustomerAgents={onToggleCustomerAgents}
          onSave={onSave}
          onSaveAndClose={onSaveAndCloseDrawer}
          onOpenResetConfirm={onOpenResetConfirm}
        />
      )}

      <ConfirmModal
        isOpen={isResetConfirmOpen}
        title="Reset App Settings"
        message={`Restore ${selectedPortal?.display_name || 'this app'} back to canonical defaults?`}
        confirmText="Reset"
        variant="danger"
        onConfirm={onConfirmReset}
        onCancel={onCloseResetConfirm}
      />

      <RegisterPortalModal
        key={isRegisterModalOpen ? 'register-open' : 'register-closed'}
        isOpen={isRegisterModalOpen}
        saving={saving}
        form={registerForm}
        onFieldChange={onRegisterFieldChange}
        onClose={onCloseRegisterModal}
        onSubmit={onRegisterSubmit}
      />
    </div>
  );
};
