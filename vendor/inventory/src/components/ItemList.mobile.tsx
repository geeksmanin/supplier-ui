import React from "react";
import { createPortal } from "react-dom";
import { Button, Input, WhatsAppListItem, ChevronUpIcon, ChevronsDownIcon, EmptyBoxIllustration, PlusIcon, SpinnerIcon } from "@geeksman/core-ui";
import type { InventoryItem, ItemListMobileProps } from "./ItemList.types";

const NoRecordsView: React.FC<{ message?: string }> = ({ message = 'No items found.' }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
    <EmptyBoxIllustration width="120" height="120" fill="none" style={{ marginBottom: '1.25rem' }} />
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
  const [operationsOpen, setOperationsOpen] = React.useState(false);
  const showB2T = false;
  const openOperations = () => setOperationsOpen(true);
  const closeOperations = () => setOperationsOpen(false);
  const scrollToTop = () => {
    const container = document.querySelector("main > div");
    if (container) container.scrollTo({ top: 0, behavior: "smooth" });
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
    <div style={{ padding: '0 0 100px 0', margin: 0, backgroundColor: '#FFFFFF', fontFamily: 'Inter, system-ui, sans-serif', minHeight: '80vh', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderBottom: '1px solid #F0F2F5' }}>
        <span style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Results: {total} items
        </span>
      </div>

      {loading && data.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {[1, 2, 3, 4, 5].map((idx) => (
            <SkeletonItemCard key={idx} />
          ))}
        </div>
      ) : data.length === 0 ? (
        <NoRecordsView message="No items registered yet." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0, margin: 0, padding: 0, width: '100%' }}>
          {data.map((item, index) => {
            const caps = [];
            if (item.is_batch_tracking_enabled) caps.push('Batch');
            if (item.is_serial_tracking_enabled) caps.push('Serial');
            if (item.is_expiry_enabled) caps.push('Expiry');

            const serialNo = (currentPage - 1) * pageSize + index + 1;
            const skuStr = getSkuString(item.sku_code);
            const barcodeStr = getSkuString(item.barcode);

            return (
              <div key={item.id} id={`row-${item.id}`} style={{ width: '100%' }}>
                <WhatsAppListItem
                  isMobile={true}
                  onClick={() => onItemClick(item)}
                  data={{
                    id: String(item.id),
                    title: item.variant_name || 'Unnamed Variant',
                    subtitle: `SKU: ${skuStr} • Barcode: ${barcodeStr}`,
                    avatarBg: '#E7FCE3',
                    avatarIcon: item.image_path ? (
                      <img
                        src={item.image_path}
                        alt={item.variant_name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : undefined,
                    statusBadge: {
                      label: item.status || 'active',
                      bg: item.status === 'active' ? '#dcfce7' : '#fee2e2',
                      color: item.status === 'active' ? '#15803d' : '#b91c1c',
                    },
                    metadataLine: (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        {item.on_hand_quantity !== undefined && (
                          <strong style={{ color: '#008069' }}>Stock: {item.on_hand_quantity}</strong>
                        )}
                        <span>{caps.length > 0 ? caps.join(' • ') : 'Simple'}</span>
                      </span>
                    ),
                  }}
                />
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
              transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)'
            }}
          >
            {loading ? (
              <>
                <SpinnerIcon width="14" height="14" strokeWidth="3" style={{ animation: 'spin 1s linear infinite', marginRight: '4px' }} className="animate-spin" />
                Fetching next page...
              </>
            ) : (
              <>
                Load More
                <ChevronsDownIcon width="14" height="14" strokeWidth="2.5" />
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
            transition: 'transform 0.2s cubic-bezier(0.25, 1, 0.5, 1)'
          }}
        >
          <ChevronUpIcon width="20" height="20" strokeWidth="3" />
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
          <PlusIcon width="20" height="20" strokeWidth="2.5" />
        </button>,
        document.body
      )}

      {/* Item details modal - managed by parent container */}

      {/* Bottom Sheet Drawer for FAB Operations */}
      {operationsOpen && createPortal(
        <>
          <div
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
                  transition: 'background-color 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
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
