import React from 'react';
import {
  DataListMobile,
  MobileFAB,
  formatINR,
  formatDate,
} from '@geeksman/core-ui';
import { Plus, Eye, CheckCircle } from 'lucide-react';
import type { PurchaseInvoice } from '../../hooks/usePurchaseInvoices';

export interface PurchaseInvoiceListMobileProps {
  navigate?: (path: string) => void;
  invoices?: PurchaseInvoice[];
  loading?: boolean;
  searchVal?: string;
  handleSearchChange?: (term: string) => void;
  handleApprove?: (id: number | string) => Promise<void> | void;
}

export const PurchaseInvoiceListMobile: React.FC<PurchaseInvoiceListMobileProps> = ({
  navigate,
  invoices = [],
  loading = false,
  searchVal = '',
  handleSearchChange,
  handleApprove,
}) => {
  const goTo = (path: string) => {
    if (navigate) {
      navigate(path);
    } else {
      window.location.hash = `#${path}`;
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FFFFFF', paddingBottom: '90px' }}>
      <DataListMobile<PurchaseInvoice>
        items={invoices}
        loading={loading}
        searchValue={searchVal}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search purchase invoices..."
        keyExtractor={(inv) => String(inv.id)}
        cardProps={(inv, index) => {
          const status = inv.commercial_status || inv.status || 'DRAFT';
          const isConfirmed = status === 'CONFIRMED' || status === 'APPROVED';
          const isCancelled = status === 'CANCELLED';
          return {
            serialNumber: index + 1,
            title: inv.document_number,
            subtitle: inv.supplier_name || 'Unknown Supplier',
            footerLeft: inv.document_date ? formatDate(inv.document_date) : undefined,
            footerRight: formatINR(inv.total_amount),
            badge: {
              label: status,
              bg: isConfirmed ? '#dcfce7' : isCancelled ? '#fee2e2' : '#fef9c3',
              color: isConfirmed ? '#166534' : isCancelled ? '#991b1b' : '#854d0e',
            },
          };
        }}
        detailConfig={(inv) => {
          const status = inv.commercial_status || inv.status || 'DRAFT';
          return {
            title: inv.document_number,
            subtitle: inv.supplier_name || 'Unknown Supplier',
            sections: [
              {
                title: 'Invoice Details',
                properties: [
                  { label: 'Supplier', value: inv.supplier_name || 'Unknown Supplier', fullWidth: true },
                  { label: 'Vendor Bill No.', value: inv.vendor_invoice_number || '—' },
                  { label: 'Date', value: formatDate(inv.document_date) || '—' },
                  { label: 'Status', value: status },
                ],
              },
            ],
            summary: {
              title: 'Amount Summary',
              rows: [
                { label: 'Total Amount', value: formatINR(inv.total_amount), isBold: true, color: '#008069' },
              ],
            },
            actions: [
              {
                label: 'View',
                icon: <Eye size={16} />,
                variant: 'secondary',
                onClick: () => goTo(`/purchase-invoices/${inv.id}`),
              },
              ...(status === 'DRAFT' && handleApprove
                ? [
                    {
                      label: 'Approve',
                      icon: <CheckCircle size={16} />,
                      variant: 'primary' as const,
                      onClick: () => handleApprove(inv.id),
                    },
                  ]
                : []),
            ],
          };
        }}
      />

      <MobileFAB
        onClick={() => goTo('/purchase-invoices/new')}
        label="New Invoice"
        icon={<Plus size={22} />}
      />
    </div>
  );
};
