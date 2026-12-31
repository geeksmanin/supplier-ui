import React from 'react';
import { Button, Input, CardDataList } from '@geeksman/core-ui';
import type { RFQ } from './RFQList.types';

interface RFQListMobileProps {
  data: RFQ[];
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  onOpenCreateModal: () => void;
  onRowClick: (row: RFQ) => void;
  onNavigate?: (path: string) => void;
}

export const RFQListMobile: React.FC<RFQListMobileProps> = ({
  data,
  loading,
  searchVal,
  setSearchVal,
  onOpenCreateModal,
  onRowClick,
  onNavigate,
}) => {
  return (
    <div style={{ padding: '1rem', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#1e293b' }}>RFQs (Mobile)</h1>
          <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>Manage supplier RFQs on mobile</p>
        </div>
        <Button onClick={onOpenCreateModal} variant="primary" style={{ width: '100%' }}>
          + Create RFQ
        </Button>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <Input
          placeholder="Search RFQs..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
        />
      </div>

      {loading ? (
        <CardDataList items={[] as any[]} renderCard={() => <></>} loading={true} />
      ) : data.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
          No RFQs found.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {data.map((item) => (
            <div key={item.id} id={`row-${item.id}`} style={{
              backgroundColor: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>{item.rfq_number}</span>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{
                    fontSize: '0.75rem',
                    padding: '0.25rem 0.5rem',
                    backgroundColor: item.status === 'APPROVED' ? '#ecfdf5' : '#fef3c7',
                    color: item.status === 'APPROVED' ? '#047857' : '#d97706',
                    borderRadius: '4px',
                    fontWeight: 600
                  }}>
                    {item.status}
                  </span>
                  <Button
                    variant="secondary"
                    onClick={() => onNavigate?.(`/rfqs/${item.id}/edit${window.location.search}`)}
                    style={{ padding: '0.15rem 0.35rem', fontSize: '0.7rem' }}
                  >
                    Edit
                  </Button>
                </div>
              </div>
              <div style={{ fontSize: '0.875rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div><strong>Company ID:</strong> {item.company_id}</div>
                <div><strong>Branch ID:</strong> {item.branch_id}</div>
                <div><strong>Requested By:</strong> {item.requested_by}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
