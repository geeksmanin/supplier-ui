import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { EphemeralLiveStockCardProps } from './EphemeralLiveStockCard.types';
import { EphemeralLiveStockCardDesktop } from './EphemeralLiveStockCard.desktop';
import { EphemeralLiveStockCardMobile } from './EphemeralLiveStockCard.mobile';
import { useEphemeralLiveStock } from '../../hooks/useEphemeralLiveStock';

export * from './EphemeralLiveStockCard.types';
export { EphemeralLiveStockCardDesktop } from './EphemeralLiveStockCard.desktop';
export { EphemeralLiveStockCardMobile } from './EphemeralLiveStockCard.mobile';

export const EphemeralLiveStockCard: React.FC<EphemeralLiveStockCardProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useEphemeralLiveStock(props);

  return isDesktop ? (
    <EphemeralLiveStockCardDesktop {...props} {...state} />
  ) : (
    <EphemeralLiveStockCardMobile {...props} {...state} />
  );
};
