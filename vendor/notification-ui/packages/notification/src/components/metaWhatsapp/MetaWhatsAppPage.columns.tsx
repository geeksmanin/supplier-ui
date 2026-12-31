import React from 'react';
import { Column, DeleteIcon } from '@geeksman/core-ui';
import {
  WhatsAppTemplate,
  WhatsAppContact,
  WhatsAppLog,
  MetaTestPayload,
} from './types';
import { metaStyles } from './MetaWhatsAppPage.desktop.styles';
import { extractTemplateVariables } from './templateUtils';

interface TemplateColumnActions {
  setTestPayload: React.Dispatch<React.SetStateAction<MetaTestPayload>>;
  setIsTestModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setTemplateToDelete: React.Dispatch<React.SetStateAction<{ name: string; accountId?: string } | null>>;
  setIsDeleteConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const getMetaTemplateColumns = ({
  setTestPayload,
  setIsTestModalOpen,
  setTemplateToDelete,
  setIsDeleteConfirmOpen,
}: TemplateColumnActions): Column<WhatsAppTemplate>[] => [
  {
    key: 'name',
    label: 'Template Name',
    sortable: true,
    render: (val) => <span style={{ fontWeight: 700, color: '#0f172a' }}>{val}</span>,
  },
  {
    key: 'language',
    label: 'Language',
    sortable: true,
    render: (val) => <span style={{ color: '#64748b' }}>{val}</span>,
  },
  {
    key: 'category',
    label: 'Category',
    sortable: true,
    render: (val) => (
      <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', backgroundColor: '#f1f5f9', color: '#475569' }}>
        {val}
      </span>
    ),
  },
  {
    key: 'status',
    label: 'Approval Status',
    sortable: true,
    render: (val) => (
      <span
        style={{
          fontSize: '0.72rem',
          fontWeight: 800,
          padding: '2px 8px',
          borderRadius: '6px',
          backgroundColor: val === 'APPROVED' ? '#dcfce7' : '#fef3c7',
          color: val === 'APPROVED' ? '#15803d' : '#92400e',
        }}
      >
        {val}
      </span>
    ),
  },
  {
    key: 'components',
    label: 'Body Text Preview',
    render: (val) => {
      const parsed = extractTemplateVariables(val);
      return (
        <span style={{ fontSize: '0.78rem', color: '#475569', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', maxWidth: '300px' }}>
          {parsed.bodyText || '—'}
        </span>
      );
    },
  },
  {
    key: 'actions',
    label: 'Actions',
    align: 'center' as const,
    width: '140px',
    render: (_, row) => (
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'center' }} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => {
            setTestPayload((prev) => ({
              ...prev,
              message_type: 'TEMPLATE',
              template_name: row.name,
              account_id: row.account_id || prev.account_id,
            }));
            setIsTestModalOpen(true);
          }}
          title="Test Send Template"
          style={metaStyles.testSendBtn}
        >
          <span>🚀</span> Test Send
        </button>
        <button
          type="button"
          onClick={() => {
            setTemplateToDelete({ name: row.name, accountId: row.account_id });
            setIsDeleteConfirmOpen(true);
          }}
          title="Delete Template"
          style={metaStyles.deleteIconBtn}
        >
          <DeleteIcon width={15} height={15} />
        </button>
      </div>
    ),
  },
];

export const getMetaContactColumns = (): Column<WhatsAppContact>[] => [
  {
    key: 'phone_number',
    label: 'Recipient Phone',
    sortable: true,
    render: (val) => <span style={{ fontWeight: 800, color: '#0f172a' }}>{val}</span>,
  },
  {
    key: 'contact_name',
    label: 'Contact Name',
    sortable: true,
    render: (val) => <span style={{ color: '#334155' }}>{val || '—'}</span>,
  },
  {
    key: 'status',
    label: 'Verification Status',
    sortable: true,
    render: (val) => (
      <span
        style={{
          fontSize: '0.72rem',
          fontWeight: 800,
          padding: '2px 8px',
          borderRadius: '6px',
          backgroundColor: val === 'NOT_ON_WHATSAPP' ? '#fee2e2' : '#dcfce7',
          color: val === 'NOT_ON_WHATSAPP' ? '#b91c1c' : '#15803d',
        }}
      >
        {val}
      </span>
    ),
  },
  {
    key: 'window',
    label: '24h Session Window',
    render: (_, ct) => {
      const lastInbound = ct.last_inbound_at ? new Date(ct.last_inbound_at).getTime() : 0;
      const isIn24hWindow = lastInbound > 0 && Date.now() - lastInbound <= 24 * 60 * 60 * 1000;
      return isIn24hWindow ? (
        <span style={{ color: '#16a34a', fontWeight: 800, fontSize: '0.82rem' }}>🟢 24h Session Active (Free Text/Media)</span>
      ) : (
        <span style={{ color: '#64748b', fontWeight: 600, fontSize: '0.82rem' }}>🔴 Out of Window (Requires Template)</span>
      );
    },
  },
  {
    key: 'last_inbound_at',
    label: 'Last Inbound Activity',
    sortable: true,
    render: (val) => (
      <span style={{ color: '#64748b', fontSize: '0.82rem' }}>
        {val ? new Date(val).toLocaleString() : 'No inbound message yet'}
      </span>
    ),
  },
];

export const getMetaLogColumns = (): Column<WhatsAppLog>[] => [
  {
    key: 'created_at',
    label: 'Date/Time',
    sortable: true,
    render: (val) => <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{new Date(val).toLocaleString()}</span>,
  },
  {
    key: 'direction',
    label: 'Direction',
    sortable: true,
    render: (val) => (
      <span style={{ fontWeight: 800, color: val === 'OUTBOUND' ? '#2563eb' : '#16a34a', fontSize: '0.82rem' }}>
        {val === 'OUTBOUND' ? '↗ Outbound' : '↙ Inbound'}
      </span>
    ),
  },
  {
    key: 'recipient_phone',
    label: 'Recipient Phone',
    sortable: true,
    render: (val) => <span style={{ fontWeight: 800, color: '#0f172a' }}>{val}</span>,
  },
  {
    key: 'message_type',
    label: 'Type',
    sortable: true,
    render: (val, row) => (
      <span style={{ color: '#475569', fontSize: '0.82rem' }}>
        {val} {row.template_name ? `(${row.template_name})` : ''}
      </span>
    ),
  },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    render: (val) => {
      const isSuccess = ['SENT', 'DELIVERED', 'READ'].includes(val);
      return (
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 800,
            padding: '2px 8px',
            borderRadius: '6px',
            backgroundColor: isSuccess ? '#dcfce7' : '#fee2e2',
            color: isSuccess ? '#15803d' : '#b91c1c',
          }}
        >
          {val}
        </span>
      );
    },
  },
  {
    key: 'details',
    label: 'Details',
    render: (_, row) => (
      <span
        style={{ color: '#64748b', fontSize: '0.78rem', maxWidth: '320px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        title={row.error_details || row.content || row.wamid || ''}
      >
        {row.error_details || row.content || row.wamid || '—'}
      </span>
    ),
  },
];
