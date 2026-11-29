import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { AddressListCardProps } from './types';
import { AddressListCardDesktop } from './AddressListCard.desktop';
import { AddressListCardMobile } from './AddressListCard.mobile';

export const AddressListCard: React.FC<AddressListCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (isMobile) {
    return <AddressListCardMobile {...props} />;
  }

  return <AddressListCardDesktop {...props} />;
};

export { AddressListCardDesktop } from './AddressListCard.desktop';
export { AddressListCardMobile } from './AddressListCard.mobile';
export type { AddressListCardProps } from './types';
