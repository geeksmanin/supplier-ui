import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SelectOption } from '@geeksman/core-ui';
import {
  GRN,
  SidebarMode,
  WizardStep,
  HeaderFormData,
  ItemFormData,
  CatalogueVariant,
  BatchOption,
  VariantPacking,
  NullableInt,
  GRN_STATUS_DRAFT,
  GRN_STATUS_COMPLETED,
  SOURCE_ENTITY_TYPE_PURCHASE_ORDER,
  formatNullableString,
  formatNullableTime,
  formatNullableStringLocal
} from './GRNListTypes';
import { GRNListRowMenu } from './GRNListRowMenu';
import { GRNCreateDrawerMobile } from './GRNCreateDrawer.mobile';
import { GRNDetailDrawerMobile } from './GRNDetailDrawer.mobile';

export interface GRNListMobileProps {
  data: GRN[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  completingId: number | null;
  fetchData: () => void;
  openCreateFlow: () => void;
  openGrnDetail: (grn: GRN) => void;
  handleCompleteGRN: (id: number) => void;
  showSidebar: boolean;
  closeSidebar: () => void;
  sidebarMode: SidebarMode;
  wizardStep: WizardStep;
  activeGrn: GRN | null;
  saving: boolean;
  addingItem: boolean;
  headerForm: HeaderFormData;
  setHeaderForm: React.Dispatch<React.SetStateAction<HeaderFormData>>;
  itemForm: ItemFormData;
  setItemForm: React.Dispatch<React.SetStateAction<ItemFormData>>;
  handleCreateHeader: (e: React.FormEvent) => void;
  handleAddItem: (e: React.FormEvent) => void;
  locations: SelectOption[];
  variantsList: CatalogueVariant[];
  variantBatches: BatchOption[];
  itemPackings: VariantPacking[];
  selectedPackingKey: string;
  updateSelectedPacking: (key: string) => void;
  computedFinalQuantity: number;
  quantityLabelSuffix: string;
  fetchBatchesForVariant: (vId: string) => void;
  handleVariantChange: (vId: string) => void;
  handleCreateBatchOnTheFly: (searchTerm: string) => Promise<void>;
  suppliers: any[];
  purchaseOrders?: any[];
  showNewSupplierForm: boolean;
  setShowNewSupplierForm: (val: boolean) => void;
  newSupplierName: string;
  setNewSupplierName: (val: string) => void;
  newSupplierCode: string;
  setNewSupplierCode: (val: string) => void;
  newSupplierPhone: string;
  setNewSupplierPhone: (val: string) => void;
  newSupplierEmail: string;
  setNewSupplierEmail: (val: string) => void;
  creatingSupplier: boolean;
  handleCreateSupplier: (e: React.MouseEvent) => void;
  resolveLocLabel: (locId: string) => string;
  resolveBatchName: (varId: string, bId: NullableInt) => string;
  resolveVariantName: (vId: string) => string;
  isDesktop: boolean;
  fetchVariants: (search?: string) => Promise<any[]>;
  handleRemoveItem?: (itemId: number) => Promise<void>;
  handleSubmitGRN: (id: number) => void;
  asyncSupplierConfig?: any;
  asyncSuppliersMap?: any;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void | Promise<void>;
  syncingAttachments: boolean;
}

const DelayBackdrop: React.FC<{ onClick: () => void; style: React.CSSProperties }> = ({ onClick, style }) => {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setActive(true), 400);
    return () => clearTimeout(t);
  }, []);
  return <div style={style} onClick={() => active && onClick()} />;
};

export const GRNListMobile: React.FC<GRNListMobileProps> = ({
  data,
  total,
  loading,
  searchVal,
  completingId,
  openCreateFlow,
  openGrnDetail,
  handleCompleteGRN,
  showSidebar,
  closeSidebar,
  sidebarMode,
  activeGrn,
  saving,
  addingItem,
  headerForm,
  setHeaderForm,
  itemForm,
  setItemForm,
  handleCreateHeader,
  handleAddItem,
  locations,
  variantsList,
  variantBatches,
  itemPackings,
  selectedPackingKey,
  updateSelectedPacking,
  computedFinalQuantity,
  quantityLabelSuffix,
  handleVariantChange,
  handleCreateBatchOnTheFly,
  suppliers,
  purchaseOrders = [],
  showNewSupplierForm,
  setShowNewSupplierForm,
  newSupplierName,
  setNewSupplierName,
  newSupplierCode,
  setNewSupplierCode,
  newSupplierPhone,
  setNewSupplierPhone,
  newSupplierEmail,
  setNewSupplierEmail,
  creatingSupplier,
  handleCreateSupplier,
  resolveLocLabel,
  resolveBatchName,
  resolveVariantName,
  fetchVariants,
  handleSubmitGRN,
  asyncSupplierConfig,
  asyncSuppliersMap,
  attachmentUrls,
  handleAttachmentChange,
  syncingAttachments,
}) => {
  const [showB2T, setShowB2T] = useState(false);
  const [variantSearch, setVariantSearch] = useState('');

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

  useEffect(() => {
    if (itemForm.variant_id) {
      const found = variantsList.find(v => String(v.id) === itemForm.variant_id);
      if (found) {
        setVariantSearch(found.sku_code ? `${found.sku_code} — ${found.name}` : (found.name || ''));
      }
    } else if (!variantSearch) {
      setVariantSearch('');
    }
  }, [itemForm.variant_id]);

  const resolveSourceLabel = (row: GRN): string => {
    if (row.source_document) {
      const type = row.source_document.entity_type === SOURCE_ENTITY_TYPE_PURCHASE_ORDER ? 'PO' : 'Transfer';
      return `${type}: ${row.source_document.display_entity_id || row.source_document.entity_id}`;
    }
    return row.supplier_name ? `Supplier: ${formatNullableStringLocal(row.supplier_name)}` : 'Direct Receipt';
  };

  const sidebarStyles: React.CSSProperties = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: '85vh',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: '24px',
    borderTopRightRadius: '24px',
    boxShadow: '0 -10px 25px rgba(0, 0, 0, 0.15)',
    zIndex: 100000,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    animation: 'slideUp 0.28s cubic-bezier(0.1, 0.9, 0.2, 1) forwards'
  };

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(4px)',
    zIndex: 99999
  };

  const isDraftActive = activeGrn?.status === GRN_STATUS_DRAFT;
  const sidebarTitle = sidebarMode === 'create'
    ? 'Step 1 — GRN Details'
    : isDraftActive
      ? 'Step 2 — Add Items'
      : 'GRN Details';

  return (
    <div style={{ padding: '0.75rem 1rem 100px 1rem', fontFamily: 'Inter, system-ui, sans-serif', minHeight: '80vh', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
        <span style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Results: {total} items
        </span>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                padding: '0.65rem 0.75rem',
                height: 72
              }}
            />
          ))}
        </div>
      ) : data.length === 0 ? (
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
          <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#334155' }}>No GRNs found.</span>
          <span style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '0.25rem' }}>Try clearing filters or checking another search keyword</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {data.map((row) => (
            <div
              key={row.id}
              id={`row-${row.id}`}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                padding: '0.65rem 0.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', minWidth: 0 }}>
                <button
                  type="button"
                  onClick={() => openGrnDetail(row)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    textAlign: 'left',
                    color: '#2563eb',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    textUnderlineOffset: '2px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {row.grn_number || `GRN #${row.id}`}
                </button>
                <span style={{
                  backgroundColor: row.status === GRN_STATUS_COMPLETED ? '#dcfce7' : '#fef9c3',
                  color: row.status === GRN_STATUS_COMPLETED ? '#15803d' : '#a16207',
                  padding: '2px 7px',
                  borderRadius: '9999px',
                  fontWeight: 700,
                  fontSize: '0.6rem',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  flexShrink: 0
                }}>
                  {row.status}
                </span>
                <GRNListRowMenu
                  row={row}
                  draftStatus={GRN_STATUS_DRAFT}
                  onAddItems={openGrnDetail}
                  buttonSize={26}
                />
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.25rem 0.65rem',
                fontSize: '0.72rem',
                color: '#475569'
              }}>
                <div style={{ gridColumn: 'span 2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <span style={{ color: '#94a3b8', fontWeight: 600, marginRight: 4 }}>Source:</span>
                  {resolveSourceLabel(row)}
                </div>
                <div>
                  <span style={{ color: '#94a3b8', fontWeight: 600, marginRight: 4 }}>Pass Qty:</span>
                  {row.pass_quantity}
                </div>
                <div>
                  <span style={{ color: '#94a3b8', fontWeight: 600, marginRight: 4 }}>Fail Qty:</span>
                  {row.fail_quantity}
                </div>
                <div style={{ gridColumn: 'span 2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <span style={{ color: '#94a3b8', fontWeight: 600, marginRight: 4 }}>By:</span>
                  {formatNullableString(row.created_by) || '—'}
                </div>
                <div style={{ gridColumn: 'span 2', fontSize: '0.68rem', color: '#64748b' }}>
                  <span style={{ color: '#94a3b8', fontWeight: 600, marginRight: 4 }}>Created:</span>
                  {formatNullableTime(row.created_at)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Floating Action Button (FAB) */}
      {createPortal(
        <button
          onClick={openCreateFlow}
          aria-label="Create GRN"
          title="Create GRN"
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

      {/* Floating Back to Top (B2T) Button */}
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
            color: '#3b82f6',
            animation: 'slideUp 0.2s ease-out'
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>,
        document.body
      )}

      {showSidebar && createPortal(
        <>
          <DelayBackdrop style={backdropStyles} onClick={closeSidebar} />
          <div style={sidebarStyles}>
            {sidebarMode === 'create' ? (
              <GRNCreateDrawerMobile
                sidebarTitle={sidebarTitle}
                closeSidebar={closeSidebar}
                handleCreateHeader={handleCreateHeader}
                headerForm={headerForm}
                setHeaderForm={setHeaderForm}
                showNewSupplierForm={showNewSupplierForm}
                setShowNewSupplierForm={setShowNewSupplierForm}
                suppliers={suppliers}
                asyncSupplierConfig={asyncSupplierConfig}
                asyncSuppliersMap={asyncSuppliersMap}
                newSupplierName={newSupplierName}
                setNewSupplierName={setNewSupplierName}
                newSupplierCode={newSupplierCode}
                setNewSupplierCode={setNewSupplierCode}
                newSupplierPhone={newSupplierPhone}
                setNewSupplierPhone={setNewSupplierPhone}
                newSupplierEmail={newSupplierEmail}
                setNewSupplierEmail={setNewSupplierEmail}
                handleCreateSupplier={handleCreateSupplier}
                creatingSupplier={creatingSupplier}
                saving={saving}
                purchaseOrders={purchaseOrders}
                attachmentUrls={attachmentUrls}
                handleAttachmentChange={handleAttachmentChange}
                syncingAttachments={syncingAttachments}
              />
            ) : sidebarMode === 'detail' && activeGrn ? (
              <GRNDetailDrawerMobile
                activeGrn={activeGrn}
                closeSidebar={closeSidebar}
                itemForm={itemForm}
                setItemForm={setItemForm}
                handleAddItem={handleAddItem}
                addingItem={addingItem}
                locations={locations}
                variantsList={variantsList}
                variantBatches={variantBatches}
                itemPackings={itemPackings}
                selectedPackingKey={selectedPackingKey}
                updateSelectedPacking={updateSelectedPacking}
                computedFinalQuantity={computedFinalQuantity}
                quantityLabelSuffix={quantityLabelSuffix}
                handleVariantChange={handleVariantChange}
                handleCreateBatchOnTheFly={handleCreateBatchOnTheFly}
                setVariantSearch={setVariantSearch}
                resolveVariantName={resolveVariantName}
                resolveBatchName={resolveBatchName}
                resolveLocLabel={resolveLocLabel}
                handleCompleteGRN={handleCompleteGRN}
                handleSubmitGRN={handleSubmitGRN}
                completingId={completingId}
                attachmentUrls={attachmentUrls}
                handleAttachmentChange={handleAttachmentChange}
                syncingAttachments={syncingAttachments}
              />
            ) : null}
          </div>
        </>,
        document.body
      )}

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .modern-spinner {
          border: 3px solid #f1f5f9;
          border-top: 3px solid #3b82f6;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          animation: spin 0.8s linear infinite;
        }
        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }
        .skeleton-block {
          background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 6px;
        }
      `}</style>
    </div>
  );
};
