import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useLiveStockProductSelectModal } from '../../hooks/useLiveStockProductSelectModal';
import { LiveStockProductSelectModalProps } from './LiveStockProductSelectModal.types';
import { LiveStockProductSelectModalDesktop } from './LiveStockProductSelectModal.desktop';
import { LiveStockProductSelectModalMobile } from './LiveStockProductSelectModal.mobile';

export const LiveStockProductSelectModal: React.FC<LiveStockProductSelectModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useLiveStockProductSelectModal(props);
  return isDesktop ? (
    <LiveStockProductSelectModalDesktop {...props} {...state} />
  ) : (
    <LiveStockProductSelectModalMobile {...props} {...state} />
  );
};

export default LiveStockProductSelectModal;
export * from './LiveStockProductSelectModal.types';
