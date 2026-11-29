import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useInvoiceItemModal, UseInvoiceItemModalParams } from '../hooks/useInvoiceItemModal';
import { InvoiceItemModalDesktop } from './InvoiceItemModal.desktop';
import { InvoiceItemModalMobile } from './InvoiceItemModal.mobile';

export type InvoiceItemModalProps = UseInvoiceItemModalParams;

export const InvoiceItemModal: React.FC<InvoiceItemModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const modal = useInvoiceItemModal(props);
  if (!props.isOpen) return null;
  return isDesktop ? <InvoiceItemModalDesktop modal={modal} /> : <InvoiceItemModalMobile modal={modal} />;
};
