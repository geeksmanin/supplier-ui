import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useGRNList } from '../hooks/useGRNList';
import { GRNListDesktop } from './GRNList.desktop';
import { GRNListMobile } from './GRNList.mobile';
import { GRNSidebarPortal } from './GRNSidebarPortal';

export type { GRN } from './GRNList.types';

export const GRNList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const grnProps = useGRNList();

  if (isDesktop) {
    return (
      <>
        <GRNListDesktop {...grnProps} />
        <GRNSidebarPortal {...grnProps} />
      </>
    );
  }

  return <GRNListMobile {...grnProps} />;
};
