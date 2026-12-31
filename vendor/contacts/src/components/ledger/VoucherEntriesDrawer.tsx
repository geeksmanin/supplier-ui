import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useVoucherEntriesDrawer } from './useVoucherEntriesDrawer';
import { VoucherEntriesDrawerDesktop } from './VoucherEntriesDrawer.desktop';
import { VoucherEntriesDrawerMobile } from './VoucherEntriesDrawer.mobile';
import type { VoucherEntriesDrawerProps } from './VoucherEntriesDrawer.types';

export type { VoucherEntriesDrawerProps };

export const VoucherEntriesDrawer: React.FC<VoucherEntriesDrawerProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useVoucherEntriesDrawer(props);

  if (!props.isOpen) return null;

  const viewProps = {
    isOpen: props.isOpen,
    onClose: props.onClose,
    titleText: state.titleText,
    loading: state.loading,
    submitting: state.submitting,
    data: state.data,
    voidTargetId: state.voidTargetId,
    setVoidTargetId: state.setVoidTargetId,
    voidReason: state.voidReason,
    setVoidReason: state.setVoidReason,
    onConfirmVoid: state.handleConfirmVoid,
  };

  return isDesktop ? (
    <VoucherEntriesDrawerDesktop {...viewProps} />
  ) : (
    <VoucherEntriesDrawerMobile {...viewProps} />
  );
};
