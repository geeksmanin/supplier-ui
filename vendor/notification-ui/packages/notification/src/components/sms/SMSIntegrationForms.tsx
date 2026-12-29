import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import type { SMSGatewayViewProps } from '../../hooks/useSMSGateway';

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

export const SMSAccountFormCard: React.FC<
  Pick<
    SMSGatewayViewProps,
    'editingAccountId' | 'accountForm' | 'setAccountForm' | 'handleSaveAccount' | 'setShowAccountForm'
  >
> = ({ editingAccountId, accountForm, setAccountForm, handleSaveAccount, setShowAccountForm }) => (
  <form onSubmit={handleSaveAccount} style={cardStyle}>
    <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>
      {editingAccountId ? 'Edit SMS Gateway' : 'Connect SMS Gateway'}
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
        <label style={labelStyle}>Carrier / Provider</label>
        <Select
          value={accountForm.provider}
          onChange={(val) => setAccountForm({ ...accountForm, provider: String(val) })}
          options={[
            { value: 'YOURBULKSMS', label: 'YourBulkSMS HTTP API' },
            { value: 'GENERIC_HTTP', label: 'Generic HTTP Carrier API' },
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
          placeholder="Gateway authkey"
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
);

export const SMSTemplateFormCard: React.FC<
  Pick<
    SMSGatewayViewProps,
    | 'accounts'
    | 'editingTemplateId'
    | 'templateForm'
    | 'setTemplateForm'
    | 'handleLoadSynchxPreset'
    | 'handleSaveTemplate'
    | 'setShowTemplateForm'
  >
> = ({
  accounts,
  editingTemplateId,
  templateForm,
  setTemplateForm,
  handleLoadSynchxPreset,
  handleSaveTemplate,
  setShowTemplateForm,
}) => (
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
);

export const SMSSendTestCard: React.FC<
  Pick<
    SMSGatewayViewProps,
    | 'accounts'
    | 'templates'
    | 'sendAccountId'
    | 'setSendAccountId'
    | 'sendTo'
    | 'setSendTo'
    | 'sendTemplateId'
    | 'setSendTemplateId'
    | 'sendOtpNum'
    | 'setSendOtpNum'
    | 'sendMessage'
    | 'setSendMessage'
    | 'handleSendTest'
  >
> = ({
  accounts,
  templates,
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
}) => (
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
);
