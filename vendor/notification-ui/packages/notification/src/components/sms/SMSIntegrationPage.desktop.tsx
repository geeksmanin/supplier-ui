import React from 'react';
import {
  Button,
  DataTable,
  Column,
  ConfirmModal,
  EditIcon,
  DeleteIcon,
  ViewIcon,
} from '@geeksman/core-ui';
import type { SMSActiveTab, SMSGatewayViewProps } from '../../hooks/useSMSGateway';
import type { SMSAccount, SMSTemplate, SMSMessageLog } from './types';
import { SMSAccountFormCard, SMSTemplateFormCard, SMSSendTestCard } from './SMSIntegrationForms';

const iconActionBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '28px',
  height: '28px',
  padding: 0,
  borderRadius: '6px',
  border: '1px solid var(--color-border)',
  backgroundColor: 'var(--color-surface)',
  color: 'var(--color-text-secondary)',
  cursor: 'pointer',
};

const deleteIconBtnStyle: React.CSSProperties = {
  ...iconActionBtnStyle,
  color: 'var(--color-danger)',
  border: '1px solid var(--color-danger)',
};

export const SMSIntegrationPageDesktop: React.FC<SMSGatewayViewProps> = (props) => {
  const {
    accounts,
    templates,
    logs,
    accountsTotal,
    templatesTotal,
    logsTotal,
    activeTab,
    setActiveTab,
    search,
    setSearch,
    page,
    setPage,
    pageSize,
    setPageSize,
    columnFilters,
    setColumnFilters,
    showAccountForm,
    openNewAccount,
    openEditAccount,
    showTemplateForm,
    openNewTemplate,
    openEditTemplate,
    deleteTarget,
    setDeleteTarget,
    handleConfirmDelete,
    inspectLog,
    setInspectLog,
    refreshAll,
    exportAllAccounts,
    exportAllTemplates,
    exportAllLogs,
  } = props;

  const tabButton = (tab: SMSActiveTab, label: string) => {
    const isActive = activeTab === tab;
    return (
      <button
        type="button"
        onClick={() => setActiveTab(tab)}
        style={{
          padding: '0.7rem 1rem',
          fontSize: '0.9rem',
          fontWeight: isActive ? 700 : 600,
          color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
          borderBottom: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
          borderTop: 'none',
          borderLeft: 'none',
          borderRight: 'none',
          background: 'transparent',
          cursor: 'pointer',
        }}
      >
        {label}
      </button>
    );
  };

  const accountColumns: Column<SMSAccount>[] = [
    {
      key: 'connection_name',
      label: 'Connection Name',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Filter connection...',
      render: (_val, row) => <strong>{row.connection_name}</strong>,
    },
    {
      key: 'provider',
      label: 'Provider',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Filter provider...',
      render: (_val, row) => <span>{row.provider}</span>,
    },
    {
      key: 'sender_id',
      label: 'Sender ID',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Filter sender ID...',
      render: (_val, row) => <code>{row.sender_id}</code>,
    },
    {
      key: 'route',
      label: 'Route / Country',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Filter route...',
      render: (_val, row) => <span>{row.route} / {row.country}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select',
      filterOptions: [
        { label: 'Active (Default)', value: 'ACTIVE (DEFAULT)' },
        { label: 'Active', value: 'ACTIVE' },
        { label: 'Inactive', value: 'INACTIVE' },
      ],
      render: (_val, row) => (
        <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>
          {row.is_active ? (row.is_default ? 'ACTIVE (DEFAULT)' : 'ACTIVE') : 'INACTIVE'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      render: (_val, row) => (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            title={`Edit ${row.connection_name}`}
            aria-label={`Edit ${row.connection_name}`}
            onClick={(e) => {
              e.stopPropagation();
              openEditAccount(row);
            }}
            style={iconActionBtnStyle}
          >
            <EditIcon width={14} height={14} />
          </button>
          <button
            type="button"
            title={`Delete ${row.connection_name}`}
            aria-label={`Delete ${row.connection_name}`}
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget({ kind: 'account', id: row.id, label: row.connection_name });
            }}
            style={deleteIconBtnStyle}
          >
            <DeleteIcon width={14} height={14} />
          </button>
        </div>
      ),
    },
  ];

  const templateColumns: Column<SMSTemplate>[] = [
    {
      key: 'name',
      label: 'Template Name',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Filter template...',
      render: (_val, row) => <strong>{row.name}</strong>,
    },
    {
      key: 'dlt_template_id',
      label: 'DLT Template ID',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Filter DLT ID...',
      render: (_val, row) => <code>{row.dlt_template_id}</code>,
    },
    {
      key: 'content',
      label: 'Content',
      filterType: 'text',
      filterPlaceholder: 'Filter content...',
      render: (_val, row) => <span style={{ fontSize: '0.82rem' }}>{row.content}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      render: (_val, row) => (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            title={`Edit ${row.name}`}
            aria-label={`Edit ${row.name}`}
            onClick={(e) => {
              e.stopPropagation();
              openEditTemplate(row);
            }}
            style={iconActionBtnStyle}
          >
            <EditIcon width={14} height={14} />
          </button>
          <button
            type="button"
            title={`Delete ${row.name}`}
            aria-label={`Delete ${row.name}`}
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget({ kind: 'template', id: row.id, label: row.name });
            }}
            style={deleteIconBtnStyle}
          >
            <DeleteIcon width={14} height={14} />
          </button>
        </div>
      ),
    },
  ];

  const logColumns: Column<SMSMessageLog>[] = [
    {
      key: 'recipient_phone',
      label: 'Recipient',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Filter recipient...',
      render: (_val, row) => <span>{row.recipient_phone}</span>,
    },
    {
      key: 'template_name',
      label: 'Template',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Filter template...',
      render: (_val, row) => <span>{row.template_name || '-'}</span>,
    },
    {
      key: 'dlt_template_id',
      label: 'DLT ID',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Filter DLT ID...',
      render: (_val, row) => <code>{row.dlt_template_id || '-'}</code>,
    },
    {
      key: 'content',
      label: 'Message',
      filterType: 'text',
      filterPlaceholder: 'Filter message...',
      render: (_val, row) => <span style={{ fontSize: '0.82rem' }}>{row.content}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select',
      filterOptions: [
        { label: 'Sent', value: 'SENT' },
        { label: 'Failed', value: 'FAILED' },
        { label: 'Pending', value: 'PENDING' },
      ],
      render: (_val, row) => <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{row.status}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      render: (_val, row) => (
        <button
          type="button"
          title="View Gateway Response"
          aria-label="View Gateway Response"
          onClick={(e) => {
            e.stopPropagation();
            setInspectLog(row);
          }}
          style={iconActionBtnStyle}
        >
          <ViewIcon width={14} height={14} />
        </button>
      ),
    },
  ];

  return (
    <div style={{ width: '100%', padding: '0.5rem 1.25rem 1.5rem', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--color-border)', marginBottom: '1rem' }}>
        {tabButton('accounts', `SMS Gateways (${accountsTotal})`)}
        {tabButton('templates', `DLT Templates (${templatesTotal})`)}
        {tabButton('send', `Send & Logs (${logsTotal})`)}
      </div>

      {activeTab === 'accounts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {showAccountForm && <SMSAccountFormCard {...props} />}
          <DataTable
            columns={accountColumns}
            data={accounts}
            rowId={(row) => row.id}
            searchVal={search}
            setSearchVal={setSearch}
            currentPage={page}
            setCurrentPage={setPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            totalItems={accountsTotal}
            columnFilters={columnFilters}
            setColumnFilters={setColumnFilters}
            searchPlaceholder="Search connections, providers, sender IDs..."
            onRefresh={refreshAll}
            onExportAll={exportAllAccounts}
            onRowClick={(row) => openEditAccount(row)}
            actionButton={
              <Button id="btn-new-sms-account" variant="primary" onClick={openNewAccount}>
                + Connect SMS Gateway
              </Button>
            }
          />
        </div>
      )}

      {activeTab === 'templates' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {showTemplateForm && <SMSTemplateFormCard {...props} />}
          <DataTable
            columns={templateColumns}
            data={templates}
            rowId={(row) => row.id}
            searchVal={search}
            setSearchVal={setSearch}
            currentPage={page}
            setCurrentPage={setPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            totalItems={templatesTotal}
            columnFilters={columnFilters}
            setColumnFilters={setColumnFilters}
            searchPlaceholder="Search DLT templates, IDs, content..."
            onRefresh={refreshAll}
            onExportAll={exportAllTemplates}
            onRowClick={(row) => openEditTemplate(row)}
            actionButton={
              <Button id="btn-new-sms-template" variant="primary" onClick={openNewTemplate}>
                + Add DLT Template
              </Button>
            }
          />
        </div>
      )}

      {activeTab === 'send' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <SMSSendTestCard {...props} />
          <DataTable
            columns={logColumns}
            data={logs}
            rowId={(row) => row.id}
            searchVal={search}
            setSearchVal={setSearch}
            currentPage={page}
            setCurrentPage={setPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            totalItems={logsTotal}
            columnFilters={columnFilters}
            setColumnFilters={setColumnFilters}
            searchPlaceholder="Search recipients, templates, messages..."
            onRefresh={refreshAll}
            onExportAll={exportAllLogs}
            onRowClick={(row) => setInspectLog(row)}
          />
        </div>
      )}

      {inspectLog && (
        <ConfirmModal
          isOpen={true}
          title={`SMS Log (${inspectLog.status})`}
          message={`Recipient: ${inspectLog.recipient_phone}\nProvider ID: ${inspectLog.provider_message_id || '-'}\nResponse: ${inspectLog.response_raw || inspectLog.error_details || '-'}`}
          confirmText="Close"
          onConfirm={() => setInspectLog(null)}
          onCancel={() => setInspectLog(null)}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Confirm Delete"
        message={`Are you sure you want to delete "${deleteTarget?.label || ''}"?`}
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
