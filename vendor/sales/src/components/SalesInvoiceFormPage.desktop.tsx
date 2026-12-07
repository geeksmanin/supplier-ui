import React from 'react';
import { Button, DraftBanner, FastPayment } from '@geeksman/core-ui';
import {
  ArrowLeft,
  FileText,
  Save,
  RotateCcw,
  CheckCircle2,
  Clock,
  AlertCircle,
  Printer,
} from 'lucide-react';
import { printInvoiceThermalReceipt } from '../utils/printReceipt';
import { SalesInvoiceFormPageProps } from './SalesInvoiceFormPage.types';
import { CustomerAccountCard, DocumentFinancialSummaryCard } from './common';
import { SalesInvoiceSettlementAndPostings } from './invoices/SalesInvoiceSettlementAndPostings';
import { SalesInvoiceLinesCanvasDesktop } from './invoices/SalesInvoiceLinesCanvas.desktop';
import './invoices/SalesInvoiceStyles.css';

export const SalesInvoiceFormPageDesktop: React.FC<SalesInvoiceFormPageProps> = ({
  isEdit,
  isView,
  id,
  formData,
  updateField,
  organisations,
  setOrganisations,
  variants,
  setVariants,
  salesOrders,
  saving,
  loading,
  handleSave,
  handleClearForm,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
  handleAddLine,
  handleOpenAddModal,
  handleOpenEditModal,
  handleRemoveLine,
  handleLineChange,
  handleSelectSalesOrder,
  onBack,
  onEditNavigate,
  onSwitchToFast,
  branchBankAccounts = [],
  branchBanksLoading = false,
  customerBankAccounts = [],
  customerBanksLoading = false,
  onFastPaymentChange,
  onPaymentRecorded,
  documentSeries,
}) => {
  const getStatusBadge = (statusVal: string) => {
    switch (statusVal) {
      case 'PAID':
        return { bg: '#dcfce7', text: '#15803d', border: '#bbf7d0', icon: CheckCircle2 };
      case 'PARTIALLY_PAID':
        return { bg: '#fef3c7', text: '#b45309', border: '#fde68a', icon: Clock };
      case 'UNPAID':
        return { bg: '#fef9c3', text: '#a16207', border: '#fef08a', icon: Clock };
      case 'OVERDUE':
        return { bg: '#fee2e2', text: '#b91c1c', border: '#fecaca', icon: AlertCircle };
      case 'CANCELLED':
        return { bg: '#f1f5f9', text: '#64748b', border: '#e2e8f0', icon: AlertCircle };
      default:
        return { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', icon: FileText };
    }
  };

  const badgeStyle = getStatusBadge(formData.status);
  const StatusIcon = badgeStyle.icon;
  const customerName = organisations.find((o) => String(o.id) === String(formData.customer_id))?.name;

  return (
    <div className="si-page">
      {/* 1. Sticky Action Bar */}
      <div className="si-topbar">
        <div className="si-topbar-left">
          <button type="button" onClick={onBack} className="si-back-btn">
            <ArrowLeft size={13} />
            <span>Back</span>
          </button>

          <span style={{ fontSize: '0.76rem', color: '#64748b' }}>Sales / Invoices</span>
          {isEdit && formData.invoice_number && (
            <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#0f172a' }}>
              / #{formData.invoice_number}
            </span>
          )}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              padding: '1px 6px',
              borderRadius: '9999px',
              fontSize: '0.68rem',
              fontWeight: 600,
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.text,
              border: `1px solid ${badgeStyle.border}`,
            }}
          >
            <StatusIcon size={10} />
            <span>{formData.status}</span>
          </span>
        </div>

        <div className="si-topbar-actions">
          {!isEdit && !isView && (
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                height: '30px',
                fontSize: '0.72rem',
                color: '#475569',
                cursor: 'pointer',
                backgroundColor: '#f1f5f9',
                padding: '0 0.5rem',
                borderRadius: '6px',
                border: '1px solid #e2e8f0',
              }}
            >
              <input
                type="checkbox"
                checked={formData.auto_generate_invoice_number}
                onChange={(e) => updateField('auto_generate_invoice_number', e.target.checked)}
              />
              <span>Auto #</span>
            </label>
          )}

          {!isView && !isEdit && (
            <Button variant="secondary" onClick={handleClearForm} disabled={loading || saving}>
              <RotateCcw size={12} />
              <span>Clear</span>
            </Button>
          )}

          {!isView && !isEdit && onSwitchToFast && (
            <Button variant="secondary" onClick={onSwitchToFast} title="Switch to fast keyboard-centric layout">
              ⚡ Fast Entry
            </Button>
          )}

          <Button variant="secondary" onClick={onBack} disabled={loading || saving}>
            Cancel
          </Button>

          {isView ? (
            <div className="si-topbar-actions">
              <Button
                variant="secondary"
                onClick={() => printInvoiceThermalReceipt({ formData, variants, organisations })}
                title="Print thermal receipt slip"
              >
                <Printer size={13} />
                <span>Print Receipt</span>
              </Button>
              {onEditNavigate && (
                <Button variant="primary" onClick={onEditNavigate}>
                  Edit Invoice
                </Button>
              )}
            </div>
          ) : (
            <Button variant="primary" onClick={() => handleSave()} disabled={loading || saving}>
              <Save size={12} />
              <span>{saving ? 'Saving...' : isEdit ? 'Update (Ctrl+S)' : 'Save Invoice (Ctrl+S)'}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="si-main">
        {!isEdit && hasDraft && (
          <DraftBanner draftTime={draftTime} onRestore={handleRestoreDraft} onDiscard={handleDismissDraft} />
        )}

        <div className="si-grid">
          <SalesInvoiceLinesCanvasDesktop
            isView={isView}
            formData={formData}
            updateField={updateField}
            variants={variants}
            setVariants={setVariants}
            salesOrders={salesOrders}
            handleAddLine={handleAddLine}
            handleOpenAddModal={handleOpenAddModal}
            handleOpenEditModal={handleOpenEditModal}
            handleRemoveLine={handleRemoveLine}
            handleLineChange={handleLineChange}
            handleSelectSalesOrder={handleSelectSalesOrder}
            documentSeries={documentSeries}
          />

          {/* Right Column Sidebar */}
          <div className="si-sidebar">
            <CustomerAccountCard
              formData={formData}
              updateField={updateField}
              organisations={organisations}
              setOrganisations={setOrganisations}
              isView={isView}
            />

            <DocumentFinancialSummaryCard formData={formData} updateField={updateField} isView={isView} />

            <div className="si-card">
              <div className="si-card-title">Notes &amp; Remarks</div>
              <textarea
                rows={2}
                className="si-textarea"
                value={formData.notes || ''}
                disabled={isView}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Add payment terms or internal remarks..."
              />
              {!isEdit && !isView && (
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.75rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.auto_post_stock ?? true}
                    onChange={(e) => updateField('auto_post_stock', e.target.checked)}
                  />
                  <span>Deduct Stock &amp; Post Vouchers on Save</span>
                </label>
              )}
            </div>

            {!isEdit && !isView && (formData.auto_post_stock ?? true) && onFastPaymentChange && (
              <FastPayment
                variant="card"
                direction="INFLOW"
                title="Immediate Payment / Settlement"
                partyType="CUSTOMER"
                partyName={customerName || undefined}
                allowedModes={['CREDIT', 'CASH', 'BANK', 'UPI', 'CARD', 'CHEQUE', 'SPLIT']}
                allowCredit={true}
                allowPartial={true}
                defaultMode="CREDIT"
                totalDue={formData.total_amount}
                branchBankAccounts={branchBankAccounts}
                partyBankAccounts={customerBankAccounts}
                branchBanksLoading={branchBanksLoading}
                partyBanksLoading={customerBanksLoading}
                onChange={onFastPaymentChange}
              />
            )}

            {isView && id && (
              <SalesInvoiceSettlementAndPostings
                key={String(id)}
                invoiceId={id}
                status={formData.status}
                totalAmount={formData.total_amount}
                customerId={formData.customer_id}
                customerName={customerName || undefined}
                onPaymentRecorded={onPaymentRecorded}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
