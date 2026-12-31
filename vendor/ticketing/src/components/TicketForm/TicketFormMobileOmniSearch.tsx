import React from 'react';
import { Search } from 'lucide-react';

interface TicketFormMobileOmniSearchProps {
  omniRef: React.RefObject<HTMLDivElement | null>;
  omniSearchQuery: string;
  setOmniSearchQuery: (q: string) => void;
  omniLoading: boolean;
  showOmniDropdown: boolean;
  setShowOmniDropdown: (v: boolean) => void;
  setShowOmniInput: (v: boolean) => void;
  omniResults: {
    subscriptions: any[];
    orders: any[];
    organisations: any[];
  };
  handleSelectOmniSubscription: (sub: any) => void;
  handleSelectOmniOrder: (ord: any) => void;
  handleSelectOmniOrg: (org: any) => void;
}

export const TicketFormMobileOmniSearch: React.FC<TicketFormMobileOmniSearchProps> = ({
  omniRef,
  omniSearchQuery,
  setOmniSearchQuery,
  omniLoading,
  showOmniDropdown,
  setShowOmniDropdown,
  setShowOmniInput,
  omniResults,
  handleSelectOmniSubscription,
  handleSelectOmniOrder,
  handleSelectOmniOrg,
}) => {
  return (
    <div
      ref={omniRef}
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #93c5fd',
        borderRadius: '8px',
        padding: '0.5rem',
        marginBottom: '0.75rem',
        boxShadow: '0 2px 6px rgba(37, 99, 235, 0.08)',
      }}
    >
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <Search size={14} color="#2563eb" style={{ position: 'absolute', left: '8px' }} />
        <input
          type="text"
          value={omniSearchQuery}
          onChange={(e) => {
            setOmniSearchQuery(e.target.value);
            if (!showOmniDropdown) setShowOmniDropdown(true);
          }}
          onFocus={() => {
            if (omniSearchQuery.length >= 2) setShowOmniDropdown(true);
          }}
          placeholder="Search License #, Sales Order, Phone, Customer..."
          style={{
            width: '100%',
            padding: '0.35rem 0.5rem 0.35rem 1.8rem',
            fontSize: '0.78rem',
            border: '1px solid #cbd5e1',
            borderRadius: '6px',
            outline: 'none',
            backgroundColor: '#f8fafc',
            boxSizing: 'border-box',
          }}
        />
        {omniLoading && (
          <span
            className="animate-pulse"
            style={{ position: 'absolute', right: '8px', width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#cbd5e1' }}
          />
        )}
      </div>

      {showOmniDropdown && omniSearchQuery.trim().length >= 2 && (
        <div
          style={{
            marginTop: '0.4rem',
            borderTop: '1px solid #f1f5f9',
            maxHeight: '220px',
            overflowY: 'auto',
            paddingTop: '0.3rem',
          }}
        >
          {omniResults.subscriptions.length > 0 && (
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#2563eb', padding: '0.15rem 0.25rem', textTransform: 'uppercase' }}>
                🔑 Licenses ({omniResults.subscriptions.length})
              </div>
              {omniResults.subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  onClick={() => {
                    handleSelectOmniSubscription(sub);
                    setShowOmniDropdown(false);
                    setShowOmniInput(false);
                  }}
                  style={{
                    padding: '0.35rem 0.5rem',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#eff6ff',
                    marginBottom: '0.25rem',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#1e293b' }}>{sub.license_number}</span>
                  <span style={{ fontSize: '0.7rem', color: '#475569' }}>{sub.customer_name || sub.subscription_name}</span>
                </div>
              ))}
            </div>
          )}

          {omniResults.orders.length > 0 && (
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#059669', padding: '0.15rem 0.25rem', textTransform: 'uppercase' }}>
                📦 Sales Orders ({omniResults.orders.length})
              </div>
              {omniResults.orders.map((ord) => (
                <div
                  key={ord.id}
                  onClick={() => {
                    handleSelectOmniOrder(ord);
                    setShowOmniDropdown(false);
                    setShowOmniInput(false);
                  }}
                  style={{
                    padding: '0.35rem 0.5rem',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#ecfdf5',
                    marginBottom: '0.25rem',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#1e293b' }}>{ord.order_number || ord.code}</span>
                  <span style={{ fontSize: '0.7rem', color: '#475569' }}>{ord.customer_name}</span>
                </div>
              ))}
            </div>
          )}

          {omniResults.organisations.length > 0 && (
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#7c3aed', padding: '0.15rem 0.25rem', textTransform: 'uppercase' }}>
                🏢 Customers ({omniResults.organisations.length})
              </div>
              {omniResults.organisations.map((org) => (
                <div
                  key={org.id}
                  onClick={() => {
                    handleSelectOmniOrg(org);
                    setShowOmniDropdown(false);
                    setShowOmniInput(false);
                  }}
                  style={{
                    padding: '0.35rem 0.5rem',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#f5f3ff',
                    marginBottom: '0.25rem',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#1e293b' }}>{org.name}</span>
                  {org.phone && <span style={{ fontSize: '0.7rem', color: '#64748b' }}>📞 {org.phone}</span>}
                </div>
              ))}
            </div>
          )}

          {omniResults.subscriptions.length === 0 &&
            omniResults.orders.length === 0 &&
            omniResults.organisations.length === 0 &&
            !omniLoading && (
              <div style={{ padding: '0.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.75rem' }}>
                No results found
              </div>
            )}
        </div>
      )}
    </div>
  );
};
