import React from 'react';
import { DevAssistantModalDesktop } from './DevAssistantModal.desktop';
import { DevAssistantModalMobile } from './DevAssistantModal.mobile';
import { DevAssistantModalProps, DevAssistantTab } from './DevAssistantModal.types';
import { useDevAssistantShortcut } from './useDevAssistantShortcut';

export * from './DevAssistantModal.types';
export { DevAssistantLogo } from './DevAssistantLogo';
export { DevAssistantErrorBoundary } from './DevAssistantErrorBoundary';

export function openDevAssistant(tab?: DevAssistantTab): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('open-dev-assistant', { detail: { tab } }));
}

export function toggleDevAssistant(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('toggle-dev-assistant'));
}

export const DevAssistantModal: React.FC<DevAssistantModalProps> = ({
  isOpen: controlledOpen,
  onClose: controlledClose,
  initialTab: propInitialTab = 'version',
}) => {
  const { isOpen, isMobile, activeInitialTab, handleClose } = useDevAssistantShortcut(
    controlledOpen,
    controlledClose,
    propInitialTab
  );

  if (isMobile) {
    return <DevAssistantModalMobile isOpen={isOpen} onClose={handleClose} initialTab={activeInitialTab} />;
  }

  return <DevAssistantModalDesktop isOpen={isOpen} onClose={handleClose} initialTab={activeInitialTab} />;
};
