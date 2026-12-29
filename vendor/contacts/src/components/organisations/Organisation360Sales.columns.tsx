import React from 'react';
import { styles } from './OrganisationList.desktop.styles';
import { ExternalLink } from 'lucide-react';

export const getOrganisation360SalesColumns = (ctx: { onNavigate?: (path: string) => void; selectedOrg: any }) => {
  const { onNavigate, selectedOrg } = ctx;
  const salesOrdersColumns = [
    {
      key: 'order_number',
      label: 'Order Number',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => (
        <span
          style={{
            fontWeight: 700,
            color: '#2563eb',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
          onClick={(e) => {
            e.stopPropagation();
            onNavigate?.(`/sales-orders/${row.id}`);
          }}
          onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
          onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
          title={`View order details for ${val || 'SO-' + row.id}`}
        >
          {val || `SO-${row.id}`}
        </span>
      )
    },
    {
      key: 'order_date',
      label: 'Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? new Date(val).toLocaleDateString() : 'N/A'
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => (
        <span style={{
          ...styles.badge,
          backgroundColor: val === 'Completed' ? '#ecfdf5' : '#fef9c3',
          color: val === 'Completed' ? '#10b981' : '#ca8a04'
        }}>
          {val}
        </span>
      )
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => `₹${val?.toLocaleString() || 0}`
    },
    {
      key: 'channel',
      label: 'Channel',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'remarks',
      label: 'Remarks',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val || 'N/A'
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'right' as const,
      render: (_val: any, row: any) => (
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigate?.(`/sales-orders/${row.id}`);
            }}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#1e293b',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            View Details
          </button>
        </div>
      )
    }
  ];

  const salesChallansColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'challan_number',
      label: 'Challan Number',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => (
        <span 
          style={{ fontWeight: 700, color: '#2563eb', cursor: 'pointer' }}
          onClick={() => onNavigate?.(`/sales-challans/${row.id}`)}
        >
          {val || `CH-${row.id}`}
        </span>
      )
    },
    {
      key: 'challan_date',
      label: 'Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? new Date(val).toLocaleDateString() : 'N/A'
    },
    {
      key: 'sales_order_id',
      label: 'Order Ref',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => row.sales_order_number || (val ? `Order #${val}` : 'Direct / Manual')
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Draft', value: 'DRAFT' },
        { label: 'Dispatched', value: 'DISPATCHED' },
        { label: 'Delivered', value: 'DELIVERED' },
        { label: 'Cancelled', value: 'CANCELLED' }
      ],
      render: (val: any) => {
        let bg = '#eff6ff';
        let color = '#1d4ed8';
        let border = '#bfdbfe';
        if (val === 'DISPATCHED') { bg = '#fffbeb'; color = '#b45309'; border = '#fde68a'; }
        else if (val === 'DELIVERED') { bg = '#ecfdf5'; color = '#047857'; border = '#a7f3d0'; }
        else if (val === 'CANCELLED') { bg = '#fef2f2'; color = '#b91c1c'; border = '#fecaca'; }
        return (
          <span style={{
            ...styles.badge,
            backgroundColor: bg,
            color: color,
            border: `1px solid ${border}`
          }}>
            {val || 'DRAFT'}
          </span>
        );
      }
    },
    {
      key: 'lines_count',
      label: 'Items Count',
      sortable: true,
      filterType: 'text' as const,
      render: (_v: any, row: any) => Array.isArray(row.lines) ? `${row.lines.length} Items` : '—'
    },
    {
      key: 'action',
      label: 'Actions',
      render: (_v: any, row: any) => (
        <button
          onClick={() => onNavigate?.(`/sales-challans/${row.id}/edit`)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 8px',
            fontSize: '0.75rem',
            fontWeight: 600,
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            color: '#1e293b',
            cursor: 'pointer'
          }}
        >
          View / Edit
        </button>
      )
    }
  ];

  const salesInvoicesColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'invoice_number',
      label: 'Invoice Number',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={{ fontWeight: 700 }}>{val}</span>
    },
    {
      key: 'invoice_date',
      label: 'Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? new Date(val).toLocaleDateString() : 'N/A'
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => (
        <span style={{
          ...styles.badge,
          backgroundColor: val === 'Paid' ? '#ecfdf5' : '#fef2f2',
          color: val === 'Paid' ? '#10b981' : '#ef4444'
        }}>
          {val}
        </span>
      )
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => `₹${val?.toLocaleString() || 0}`
    },
    {
      key: 'outstanding_amount',
      label: 'Outstanding',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => (
        <span style={{ color: val > 0 ? '#ef4444' : '#10b981' }}>
          ₹{val?.toLocaleString() || 0}
        </span>
      )
    },
    {
      key: 'due_date',
      label: 'Due Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? new Date(val).toLocaleDateString() : 'N/A'
    }
  ];

  const ledgerColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'posting_date',
      label: 'Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? new Date(val).toLocaleDateString() : 'N/A'
    },
    {
      key: 'voucher_number',
      label: 'Voucher No / Ref',
      sortable: true,
      filterType: 'text' as const,
      render: (_val: any, line: any) => <span style={{ fontFamily: 'monospace' }}>{line.voucher_number || line.reference_number || 'N/A'}</span>
    },
    {
      key: 'account_code',
      label: 'Account Code',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'description',
      label: 'Description',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val || 'N/A'
    },
    {
      key: 'debit_amount',
      label: 'Debit (Dr)',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val > 0 ? `₹${val.toLocaleString()}` : '-'
    },
    {
      key: 'credit_amount',
      label: 'Credit (Cr)',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val > 0 ? `₹${val.toLocaleString()}` : '-'
    }
  ];

  const stockLedgerColumns = [
    {
      key: 'transaction_date',
      label: 'Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, r: any) => {
        const d = val || r.date;
        return d ? new Date(d).toLocaleDateString() : 'N/A';
      }
    },
    {
      key: 'voucher_type',
      label: 'Voucher Type',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => (
        <span style={{
          padding: '2px 8px',
          borderRadius: '6px',
          fontSize: '0.75rem',
          fontWeight: 700,
          backgroundColor: '#eff6ff',
          color: '#1e40af',
          border: '1px solid #bfdbfe'
        }}>
          {val || 'CHALLAN'}
        </span>
      )
    },
    {
      key: 'voucher_id',
      label: 'Voucher Ref',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={styles.textMonoBoldDark}>{val}</span>
    },
    {
      key: 'variant_id',
      label: 'SKU / Variant',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, record: any) => {
        const displayName = record?.variant_name || record?.product_name || record?.metadata?.variant_name || record?.metadata?.product_name || record?.narration || val || 'Standard Item';
        return (
          <div style={styles.itemSkuCol}>
            <span style={styles.itemSkuName}>{displayName}</span>
            {val && displayName !== val && (
              <span style={styles.itemSkuCode}>{val}</span>
            )}
          </div>
        );
      }
    },
    {
      key: 'debit_qty',
      label: 'Issued (Dr)',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val > 0 ? <span style={styles.qtyIssuedDebit}>+{val}</span> : '-'
    },
    {
      key: 'credit_qty',
      label: 'Returned (Cr)',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val > 0 ? <span style={styles.qtyReturnedCredit}>-{val}</span> : '-'
    },
    {
      key: 'balance_qty',
      label: 'Net Holding (Balance)',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={styles.balanceNetQty}>{val ?? 0}</span>
    },
    {
      key: 'unit',
      label: 'Unit',
      render: (val: any) => val || 'PCS'
    },
    {
      key: 'narration',
      label: 'Narration',
      render: (val: any) => val || '—'
    }
  ];

  return {
    salesOrdersColumns,
    salesChallansColumns,
    salesInvoicesColumns,
    ledgerColumns,
    stockLedgerColumns,
  };
};
