import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { AutoLinkByPhoneModalDesktop } from './AutoLinkByPhoneModal.desktop';
import { AutoLinkByPhoneModalMobile } from './AutoLinkByPhoneModal.mobile';
import { useAutoLinkByPhoneModal, AutoLinkByPhoneModalProps } from './useAutoLinkByPhoneModal';

export * from './useAutoLinkByPhoneModal';

export const AutoLinkByPhoneModal: React.FC<AutoLinkByPhoneModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const modalProps = useAutoLinkByPhoneModal(props);

  if (!props.isOpen) return null;

  return isDesktop ? (
    <AutoLinkByPhoneModalDesktop {...modalProps} />
  ) : (
    <AutoLinkByPhoneModalMobile {...modalProps} />
  );
};

export default AutoLinkByPhoneModal;
