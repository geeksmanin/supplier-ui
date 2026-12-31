import React from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { SystemVersionModalDesktop } from './SystemVersionModal.desktop';
import { SystemVersionModalMobile } from './SystemVersionModal.mobile';
import { SystemVersionModalProps } from './SystemVersionModal.types';

export type { SystemVersionModalProps };

export const SystemVersionModal: React.FC<SystemVersionModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <SystemVersionModalDesktop {...props} /> : <SystemVersionModalMobile {...props} />;
};
