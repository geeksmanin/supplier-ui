import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  MobileSearchBar, 
  MobileFAB, 
  MobileBottomBanner, 
  formatINR, 
  formatDate,
  Button 
} from '@geeksman/core-ui';
import { Plus, Eye, CheckCircle } from 'lucide-react';
import { usePurchaseInvoices, PurchaseInvoice } from '../../hooks/usePurchaseInvoices';

export const PurchaseInvoiceListMobile: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { invoices, loading, fetchInvoices, approveInvoice } = usePurchaseInvoices();

  const searchParam = searchParams.get('search') || '';
  const [searchVal, setSearchVal] = useState(searchParam);
  const [selectedInvoice, setSelectedInvoice] = useState<PurchaseInvoice | null>(null);

  useEffect(() => {
    fetchInvoices({ search: searchParam, page: 1, limit: 50 });
  }, [fetchInvoices, searchParam]);

  const handleSearchChange = (term: string) => {
    setSearchVal(term);
    const newParams = new URLSearchParams(searchParams);
    if (term.trim()) {
      newParams.set('search', term.trim());
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  };

  const handleApprove = async (id: number | string) => {
    await approveInvoice(id);
    setSelectedInvoice(null);
    fetchInvoices({ search: searchParam, page: 1, limit: 50 });
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', paddingBottom: '90px' }}>
      {/* Top Search Bar */}
      <div style={{ padding: '0.75rem 1rem', backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 10 }}>
        <MobileSearchBar
          value={searchVal}
          onChange={handleSearchChange}
          onClear={() => handleSearchChange('')}
          placeholder="Search purchase invoices..."
        />
      </div>

      {/* Invoice Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {invoices.length === 0 && !loading && (
          <div style={{ padding: '3rem 1rem', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
            No purchase invoices found
          </div>
        )}

        {invoices.map((inv, index) => {
          const status = inv.commercial_status || inv.status || 'DRAFT';
          const isConfirmed = status === 'CONFIRMED' || status === 'APPROVED';
          const isCancelled = status === 'CANCELLED';
          const badgeBg = isConfirmed ? '#dcfce7' : isCancelled ? '#fee2e2' : '#fef9c3';
          const badgeColor = isConfirmed ? '#166534' : isCancelled ? '#991b1b' : '#854d0e';

          return (
            <div
              key={inv.id}
              onClick={() => setSelectedInvoice(inv)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.85rem 1rem',
                backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc',
                borderBottom: '1px solid #e2e8f0',
                cursor: 'pointer',
              }}
            >
              {/* Circular S.No. Badge */}
              <div
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  color: '#2563eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {index + 1}
              </div>

              {/* Main Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
                    {inv.document_number}
                  </span>
                  <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0f172a' }}>
                    {formatINR(inv.total_amount)}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.775rem', color: '#64748b' }}>
                  <span>{inv.supplier_name || 'Unknown Supplier'}</span>
                  <span
                    style={{
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      backgroundColor: badgeBg,
                      color: badgeColor,
                      textTransform: 'uppercase',
                    }}
                  >
                    {status}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Action Button */}
      <MobileFAB
        onClick={() => navigate('/purchase-invoices/new')}
        label="New Invoice"
        icon={<Plus size={22} />}
      />

      {/* Details Bottom Sheet Drawer */}
      {selectedInvoice && (
        <MobileBottomBanner
          isOpen={true}
          onClose={() => setSelectedInvoice(null)}
          title={selectedInvoice.document_number}
        >
          <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Supplier</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedInvoice.supplier_name}</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Vendor Bill No.</div>
                <div style={{ fontWeight: 600 }}>{selectedInvoice.vendor_invoice_number || '—'}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Date</div>
                <div style={{ fontWeight: 600 }}>{formatDate(selectedInvoice.document_date)}</div>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Total Amount</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                {formatINR(selectedInvoice.total_amount)}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Button
                variant="secondary"
                style={{ flex: 1 }}
                onClick={() => {
                  setSelectedInvoice(null);
                  navigate(`/purchase-invoices/${selectedInvoice.id}`);
                }}
              >
                <Eye size={16} style={{ marginRight: '6px' }} /> View
              </Button>

              {selectedInvoice.commercial_status === 'DRAFT' && (
                <Button
                  variant="primary"
                  style={{ flex: 1 }}
                  onClick={() => handleApprove(selectedInvoice.id)}
                >
                  <CheckCircle size={16} style={{ marginRight: '6px' }} /> Approve
                </Button>
              )}
            </div>
          </div>
        </MobileBottomBanner>
      )}
    </div>
  );
};
