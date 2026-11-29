import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ItemLedgerDrilldownMobile } from './ItemLedgerDrilldown.mobile';
import { ItemLedgerDrilldownDesktop } from './ItemLedgerDrilldown.desktop';
import { ItemLedgerDrilldownProps } from './ItemLedgerDrilldown.types';
import { useItemLedgerDrilldown } from './useItemLedgerDrilldown';

export * from './ItemLedgerDrilldown.types';
export * from './useItemLedgerDrilldown';
export { ItemLedgerDrilldownMobile } from './ItemLedgerDrilldown.mobile';
export { ItemLedgerDrilldownDesktop } from './ItemLedgerDrilldown.desktop';

export const ItemLedgerDrilldown: React.FC<ItemLedgerDrilldownProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useItemLedgerDrilldown(props);

  if (isDesktop) {
    return <ItemLedgerDrilldownDesktop {...viewProps} />;
  }

  return <ItemLedgerDrilldownMobile {...viewProps} />;
};
