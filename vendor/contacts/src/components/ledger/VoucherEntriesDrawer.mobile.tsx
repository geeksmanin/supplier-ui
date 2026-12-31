import React from 'react';
import { MobileBottomBanner } from '@geeksman/core-ui';
import { VoucherEntriesDrawerBody } from './VoucherEntriesDrawer.desktop';
import type { VoucherEntriesDrawerViewProps } from './VoucherEntriesDrawer.types';

export const VoucherEntriesDrawerMobile: React.FC<VoucherEntriesDrawerViewProps> = (props) => (
  <MobileBottomBanner isOpen={props.isOpen} onClose={props.onClose} title={props.titleText}>
    <VoucherEntriesDrawerBody {...props} />
  </MobileBottomBanner>
);
