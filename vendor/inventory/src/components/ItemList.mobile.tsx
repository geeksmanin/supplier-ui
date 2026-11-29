import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button, Input } from '@geeksman/core-ui';

const DelayBackdrop: React.FC<{ onClick: () => void; style: React.CSSProperties }> = ({ onClick, style }) => {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setActive(true), 400);
    return () => clearTimeout(t);
  }, []);
  return <div style={style} onClick={() => active && onClick()} />;
};

interface InventoryItem {
  id: number;
  external_variant_id: number;
  external_source: string;
  sku_code: { String: string; Valid: boolean } | string | null;
  barcode: { String: string; Valid: boolean } | string | null;
  is_batch_tracking_enabled: boolean;
  is_serial_tracking_enabled: boolean;
  is_expiry_enabled: boolean;
  status: string;
  variant_name?: string;
  on_hand_quantity?: number;
  image_path?: string;
}

interface ItemListMobileProps {
  data: InventoryItem[];
  total: number;
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  fetchData: () => void;
  handleSyncCatalogue: () => void;
  syncing: boolean;
  onRegisterItem: () => void;
  onItemClick: (item: InventoryItem) => void;
}

const NoRecordsView: React.FC<{ message?: string }> = ({ message = 'No items found.' }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" style={{ marginBottom: '1.25rem' }}>
      <circle cx="60" cy="60" r="50" fill="#f8fafc" />
      <path d="M35 45 L60 30 L85 45 L85 75 L60 90 L35 75 Z" fill="#ebf2ff" stroke="#bfdbfe" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M35 45 L60 60 L85 45" fill="none" stroke="#bfdbfe" strokeWidth="2" strokeLinejoin="round" />
      <path d="M60 60 L60 90" fill="none" stroke="#bfdbfe" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="75" cy="75" r="14" fill="#ffffff" stroke="#2563eb" strokeWidth="3" />
      <path d="M85 85 L98 98" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
      <line x1="71" y1="75" x2="79" y2="75" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    </svg>
    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#334155' }}>{message}</span>
    <span style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '0.25rem' }}>Try clearing filters or checking another search keyword</span>
  </div>
);

const SkeletonItemCard: React.FC = () => (
  <div style={{
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #f1f5f9',
    padding: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.01)',
    position: 'relative',
    overflow: 'hidden'
  }}>
    <div style={{
      position: 'absolute',
      top: '-8px',
      left: '-8px',
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      backgroundColor: '#e2e8f0'
    }} />
    <div style={{
      width: '48px',
      height: '48px',
      borderRadius: '8px',
      backgroundColor: '#e2e8f0'
    }} />
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ width: '40%', height: '14px', borderRadius: '4px', backgroundColor: '#e2e8f0' }} />
      <div style={{ width: '70%', height: '12px', borderRadius: '4px', backgroundColor: '#e2e8f0' }} />
    </div>
  </div>
);

export const ItemListMobile: React.FC<ItemListMobileProps> = ({
  data,
  total,
  loading,
  searchVal,
  setSearchVal,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  fetchData,
  handleSyncCatalogue,
  syncing,
  onRegisterItem,
  onItemClick,
}) => {
  const [operationsOpen, setOperationsOpen] = useState(false);
  const [showB2T, setShowB2T] = useState(false);

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      setOperationsOpen(false);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const openOperations = () => {
    setOperationsOpen(true);
    window.history.pushState({ modalOpen: 'operations' }, '');
  };

  const closeOperations = () => {
    setOperationsOpen(false);
    if (window.history.state?.modalOpen === 'operations') {
      window.history.back();
    }
  };

  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && target.scrollTop > 300) {
        setShowB2T(true);
      } else {
        setShowB2T(false);
      }
    };
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, []);

  const scrollToTop = () => {
    const container = document.querySelector('main > div');
    if (container) {
      container.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getSkuString = (sku: any) => {
    if (sku === null || sku === undefined || sku === '') return '-';
    if (typeof sku === 'object' && 'Valid' in sku) {
      if (!sku.Valid) return '-';
      return sku.String || '-';
    }
    return String(sku);
  };

  return (
    <div style={{ padding: '0.75rem 1rem 100px 1rem', fontFamily: 'Inter, system-ui, sans-serif', minHeight: '80vh', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
        <span style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Results: {total} items
        </span>
      </div>

      {loading && data.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2, 3, 4, 5].map((idx) => (
            <SkeletonItemCard key={idx} />
          ))}
        </div>
      ) : data.length === 0 ? (
        <NoRecordsView message="No items registered yet." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {data.map((item, index) => {
            const caps = [];
            if (item.is_batch_tracking_enabled) caps.push('Batch');
            if (item.is_serial_tracking_enabled) caps.push('Serial');
            if (item.is_expiry_enabled) caps.push('Expiry');

            const serialNo = (currentPage - 1) * pageSize + index + 1;

            return (
              <div
                key={item.id}
                id={`row-${item.id}`}
                onClick={() => onItemClick(item)}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #f1f5f9',
                  padding: '0.85rem',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.01)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                  transition: 'background-color 0.2s ease',
                  position: 'relative',
                  cursor: 'pointer'
                }}
              >
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  left: '-8px',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.675rem',
                  fontWeight: 700,
                  boxShadow: '0 2px 6px rgba(37,99,235,0.4)',
                  zIndex: 10
                }}>{serialNo}</span>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', width: '100%' }}>
                  {item.image_path ? (
                    <img
                      src={item.image_path}
                      alt={item.variant_name}
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '8px',
                        objectFit: 'contain',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        flexShrink: 0
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '8px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                    </div>
                  )}

                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.variant_name || 'Unnamed Variant'}
                    </span>
                    <span style={{ fontSize: '0.6rem', color: '#64748b' }}>
                      SKU: {getSkuString(item.sku_code)}
                    </span>
                    
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center', marginTop: '2px', marginBottom: '2px' }}>
                      <span style={{
                        fontSize: '0.55rem',
                        padding: '1px 6px',
                        borderRadius: '4px',
                        backgroundColor: item.status === 'active' ? '#dcfce7' : '#fee2e2',
                        color: item.status === 'active' ? '#15803d' : '#b91c1c',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.02em',
                        flexShrink: 0
                      }}>
                        {item.status}
                      </span>
                      {caps.map(c => (
                        <span key={c} style={{
                          fontSize: '0.55rem',
                          backgroundColor: '#ede9fe',
                          color: '#5b21b6',
                          padding: '1px 6px',
                          borderRadius: '4px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.02em'
                        }}>{c}</span>
                      ))}
                      {caps.length === 0 && (
                        <span style={{
                          fontSize: '0.55rem',
                          backgroundColor: '#f1f5f9',
                          color: '#475569',
                          padding: '1px 6px',
                          borderRadius: '4px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.02em'
                        }}>Simple</span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem', fontSize: '0.65rem', color: '#64748b', marginTop: '1px' }}>
                      <span>Barcode: <strong>{getSkuString(item.barcode)}</strong></span>
                      {item.on_hand_quantity !== undefined && (
                        <>
                          <span style={{ color: '#cbd5e1' }}>•</span>
                          <span>Stock: <strong style={{ color: '#2563eb' }}>{item.on_hand_quantity}</strong></span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Infinite Scroll / Load More Button */}
      {data.length < total && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem', marginBottom: '1rem' }}>
          <button
            onClick={() => {
              if (!loading) {
                setCurrentPage(currentPage + 1);
              }
            }}
            disabled={loading}
            style={{
              padding: '10px 24px',
              borderRadius: '10px',
              backgroundColor: '#ebf2ff',
              border: '1px solid rgba(37,99,235,0.15)',
              color: '#2563eb',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5), 0 2px 4px rgba(37,99,235,0.06)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease-in-out'
            }}
          >
            {loading ? (
              <>
                <svg className="animate-spin" style={{ animation: 'spin 1s linear infinite', marginRight: '4px' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <circle cx="12" cy="12" r="10" stroke="rgba(37,99,235,0.2)" />
                  <path d="M12 2 A10 10 0 0 1 22 12" />
                </svg>
                Fetching next page...
              </>
            ) : (
              <>
                Load More
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="7 13 12 18 17 13" />
                  <polyline points="7 6 12 11 17 6" />
                </svg>
              </>
            )}
          </button>
        </div>
      )}

      {/* Back to Top Floating Button */}
      {showB2T && createPortal(
        <button
          onClick={scrollToTop}
          style={{
            position: 'fixed',
            bottom: '136px',
            right: '20px',
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: 'rgba(59, 130, 246, 0.15)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 9999,
            transition: 'transform 0.2s'
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>,
        document.body
      )}

      {/* Floating Action Button (FAB) */}
      {createPortal(
        <button
          onClick={openOperations}
          style={{
            position: 'fixed',
            bottom: '80px',
            right: '20px',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: '#3b82f6',
            color: '#ffffff',
            border: 'none',
            boxShadow: '0 4px 10px rgba(59, 130, 246, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 9999
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>,
        document.body
      )}

      {/* Item details modal - managed by parent container */}

      {/* Bottom Sheet Drawer for FAB Operations */}
      {operationsOpen && createPortal(
        <>
          <DelayBackdrop
            onClick={closeOperations}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.4)',
              backdropFilter: 'blur(2px)',
              zIndex: 99999
            }}
          />
          <div
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: '#ffffff',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              padding: '1.5rem',
              paddingBottom: '3.5rem',
              zIndex: 100000,
              boxShadow: '0 -4px 16px rgba(0,0,0,0.1)',
              animation: 'slideUp 0.25s ease-out'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <span style={{ fontWeight: 700, fontSize: '1rem', color: '#1e293b' }}>Add Item & Operations</span>
              <button
                onClick={closeOperations}
                style={{ background: 'none', border: 'none', fontSize: '1.25rem', color: '#64748b', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <Button
                variant="primary"
                onClick={() => {
                  closeOperations();
                  onRegisterItem();
                }}
                style={{ width: '100%', borderRadius: '10px', padding: '10px 0', fontWeight: 700 }}
              >
                Register New Item
              </Button>

              <button
                onClick={() => {
                  handleSyncCatalogue();
                  closeOperations();
                }}
                disabled={syncing}
                style={{
                  width: '100%',
                  height: '44px',
                  borderRadius: '10px',
                  border: '1px solid rgba(59, 130, 246, 0.25)',
                  backgroundColor: 'rgba(59, 130, 246, 0.06)',
                  color: '#2563eb',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: syncing ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.2s',
                }}
              >
                {syncing ? 'Syncing...' : 'Sync from Catalogue'}
              </button>
            </div>
          </div>
        </>,
        document.body
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulse360 {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};
