import React from 'react';
import { Play, Trash2, X, Search } from 'lucide-react';
import type { VoucherParkedBillsModalViewProps } from './VoucherParkedBillsModal.types';

export const VoucherParkedBillsModalMobile: React.FC<VoucherParkedBillsModalViewProps> = ({
  onClose,
  voucherTitle,
  searchFilter,
  setSearchFilter,
  searchInputRef,
  filteredBills,
  onRecallBill,
  onDeleteBill,
}) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.55)',
      backdropFilter: 'blur(3px)',
      zIndex: 100,
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
    }}
    onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
    <div
      style={{
        width: '100%',
        maxHeight: '85vh',
        backgroundColor: '#ffffff',
        borderTopLeftRadius: '16px',
        borderTopRightRadius: '16px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.9rem 1rem', borderBottom: '1px solid #e2e8f0' }}>
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Parked {voucherTitle}s ({filteredBills.length})</h3>
        <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
          <X size={20} />
        </button>
      </div>
      <div style={{ padding: '0.65rem 1rem', borderBottom: '1px solid #f1f5f9' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#f1f5f9', padding: '6px 10px', borderRadius: '8px' }}>
          <Search size={15} color="#64748b" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Filter parked bills..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', fontSize: '0.85rem' }}
          />
        </div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem 1rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filteredBills.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>No parked bills found</div>
        ) : (
          filteredBills.map((bill) => (
            <div key={bill.id} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f172a' }}>{bill.party?.label || 'Walk-in / General'}</div>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                  {bill.items.length} item(s) • ₹{bill.summary?.grand_total ? bill.summary.grand_total.toFixed(2) : '0.00'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => {
                    onRecallBill(bill.id);
                    onClose();
                  }}
                  style={{ padding: '6px 10px', borderRadius: '6px', border: 'none', backgroundColor: '#2563eb', color: '#ffffff', fontWeight: 600, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Play size={12} fill="#ffffff" /> Resume
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteBill(bill.id)}
                  style={{ padding: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#ef4444' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  </div>
);
