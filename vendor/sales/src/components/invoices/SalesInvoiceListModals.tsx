import React, { useState } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SalesInvoice } from '../SalesInvoiceList';
import { UnifiedVoucherPosting } from '../../hooks/useSalesInvoices';
import { ConvertSalesOrderDialogDesktop, SalesInvoicePostingsDrawerDesktop } from './SalesInvoiceListModals.desktop';
import { ConvertSalesOrderSheetMobile, SalesInvoicePostingsSheetMobile } from './SalesInvoiceListModals.mobile';

interface ConvertSalesOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  salesOrders: any[];
  onConvert: (orderId: number) => void;
}

export const ConvertSalesOrderModal: React.FC<ConvertSalesOrderModalProps> = ({
  isOpen,
  onClose,
  salesOrders,
  onConvert,
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId) return;
    onConvert(Number(selectedOrderId));
    setSelectedOrderId('');
    onClose();
  };

  return isDesktop ? (
    <ConvertSalesOrderDialogDesktop onClose={onClose} salesOrders={salesOrders} selectedOrderId={selectedOrderId} setSelectedOrderId={setSelectedOrderId} onSubmit={handleSubmit} />
  ) : (
    <ConvertSalesOrderSheetMobile onClose={onClose} salesOrders={salesOrders} selectedOrderId={selectedOrderId} setSelectedOrderId={setSelectedOrderId} onSubmit={handleSubmit} />
  );
};

interface SalesInvoicePostingsDrawerProps {
  invoice: SalesInvoice | null;
  postings: UnifiedVoucherPosting[];
  loading: boolean;
  onClose: () => void;
  onEditInvoice: (invoiceId: number) => void;
}

export const SalesInvoicePostingsDrawer: React.FC<SalesInvoicePostingsDrawerProps> = ({
  invoice,
  postings,
  loading,
  onClose,
  onEditInvoice,
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (!invoice) return null;

  return isDesktop ? (
    <SalesInvoicePostingsDrawerDesktop invoice={invoice} postings={postings} loading={loading} onClose={onClose} onEditInvoice={onEditInvoice} />
  ) : (
    <SalesInvoicePostingsSheetMobile invoice={invoice} postings={postings} loading={loading} onClose={onClose} onEditInvoice={onEditInvoice} />
  );
};
