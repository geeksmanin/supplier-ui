import React from 'react';
import { Button, Input } from '@geeksman/core-ui';

interface Contact {
  id: string;
  code: string;
  display_name: string;
  legal_name: string | null;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  status: string;
  customer_profile?: {
    credit_limit: number;
    payment_terms: string | null;
    tax_exempt: boolean;
  } | null;
}

interface Props {
  data: Contact[];
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  handleOpenCreate: () => void;
}

export const CustomerListMobile: React.FC<Props> = ({
  data,
  loading,
  searchVal,
  setSearchVal,
  handleOpenCreate
}) => {
  return (
    <div style={{ padding: '1rem', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Customers (Mobile)</h1>
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>Contacts Directory</p>
        </div>
        <Button variant="primary" onClick={handleOpenCreate}>+</Button>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <Input 
          value={searchVal} 
          onChange={e => setSearchVal(e.target.value)} 
          placeholder="Search display name or code..." 
          style={{ width: '100%' }}
        />
      </div>

      {loading && data.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {data.map(cust => (
            <div key={cust.id} style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>{cust.display_name}</h3>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{cust.code}</span>
                  {cust.email && <p style={{ fontSize: '0.8rem', color: '#4b5563', margin: '0.25rem 0 0 0' }}>{cust.email}</p>}
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: cust.status === 'active' ? '#16a34a' : '#dc2626' }}>
                  {cust.status || 'active'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem', marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                <span>Limit: ${cust.customer_profile?.credit_limit?.toLocaleString() || '0'}</span>
                <span>Terms: {cust.customer_profile?.payment_terms || '-'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
