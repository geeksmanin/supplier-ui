import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { QuickCreateCustomerModalProps } from './QuickCreateCustomerModal.types';
import { QuickCreateCustomerModalDesktop } from './QuickCreateCustomerModal.desktop';
import { QuickCreateCustomerModalMobile } from './QuickCreateCustomerModal.mobile';

export const QuickCreateCustomerModal: React.FC<QuickCreateCustomerModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <QuickCreateCustomerModalDesktop {...props} />
  ) : (
    <QuickCreateCustomerModalMobile {...props} />
  );
};
