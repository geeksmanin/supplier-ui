import React, { useEffect } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SamwadSettingsModalProps, SamwadSettingsModalViewProps } from './SamwadSettingsModal.types';
import { SamwadSettingsModalDesktop } from './SamwadSettingsModal.desktop';
import { SamwadSettingsModalMobile } from './SamwadSettingsModal.mobile';
import { useSamwadSettingsModal } from '../hooks/useSamwadSettingsModal';

export * from './SamwadSettingsModal.types';

export const SamwadSettingsModal: React.FC<SamwadSettingsModalProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const state = useSamwadSettingsModal({ isOpen: props.isOpen, tenantCode: props.tenantCode });

  useEffect(() => {
    if (!props.isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') props.onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [props.isOpen, props.onClose]);

  if (!props.isOpen) return null;

  const viewProps: SamwadSettingsModalViewProps = {
    ...props,
    ...state,
  };

  if (isMobile) {
    return <SamwadSettingsModalMobile {...viewProps} />;
  }

  return <SamwadSettingsModalDesktop {...viewProps} />;
};
