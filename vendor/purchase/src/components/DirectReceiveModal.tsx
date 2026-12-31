import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useDirectReceive } from '../hooks/useDirectReceive';
import type { DirectReceiveModalProps } from './DirectReceiveModal.types';
import { DirectReceiveModalDesktop } from './DirectReceiveModal.desktop';
import { DirectReceiveModalMobile } from './DirectReceiveModal.mobile';

export type { DirectReceiveItemLine, DirectReceiveModalProps, DirectReceiveModalViewProps } from './DirectReceiveModal.types';

export const DirectReceiveModal: React.FC<DirectReceiveModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useDirectReceive(props);

  if (!props.isOpen) return null;

  return isDesktop ? (
    <DirectReceiveModalDesktop {...props} {...state} />
  ) : (
    <DirectReceiveModalMobile {...props} {...state} />
  );
};

export default DirectReceiveModal;
