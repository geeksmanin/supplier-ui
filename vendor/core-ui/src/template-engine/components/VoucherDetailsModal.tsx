import React from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { VoucherDetailsModalDesktop, type VoucherDetailsModalProps } from './VoucherDetailsModal.desktop';
import { VoucherDetailsModalMobile } from './VoucherDetailsModal.mobile';

export type { VoucherDetailsModalProps };

export const VoucherDetailsModal: React.FC<VoucherDetailsModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <VoucherDetailsModalDesktop {...props} /> : <VoucherDetailsModalMobile {...props} />;
};
