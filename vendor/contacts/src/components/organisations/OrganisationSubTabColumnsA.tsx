import React from 'react';
import { WhatsAppIcon } from '@geeksman/core-ui';
import { Edit2, Trash2, Phone, Award, Eye, Paperclip, Download } from 'lucide-react';
import { styles } from './OrganisationList.desktop.styles';
import type { Organisation, Contact, ProductSubscription, License, Address, Lead, AgencyRelation } from './OrganisationList.types';

export function getOrganisationCoreSubColumns(params: {
  selectedOrg: Organisation;
  setSelectedContactDetail: (c: Contact) => void;
  setSelectedSubscriptionDetail: (s: ProductSubscription) => void;
  handleDeleteContact: (orgId: string, id: string) => void;
  handleDeleteSubscription: (orgId: string, id: string) => void;
  handleDeleteLicense: (orgId: string, id: string) => void;
  handleDeleteAddress: (orgId: string, id: string) => void;
  setEditingLicenseId: (id: string) => void;
  setLicType: (v: string) => void;
  setLicHeading: (v: string) => void;
  setLicNumber: (v: string) => void;
  setLicProduct: (v: string) => void;
  setLicValidUpto: (v: string) => void;
  setLicIssueDate: (v: string) => void;
  setLicStatus: (v: any) => void;
  setShowLicenseDrawer: (v: boolean) => void;
  setEditingAddressId: (id: string) => void;
  setAddrType: (v: any) => void;
  setAddrLine: (v: string) => void;
  setAddrArea: (v: string) => void;
  setAddrPin: (v: string) => void;
  setAddrCity: (v: string) => void;
  setAddrState: (v: string) => void;
  setAddrPhone: (v: string) => void;
  setAddrEmail: (v: string) => void;
  setShowAddressDrawer: (v: boolean) => void;
  setAddressesMap: React.Dispatch<React.SetStateAction<Record<string, Address[]>>>;
  showToast: (msg: string, type?: any) => void;
  onNavigate: (path: string) => void;
}) {
  const {
    selectedOrg,
    setSelectedContactDetail,
    setSelectedSubscriptionDetail,
    handleDeleteContact,
    handleDeleteSubscription,
    handleDeleteLicense,
    handleDeleteAddress,
    setEditingLicenseId,
    setLicType,
    setLicHeading,
    setLicNumber,
    setLicProduct,
    setLicValidUpto,
    setLicIssueDate,
    setLicStatus,
    setShowLicenseDrawer,
    setEditingAddressId,
    setAddrType,
    setAddrLine,
    setAddrArea,
    setAddrPin,
    setAddrCity,
    setAddrState,
    setAddrPhone,
    setAddrEmail,
    setShowAddressDrawer,
    setAddressesMap,
    showToast,
    onNavigate,
  } = params;

  const contactsColumns = [
    {
      key: 'fullName',
      label: 'Full Name',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => (
        <span
          style={styles.contactNameLink}
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(`/crm/customer/${row.id}/360`);
          }}
        >
          {val || 'N/A'}
        </span>
      )
    },
    {
      key: 'designation',
      label: 'Designation',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'mobileNo',
      label: 'Phone number',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => {
        if (!val) return '—';
        return (
          <div style={styles.phoneCellWrapper}>
            <span style={styles.phoneBold}>{val}</span>
            <a
              href={`tel:${val}`}
              title="Call Contact"
              style={styles.callIconBtn}
              onClick={e => e.stopPropagation()}
            >
              <Phone size={12} />
            </a>
            <a
              href={`https://wa.me/${val.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              title="WhatsApp Contact"
              style={styles.waIconBtn}
              onClick={e => e.stopPropagation()}
            >
              <WhatsAppIcon size={14} />
            </a>
          </div>
        );
      }
    }
  ];

  const productsColumns = [
    {
      key: 'productName',
      label: 'Product / Subscription',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => (
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (row?.id) window.location.hash = `/subscriptions/${row.id}/edit`;
          }}
          style={styles.productNameWrap}
        >
          <Award size={15} style={styles.productIcon} />
          <span style={styles.productNameText}>{val}</span>
        </div>
      )
    },
    {
      key: 'licenseNumber',
      label: 'License Key',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => (
        <span style={styles.licenseBadge}>
          {val || row?.license_number || row?.licenseNumber || row?.license_key || 'N/A'}
        </span>
      )
    },
    {
      key: 'group',
      label: 'Group',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'totalQuantity',
      label: 'Total Qty',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'activeQuantity',
      label: 'Active Qty',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'activationDate',
      label: 'Activation Date',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'validUpto',
      label: 'Valid Upto',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'Active' },
        { label: 'Inactive', value: 'Inactive' },
        { label: 'Stop', value: 'Stop' }
      ],
      render: (val: any) => (
        <span style={val === 'Active' ? styles.badgeActive : styles.badgeInactive}>
          {(val || '').toUpperCase()}
        </span>
      )
    },
    {
      key: 'remark',
      label: 'Remark',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val || 'N/A'
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'right' as const,
      render: (_val: any, sub: any) => (
        <div style={styles.tableActionRowRight}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (sub?.id) window.location.hash = `/subscriptions/${sub.id}/edit`;
            }}
            style={styles.iconBtn}
            title="View Complete Subscription Details"
          >
            <Eye size={14} />
          </button>
        </div>
      )
    }
  ];

  const licensesColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'orgName',
      label: 'Organization Name',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.name || ''
    },
    {
      key: 'licenseType',
      label: 'License Type',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'licenseHeading',
      label: 'License Heading',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={styles.textBold}>{val}</span>
    },
    {
      key: 'licenseNumber',
      label: 'License No.',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={styles.textMono}>{val}</span>
    },
    {
      key: 'assignedProduct',
      label: 'Assigned Product',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'issueDate',
      label: 'Issue Date',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'validUpto',
      label: 'Valid Upto',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'attachmentName',
      label: 'Attachment',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? (
        <a href="#" onClick={(e) => { e.preventDefault(); showToast(`Opening attachment: ${val}`, 'info'); }} style={styles.attachmentLink}>
          <Paperclip size={12} /> {val}
        </a>
      ) : (
        <span style={styles.textMuted}>N/A</span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'Active' },
        { label: 'Expired', value: 'Expired' },
        { label: 'Suspended', value: 'Suspended' }
      ],
      render: (val: any) => (
        <span style={val === 'Active' ? styles.badgeActive : styles.badgeInactive}>
          {(val || '').toUpperCase()}
        </span>
      )
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'right' as const,
      render: () => (
        <button onClick={() => showToast(`License copy triggered`, 'success')} style={styles.iconBtn} title="Download Key">
          <Download size={14} />
        </button>
      )
    }
  ];

  const addressesColumns = [
    {
      key: 'type',
      label: 'Address Type',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Primary', value: 'Primary' },
        { label: 'Billing', value: 'Billing' },
        { label: 'Shipping', value: 'Shipping' }
      ]
    },
    {
      key: 'addressLine',
      label: 'Address Line',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'area',
      label: 'Area',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'city',
      label: 'City',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'state',
      label: 'State',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'pin',
      label: 'PIN Code',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'right' as const,
      render: (_val: any, addr: any) => (
        <button onClick={() => {
          setAddressesMap(prev => ({ ...prev, [selectedOrg.id]: prev[selectedOrg.id].filter(a => a.id !== addr.id) }));
          showToast('Address removed', 'success');
        }} style={{ ...styles.iconBtn, color: '#ef4444' }} title="Delete Address">
          <Trash2 size={14} />
        </button>
      )
    }
  ];

  return {
    contactsColumns,
    productsColumns,
    licensesColumns,
    addressesColumns,
  };
}
