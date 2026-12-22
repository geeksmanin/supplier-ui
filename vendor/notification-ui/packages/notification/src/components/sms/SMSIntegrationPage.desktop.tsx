import React from 'react';
import { Button, DataTable, Column, Select, ConfirmModal, DeleteIcon } from '@geeksman/core-ui';
import type { SMSGatewayViewProps } from '../../hooks/useSMSGateway';
import type { SMSAccount, SMSTemplate, SMSMessageLog } from './types';

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.55rem 0.75rem',
  borderRadius: '8px',
  border: '1px solid var(--color-border)',
  marginTop: '4px',
  fontSize: '0.875rem',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  fontSize: '0.82rem',
  fontWeight: 700,
  color: 'var(--color-text-secondary)',
  display: 'block',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'var(--color-surface)',
  borderRadius: '12px',
  border: '1px solid var(--color-border)',
  padding: '1.25rem 1.5rem',
};

export const SMSIntegrationPageDesktop: React.FC<SMSGatewayViewProps> = ({
  accounts,
  templates,
  logs,
  activeTab,
  setActiveTab,
  showAccountForm,
  setShowAccountForm,
  editingAccountId,
  accountForm,
  setAccountForm,
  openNewAccount,
  openEditAccount,
  handleSaveAccount,
  showTemplateForm,
  setShowTemplateForm,
  editingTemplateId,
  templateForm,
  setTemplateForm,
  openNewTemplate,
  openEditTemplate,
  handleLoadSynchxPreset,
  handleSaveTemplate,
  sendAccountId,
  setSendAccountId,
  sendTo,
  setSendTo,
  sendTemplateId,
  setSendTemplateId,
  sendOtpNum,
  setSendOtpNum,
  sendMessage,
  setSendMessage,
  handleSendTest,
  deleteTarget,
  setDeleteTarget,
  handleConfirmDelete,
  refreshAll,
}) => {
  const accountColumns: Column<SMSAccount>[] = [
    { key: 'connection_name', title: 'Connection Name', render: (row) => <strong>{row.connection_name}</strong> },
    { key: 'provider', title: 'Provider', render: (row) => <span>{row.provider}</span> },
    { key: 'sender_id', title: 'Sender ID', render: (row) => <code>{row.sender_id}</code> },
    { key: 'route', title: 'Route / Country', render: (row) => <span>{row.route} / {row.country}</span> },
    {
      key: 'status',
      title: 'Status',
      render: (row) => (
        <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>
          {row.is_active ? (row.is_default ? 'ACTIVE (DEFAULT)' : 'ACTIVE') : 'INACTIVE'}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant="secondary" onClick={() => openEditAccount(row)}>
            Edit
          </Button>
          <button
            type="button"
            aria-label={`Delete ${row.connection_name}`}
            onClick={() => setDeleteTarget({ kind: 'account', id: row.id, label: row.connection_name })}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-danger)' }}
          >
            <DeleteIcon />
          </button>
        </div>
      ),
    },
  ];

  const templateColumns: Column<SMSTemplate>[] = [
    { key: 'name', title: 'Template Name', render: (row) => <strong>{row.name}</strong> },
    { key: 'dlt_template_id', title: 'DLT Template ID', render: (row) => <code>{row.dlt_template_id}</code> },
    { key: 'content', title: 'Content', render: (row) => <span style={{ fontSize: '0.82rem' }}>{row.content}</span> },
    {
      key: 'actions',
      title: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant="secondary" onClick={() => openEditTemplate(row)}>
            Edit
          </Button>
          <button
            type="button"
            aria-label={`Delete ${row.name}`}
            onClick={() => setDeleteTarget({ kind: 'template', id: row.id, label: row.name })}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-danger)' }}
          >
            <DeleteIcon />
          </button>
        </div>
      ),
    },
  ];

  const logColumns: Column<SMSMessageLog>[] = [
    { key: 'recipient_phone', title: 'Recipient', render: (row) => <span>{row.recipient_phone}</span> },
    { key: 'template_name', title: 'Template', render: (row) => <span>{row.template_name || '-'}</span> },
    { key: 'dlt_template_id', title: 'DLT ID', render: (row) => <code>{row.dlt_template_id || '-'}</code> },
    { key: 'content', title: 'Message', render: (row) => <span style={{ fontSize: '0.82rem' }}>{row.content}</span> },
    { key: 'status', title: 'Status', render: (row) => <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{row.status}</span> },
  ];

  return (
    <div style={{ width: '100%', padding: '1rem 1.5rem', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant={activeTab === 'accounts' ? 'primary' : 'secondary'} onClick={() => setActiveTab('accounts')}>
            SMS Gateways ({accounts.length})
          </Button>
          <Button variant={activeTab === 'templates' ? 'primary' : 'secondary'} onClick={() => setActiveTab('templates')}>
            DLT Templates ({templates.length})
          </Button>
          <Button variant={activeTab === 'send' ? 'primary' : 'secondary'} onClick={() => setActiveTab('send')}>
            Send & Logs ({logs.length})
          </Button>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant="secondary" onClick={refreshAll}>
            Refresh
          </Button>
          {activeTab === 'accounts' && (
            <Button id="btn-new-sms-account" variant="primary" onClick={openNewAccount}>
              + Connect SMS Gateway
            </Button>
          )}
          {activeTab === 'templates' && (
            <Button id="btn-new-sms-template" variant="primary" onClick={openNewTemplate}>
              + Add DLT Template
            </Button>
          )}
        </div>
      </div>

      {activeTab === 'accounts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {showAccountForm && (
            <form onSubmit={handleSaveAccount} style={cardStyle}>
              <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>
                {editingAccountId ? 'Edit SMS Gateway' : 'Connect SMS Gateway (YourBulkSMS)'}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={labelStyle}>Connection Name *</label>
                  <input
                    id="sms-connection-name"
                    type="text"
                    required
                    value={accountForm.connection_name}
                    onChange={(e) => setAccountForm({ ...accountForm, connection_name: e.target.value })}
                    placeholder="e.g. SynchX OTP Gateway"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Provider</label>
                  <Select
                    value={accountForm.provider}
                    onChange={(val) => setAccountForm({ ...accountForm, provider: String(val) })}
                    options={[
                      { value: 'YOURBULKSMS', label: 'YourBulkSMS HTTP API' },
                      { value: 'GENERIC_HTTP', label: 'Generic HTTP SMS API' },
                    ]}
                  />
                </div>
                <div>
                  <label style={labelStyle}>API Endpoint URL *</label>
                  <input
                    id="sms-api-url"
                    type="text"
                    required
                    value={accountForm.api_url}
                    onChange={(e) => setAccountForm({ ...accountForm, api_url: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Auth Key *</label>
                  <input
                    id="sms-auth-key"
                    type="text"
                    required
                    value={accountForm.auth_key}
                    onChange={(e) => setAccountForm({ ...accountForm, auth_key: e.target.value })}
                    placeholder="YourBulkSMS authkey"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Sender ID (6 chars) *</label>
                  <input
                    id="sms-sender-id"
                    type="text"
                    required
                    value={accountForm.sender_id}
                    onChange={(e) => setAccountForm({ ...accountForm, sender_id: e.target.value })}
                    placeholder="SYNCHX"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Route</label>
                  <input
                    id="sms-route"
                    type="text"
                    value={accountForm.route}
                    onChange={(e) => setAccountForm({ ...accountForm, route: e.target.value })}
                    placeholder="2"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Country Code</label>
                  <input
                    id="sms-country"
                    type="text"
                    value={accountForm.country}
                    onChange={(e) => setAccountForm({ ...accountForm, country: e.target.value })}
                    placeholder="0"
                    style={inputStyle}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingTop: '20px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                    <input
                      id="sms-is-default"
                      type="checkbox"
                      checked={accountForm.is_default}
                      onChange={(e) => setAccountForm({ ...accountForm, is_default: e.target.checked })}
                    />
                    Default Gateway
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                    <input
                      id="sms-is-active"
                      type="checkbox"
                      checked={accountForm.is_active}
                      onChange={(e) => setAccountForm({ ...accountForm, is_active: e.target.checked })}
                    />
                    Active
                  </label>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '1rem' }}>
                <Button variant="secondary" onClick={() => setShowAccountForm(false)}>
                  Cancel
                </Button>
                <Button id="btn-save-sms-account" type="submit" variant="primary">
                  Save Gateway
                </Button>
              </div>
            </form>
          )}
          <DataTable columns={accountColumns} data={accounts} keyExtractor={(row) => row.id} />
        </div>
      )}

      {activeTab === 'templates' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {showTemplateForm && (
            <form onSubmit={handleSaveTemplate} style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0 }}>{editingTemplateId ? 'Edit DLT Template' : 'Add DLT SMS Template'}</h3>
                <Button id="btn-load-synchx-preset" variant="secondary" onClick={handleLoadSynchxPreset}>
                  Load SynchX OTP Preset
                </Button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={labelStyle}>SMS Gateway Account *</label>
                  <Select
                    value={templateForm.account_id}
                    onChange={(val) => setTemplateForm({ ...templateForm, account_id: String(val) })}
                    options={accounts.map((a) => ({ value: a.id, label: `${a.connection_name} (${a.sender_id})` }))}
                    placeholder="Select Gateway"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Template Key / Name *</label>
                  <input
                    id="sms-tmpl-name"
                    type="text"
                    required
                    value={templateForm.name}
                    onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                    placeholder="synchx_otp"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>DLT Template ID (DLT_TE_ID) *</label>
                  <input
                    id="sms-tmpl-dlt-id"
                    type="text"
                    required
                    value={templateForm.dlt_template_id}
                    onChange={(e) => setTemplateForm({ ...templateForm, dlt_template_id: e.target.value })}
                    placeholder="1777179689130854318"
                    style={inputStyle}
                  />
                </div>
              </div>
              <div style={{ marginTop: '1rem' }}>
                <label style={labelStyle}>DLT Approved Content (use {'{#num#}'} for OTP variable) *</label>
                <textarea
                  id="sms-tmpl-content"
                  required
                  rows={3}
                  value={templateForm.content}
                  onChange={(e) => setTemplateForm({ ...templateForm, content: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '1rem' }}>
                <Button variant="secondary" onClick={() => setShowTemplateForm(false)}>
                  Cancel
                </Button>
                <Button id="btn-save-sms-template" type="submit" variant="primary">
                  Save Template
                </Button>
              </div>
            </form>
          )}
          <DataTable columns={templateColumns} data={templates} keyExtractor={(row) => row.id} />
        </div>
      )}

      {activeTab === 'send' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <form onSubmit={handleSendTest} style={cardStyle}>
            <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Dispatch Test SMS</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Gateway Account</label>
                <Select
                  value={sendAccountId}
                  onChange={(val) => setSendAccountId(String(val))}
                  options={accounts.map((a) => ({ value: a.id, label: `${a.connection_name} (${a.sender_id})` }))}
                  placeholder="Use Default Gateway"
                />
              </div>
              <div>
                <label style={labelStyle}>Recipient Mobile *</label>
                <input
                  id="sms-send-to"
                  type="text"
                  required
                  value={sendTo}
                  onChange={(e) => setSendTo(e.target.value)}
                  placeholder="9876543210"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>DLT Template (Optional)</label>
                <Select
                  value={sendTemplateId}
                  onChange={(val) => setSendTemplateId(String(val))}
                  options={templates.map((t) => ({ value: t.id, label: `${t.name} (${t.dlt_template_id})` }))}
                  placeholder="Custom Message"
                />
              </div>
              {sendTemplateId ? (
                <div>
                  <label style={labelStyle}>OTP / {'{#num#}'} Value</label>
                  <input
                    id="sms-send-otp"
                    type="text"
                    value={sendOtpNum}
                    onChange={(e) => setSendOtpNum(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              ) : (
                <div>
                  <label style={labelStyle}>Message Text *</label>
                  <input
                    id="sms-send-message"
                    type="text"
                    required={!sendTemplateId}
                    value={sendMessage}
                    onChange={(e) => setSendMessage(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <Button id="btn-send-test-sms" type="submit" variant="primary">
                Send Test SMS
              </Button>
            </div>
          </form>
          <DataTable columns={logColumns} data={logs} keyExtractor={(row) => row.id} />
        </div>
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
