import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useLedgerList } from '../hooks/useLedgerList';
import { LedgerListDesktop } from './LedgerList.desktop';
import { LedgerListMobile } from './LedgerList.mobile';

export * from './LedgerList.types';

export const LedgerList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { sharedProps } = useLedgerList();
  return isDesktop ? <LedgerListDesktop {...sharedProps} /> : <LedgerListMobile {...sharedProps} />;
};
