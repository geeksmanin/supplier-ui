import React from 'react';
import { WHATSAPP_GREEN, WhatsAppAccount, MetaBlueTickIcon } from './types';
import { metaStyles } from './MetaWhatsAppPage.desktop.styles';

interface MetaWhatsAppAccountsTabProps {
  accounts: WhatsAppAccount[];
  loading: boolean;
  baseURL: string;
  tenantCode: string;
  onConnectNew: () => void;
  onSyncTemplates: (accountID: string) => void;
  onEditAccount: (acc: WhatsAppAccount) => void;
  onTestAccount: (accountID: string) => void;
  onCopy: (text: string) => void;
}

export const MetaWhatsAppAccountsTab: React.FC<MetaWhatsAppAccountsTabProps> = ({
  accounts,
  loading,
  baseURL,
  tenantCode,
  onConnectNew,
  onSyncTemplates,
  onEditAccount,
  onTestAccount,
  onCopy,
}) => {
  if (loading) {
    return (
      <div style={metaStyles.accountsGrid}>
        {[0, 1, 2].map((idx) => (
          <div key={idx} style={metaStyles.skeletonCard}>
            <div style={{ ...metaStyles.skeletonBar, width: '60%' }} />
            <div style={{ ...metaStyles.skeletonBar, width: '40%' }} />
            <div style={{ ...metaStyles.skeletonBar, width: '90%', height: '54px' }} />
            <div style={{ ...metaStyles.skeletonBar, width: '100%', height: '34px' }} />
          </div>
        ))}
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div style={metaStyles.accountsGrid}>
        <div style={metaStyles.emptyCard}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📱</div>
          <h3 style={{ margin: '0 0 0.5rem', color: '#0f172a', fontSize: '1.2rem', fontWeight: 800 }}>
            No Meta WhatsApp Business Account Connected
          </h3>
          <p style={{ margin: '0 auto 1.5rem', color: '#64748b', fontSize: '0.9rem', maxWidth: '480px', lineHeight: 1.5 }}>
            Connect your Meta Cloud API Phone Number ID, WABA ID, and permanent Access Token to start sending messages.
          </p>
          <button type="button" onClick={onConnectNew} style={metaStyles.connectBtn}>
            + Connect WhatsApp Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={metaStyles.accountsGrid}>
      {accounts.map((acc) => {
        const webhookURL = `${baseURL}/api/v1/notification/meta-whatsapp/webhooks/${tenantCode}/${acc.id}`;
        return (
          <div key={acc.id} style={metaStyles.accountCard}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <div style={metaStyles.titleRow}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                      {acc.connection_name}
                    </h3>
                    <MetaBlueTickIcon size={16} />
                  </div>
                  <span style={{ fontSize: '0.9rem', color: WHATSAPP_GREEN, fontWeight: 700, display: 'block', marginTop: '2px' }}>
                    {acc.phone_number}
                  </span>
                </div>
                <span
                  style={{
                    backgroundColor: acc.status === 'CONNECTED' ? '#dcfce7' : '#fee2e2',
                    color: acc.status === 'CONNECTED' ? '#15803d' : '#b91c1c',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: '6px',
                  }}
                >
                  {acc.status}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.82rem', color: '#475569', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600 }}>Phone Number ID:</span>
                  <code style={{ fontSize: '0.75rem', backgroundColor: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>{acc.phone_number_id}</code>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600 }}>WABA ID:</span>
                  <code style={{ fontSize: '0.75rem', backgroundColor: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>{acc.waba_id}</code>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600 }}>Quality Rating:</span>
                  <span style={{ color: acc.quality_rating === 'RED' ? '#dc2626' : '#16a34a', fontWeight: 800 }}>
                    {acc.quality_rating || 'GREEN'}
                  </span>
                </div>
              </div>

              <div style={metaStyles.webhookBox}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#475569' }}>
                    META WEBHOOK CALLBACK URL
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopy(webhookURL)}
                    style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: '4px', padding: '2px 8px', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
                  >
                    📋 Copy URL
                  </button>
                </div>
                <div style={{ fontSize: '0.74rem', fontFamily: 'monospace', color: '#0f172a', backgroundColor: '#ffffff', padding: '4px 6px', borderRadius: '4px', border: '1px solid #e2e8f0', wordBreak: 'break-all' }}>
                  {webhookURL}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#475569' }}>
                    VERIFY TOKEN: <code style={{ color: '#0369a1', fontFamily: 'monospace' }}>{acc.webhook_verify_token}</code>
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopy(acc.webhook_verify_token)}
                    style={{ backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '2px 8px', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
                  >
                    📋 Copy Token
                  </button>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => onSyncTemplates(acc.id)}
                style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0.5rem', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
              >
                🔄 Sync Templates
              </button>
              <button
                type="button"
                onClick={() => onEditAccount(acc)}
                style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '0.5rem 0.85rem', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
              >
                ⚙️ Edit
              </button>
              <button
                type="button"
                onClick={() => onTestAccount(acc.id)}
                style={{ backgroundColor: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '0.5rem 0.85rem', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
              >
                🚀 Test
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
