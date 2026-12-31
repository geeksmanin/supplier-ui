import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { AddressListCardProps } from './types';
import { useAddressListCard } from './useAddressListCard';
import { AddressListCardDesktopView } from './AddressListCard.desktop';
import { AddressListCardMobileView } from './AddressListCard.mobile';

export const AddressListCardDesktop: React.FC<AddressListCardProps> = (props) => {
  const state = useAddressListCard(props);
  return <AddressListCardDesktopView {...props} state={state} />;
};

export const AddressListCardMobile: React.FC<AddressListCardProps> = (props) => {
  const state = useAddressListCard(props);
  return <AddressListCardMobileView {...props} state={state} />;
};

export const AddressListCard: React.FC<AddressListCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  return isMobile ? <AddressListCardMobile {...props} /> : <AddressListCardDesktop {...props} />;
};

export type { AddressListCardProps } from './types';
