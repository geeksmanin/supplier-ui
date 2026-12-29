import React from 'react';
import { FilterIcon, PlusIcon, SearchIcon } from '@geeksman/core-ui';
import { META_BLUE, WHATSAPP_GREEN } from './types';
import { MetaWhatsAppTestPayload } from '../../hooks/useMetaWhatsAppMobile';
import { metaWaMobileStyles } from './MetaWhatsAppPage.mobile.styles';
import { MetaWhatsAppTestSheet } from './MetaWhatsAppTestPanel';

export interface MetaWhatsAppMobileProps {
  activeTab: 'accounts' | 'contacts' | 'logs';
  setActiveTab: (t: 'accounts' | 'contacts' | 'logs') => void;
  contacts: any[];
  logs: any[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  setIsFilterDrawerOpen: (open: boolean) => void;
  setIsModalOpen: (open: boolean) => void;
  isTestModalOpen: boolean;
  setIsTestModalOpen: (open: boolean) => void;
  sendLoading: boolean;
  displayCount: number;
  testPayload: MetaWhatsAppTestPayload;
  setTestPayload: (p: MetaWhatsAppTestPayload) => void;
  filteredAccounts: any[];
  handleSendTestMessage: (e: React.FormEvent) => void;
}

export const MetaWhatsAppMobile: React.FC<MetaWhatsAppMobileProps> = ({
  activeTab,
  setActiveTab,
  contacts,
  logs,
  searchQuery,
  setSearchQuery,
  setIsFilterDrawerOpen,
  setIsModalOpen,
  isTestModalOpen,
  setIsTestModalOpen,
  sendLoading,
  displayCount,
  testPayload,
  setTestPayload,
  filteredAccounts,
  handleSendTestMessage,
}) => {
  const tabBtnStyle = (selected: boolean): React.CSSProperties => ({
    flex: 1,
    padding: '0.55rem',
    borderRadius: '10px',
    border: 'none',
    fontSize: '0.85rem',
    fontWeight: selected ? 800 : 600,
    backgroundColor: selected ? META_BLUE : 'var(--color-bg-subtle, #f1f5f9)',
    color: selected ? 'var(--color-on-primary, #ffffff)' : 'var(--color-text-muted, #64748b)',
  });

  return (
    <div style={metaWaMobileStyles.container}>
      <div style={metaWaMobileStyles.searchRow}>
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            placeholder="Search WhatsApp numbers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={metaWaMobileStyles.searchInput}
          />
          <span style={metaWaMobileStyles.searchIcon}>
            <SearchIcon size={15} />
          </span>
        </div>

        <button type="button" onClick={() => setIsTestModalOpen(true)} style={metaWaMobileStyles.testBtn}>
          🚀 Test
        </button>

        <button type="button" onClick={() => setIsFilterDrawerOpen(true)} style={metaWaMobileStyles.filterBtn}>
          <FilterIcon size={22} />
        </button>
      </div>

      <div style={metaWaMobileStyles.tabsRow}>
        <button type="button" onClick={() => setActiveTab('accounts')} style={tabBtnStyle(activeTab === 'accounts')}>
          Accounts ({filteredAccounts.length})
        </button>
        <button type="button" onClick={() => setActiveTab('contacts')} style={tabBtnStyle(activeTab === 'contacts')}>
          24h Session ({contacts.length})
        </button>
        <button type="button" onClick={() => setActiveTab('logs')} style={tabBtnStyle(activeTab === 'logs')}>
          Logs ({logs.length})
        </button>
      </div>

      {activeTab === 'contacts' && (
        <div style={metaWaMobileStyles.listCol}>
          {contacts.map((ct) => {
            const lastInbound = ct.last_inbound_at ? new Date(ct.last_inbound_at).getTime() : 0;
            const isIn24hWindow = lastInbound > 0 && Date.now() - lastInbound <= 24 * 60 * 60 * 1000;

            return (
              <div key={ct.id} style={metaWaMobileStyles.card}>
                <div style={metaWaMobileStyles.cardHeader}>
                  <h4 style={metaWaMobileStyles.cardTitle}>{ct.phone_number}</h4>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      backgroundColor: ct.status === 'NOT_ON_WHATSAPP' ? 'var(--color-danger-bg, #fee2e2)' : 'var(--color-success-bg, #dcfce7)',
                      color: ct.status === 'NOT_ON_WHATSAPP' ? 'var(--color-danger, #b91c1c)' : 'var(--color-success, #15803d)',
                    }}
                  >
                    {ct.status}
                  </span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary, #334155)', marginBottom: '0.4rem' }}>
                  {ct.contact_name || 'Unnamed Contact'}
                </div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                  {isIn24hWindow ? (
                    <span style={{ color: 'var(--color-success, #16a34a)' }}>🟢 24h Session Active</span>
                  ) : (
                    <span style={{ color: 'var(--color-text-muted, #64748b)' }}>🔴 Out of Window</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'accounts' && (
        <div style={metaWaMobileStyles.listCol}>
          {filteredAccounts.slice(0, displayCount).map((acc) => (
            <div key={acc.id} style={metaWaMobileStyles.card}>
              <div style={{ ...metaWaMobileStyles.cardHeader, marginBottom: '0.5rem' }}>
                <h4 style={metaWaMobileStyles.cardTitle}>{acc.connection_name}</h4>
                <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '2px 6px', borderRadius: '4px', backgroundColor: 'var(--color-success-bg, #dcfce7)', color: 'var(--color-success, #15803d)' }}>
                  {acc.status}
                </span>
              </div>
              <div style={{ fontSize: '0.85rem', color: WHATSAPP_GREEN, fontWeight: 700 }}>
                {acc.phone_number}
              </div>
            </div>
          ))}
        </div>
      )}

      <MetaWhatsAppTestSheet
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
        testPayload={testPayload}
        setTestPayload={setTestPayload}
        sendLoading={sendLoading}
        onSubmit={handleSendTestMessage}
      />

      <button type="button" onClick={() => setIsModalOpen(true)} style={metaWaMobileStyles.fab} aria-label="Add account">
        <PlusIcon size={26} color="var(--color-on-primary, #ffffff)" strokeWidth={3} />
      </button>
    </div>
  );
};

export default MetaWhatsAppMobile;
