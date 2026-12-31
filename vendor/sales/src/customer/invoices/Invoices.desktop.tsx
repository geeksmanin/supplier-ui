import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Package,
  Search,
  Clock,
  ShoppingBag,
  Download,
  RefreshCw
} from 'lucide-react';
import { InvoicesProps, Invoice } from './Invoices';
import { styles } from './Invoices.desktop.styles';

export const InvoicesDesktop: React.FC<InvoicesProps> = ({
  invoices,
  loading,
  search,
  setSearch,
  selectedInvoice,
  invoiceLines,
  loadingDetail,
  fetchInvoiceDetail,
  triggerDownload,
  refreshInvoices,
  onPayOnline
}) => {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (label: string) => {
    setCollapsedGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const getStatusColor = (status: Invoice['status']) => {
    switch (status) {
      case 'PAID':
        return '#10b981';
      case 'UNPAID':
        return '#f59e0b';
      case 'OVERDUE':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const filteredInvoices = invoices.filter(invoice => {
    const query = search.trim().toLowerCase();
    return invoice.invoice_number.toLowerCase().includes(query) ||
           invoice.status.toLowerCase().includes(query);
  });

  return (
    <div style={styles.container}>
      <style>{`
        .invoices-refresh-btn {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 1rem;
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: var(--text-muted);
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          flex-shrink: 0;
          transition: all 0.2s ease;
          outline: none;
        }
        .invoices-refresh-btn:hover {
          background: var(--bg-main);
          color: var(--text-main);
          transform: scale(1.05);
        }
        .invoices-refresh-btn:active {
          transform: scale(0.95);
        }
      `}</style>
      {/* Page Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>Billing & Invoices</h1>
          <p style={styles.headerSubtitle}>Check billing history, download PDFs, and pay invoices</p>
        </div>
      </div>

      <div style={styles.mainGrid}>
        {/* Master List Column */}
        <div style={styles.masterColumn}>
          {/* List Search & Controls */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={styles.searchWrapper}>
              <Search style={styles.searchIcon} size={16} />
              <input
                type="text"
                placeholder="Search Invoice # or Status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={styles.searchInput}
              />
            </div>
            <button
              type="button"
              className="invoices-refresh-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (refreshInvoices) {
                  void refreshInvoices();
                }
              }}
              title="Refresh Invoices"
            >
              <RefreshCw 
                size={16} 
                style={{ 
                  animation: loading ? 'spin 1s linear infinite' : 'none' 
                }} 
              />
            </button>
          </div>

          {/* List Content */}
          <div style={styles.listScroll}>
            {loading && invoices.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem' }}>
                {[1, 2, 3, 4].map((k) => (
                  <div key={k} style={{ height: '72px', borderRadius: '0.75rem', backgroundColor: '#f1f5f9' }} />
                ))}
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div style={styles.emptyBox}>
                <Package size={42} style={{ marginBottom: '1rem', color: 'var(--text-muted)' }} />
                <div style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.9rem' }}>No invoices found</div>
              </div>
            ) : (() => {
              const currentYear = new Date().getFullYear();
              const monthNames = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"
              ];

              const sorted = [...filteredInvoices].sort((a, b) => {
                const dateA = a.invoice_date ? new Date(a.invoice_date).getTime() : 0;
                const dateB = b.invoice_date ? new Date(b.invoice_date).getTime() : 0;
                return dateB - dateA;
              });

              const groups: { label: string; items: typeof filteredInvoices }[] = [];
              sorted.forEach(invoice => {
                const date = invoice.invoice_date ? new Date(invoice.invoice_date) : new Date();
                const year = isNaN(date.getTime()) ? new Date().getFullYear() : date.getFullYear();
                let label = "";
                if (year === currentYear) {
                  const monthIndex = isNaN(date.getTime()) ? new Date().getMonth() : date.getMonth();
                  label = monthNames[monthIndex];
                } else {
                  label = String(year);
                }

                let existing = groups.find(g => g.label === label);
                if (!existing) {
                  existing = { label, items: [] };
                  groups.push(existing);
                }
                existing.items.push(invoice);
              });

              return groups.map(group => (
                <div key={group.label} style={styles.groupContainer}>
                  {/* Sticky Pill Header */}
                  <div 
                    onClick={() => toggleGroup(group.label)}
                    style={styles.groupSticky}
                  >
                    <span style={styles.groupPill}>
                      {group.label} ({group.items.length})
                      {collapsedGroups[group.label] ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                    </span>
                    <div style={styles.groupDivider} />
                  </div>
                  <AnimatePresence initial={false}>
                    {!collapsedGroups[group.label] && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflow: 'hidden' }}
                      >
                        {group.items.map(invoice => {
                          const isSelected = selectedInvoice?.id === invoice.id;
                          return (
                            <motion.div
                              key={invoice.id}
                              onClick={() => fetchInvoiceDetail(invoice)}
                              whileHover={{ y: -2 }}
                              style={{
                                ...styles.cardBase,
                                background: isSelected ? 'rgba(26, 86, 219, 0.04)' : 'var(--bg-card)',
                                border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                                boxShadow: isSelected ? '0 10px 15px -3px rgba(26, 86, 219, 0.05)' : '0 2px 4px rgba(0,0,0,0.02)'
                              }}
                            >
                              <div style={styles.cardTop}>
                                <div style={styles.cardTitle}>Invoice {invoice.invoice_number}</div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <div style={{ 
                                    fontSize: '0.75rem', 
                                    fontWeight: 900, 
                                    color: getStatusColor(invoice.status), 
                                    background: `${getStatusColor(invoice.status)}15`, 
                                    padding: '0.2rem 0.6rem', 
                                    borderRadius: '1rem' 
                                  }}>
                                    {invoice.status}
                                  </div>
                                </div>
                              </div>
                              <div style={styles.cardBottom}>
                                <div style={styles.cardDate}>
                                  {formatDate(invoice.invoice_date)}
                                </div>
                                <div style={styles.cardAmount}>
                                  ${Number(invoice.total_amount).toFixed(2)}
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ));
            })()}
          </div>
        </div>

        {/* Detail View Column */}
        <div style={styles.detailPanel}>
          {selectedInvoice ? (
            <>
              <div style={styles.detailHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <h2 style={styles.detailHeaderTitle}>Invoice #{selectedInvoice.invoice_number}</h2>
                      <div style={styles.detailDueDate}>Due Date: {formatDate(selectedInvoice.due_date)}</div>
                    </div>
                  </div>
                </div>
                <div style={styles.detailActions}>
                  {onPayOnline && (selectedInvoice.status === 'UNPAID' || selectedInvoice.status === 'OVERDUE') && (
                    <button
                      type="button"
                      data-testid="btn-pay-online"
                      onClick={() => onPayOnline(selectedInvoice)}
                      style={{
                        ...styles.actionBtn,
                        background: 'var(--primary)',
                        color: '#ffffff',
                        borderColor: 'var(--primary)',
                      }}
                    >
                      Pay Online
                    </button>
                  )}
                  <button
                    onClick={() => {
                      window.location.hash = `#/tickets?ref_type=invoice&ref_id=${selectedInvoice.id}`;
                    }}
                    style={styles.actionBtn}
                  >
                    Raise Ticket
                  </button>
                  <button 
                    onClick={() => triggerDownload(selectedInvoice)}
                    style={styles.actionBtn}
                  >
                    <Download size={16} /> PDF
                  </button>
                  <span style={{ 
                    fontSize: '0.85rem', 
                    fontWeight: 900, 
                    color: getStatusColor(selectedInvoice.status), 
                    background: `${getStatusColor(selectedInvoice.status)}15`, 
                    padding: '0.4rem 1rem', 
                    borderRadius: '1.5rem' 
                  }}>
                    {selectedInvoice.status}
                  </span>
                </div>
              </div>

              <div style={styles.detailBody}>
                {loadingDetail ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem' }}>
                    <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                      <Clock size={40} style={{ color: 'var(--primary)' }} />
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Getting Invoice data...</div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Itemized Manifest Table */}
                    <div style={styles.manifestTable}>
                      {/* Header Row */}
                      <div style={{ display: 'contents', fontWeight: 800, fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        <div style={styles.manifestThNum}>#</div>
                        <div style={styles.manifestTh}>Product Variant ID</div>
                        <div style={styles.manifestTh}>Qty</div>
                        <div style={styles.manifestTh}>Rate</div>
                        <div style={styles.manifestThAmount}>Net Amount</div>
                      </div>

                      {/* Data Rows */}
                      {invoiceLines.map((item, idx) => {
                        const isLast = idx === invoiceLines.length - 1;
                        const borderStyle = isLast ? 'none' : '1px solid var(--border)';

                        return (
                          <React.Fragment key={item.id || idx}>
                            <div style={{ display: 'contents' }}>
                              <div style={{ ...styles.manifestCellNum, borderBottom: borderStyle }}>{idx + 1}</div>
                              <div style={{ ...styles.manifestCellText, borderBottom: borderStyle }}>
                                <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>Product: {item.product_id}</div>
                              </div>
                              <div style={{ ...styles.manifestCellCenter, borderBottom: borderStyle }}>
                                <span style={{ background: 'rgba(26, 86, 219, 0.05)', color: 'var(--primary)', padding: '0.4rem 0.85rem', borderRadius: '0.65rem', fontWeight: 900, fontSize: '0.9rem' }}>
                                  {item.quantity}
                                </span>
                              </div>
                              <div style={{ ...styles.manifestCellRight, borderBottom: borderStyle }}>
                                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>${Number(item.unit_price).toFixed(2)}</div>
                              </div>
                              <div style={{ ...styles.manifestCellAmount, borderBottom: borderStyle }}>
                                ${Number(item.line_total).toFixed(2)}
                              </div>
                            </div>
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Summary Card */}
                    <div style={styles.summaryCard}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={styles.summaryLabel}>Total Invoiced Amount</span>
                        <span style={styles.summaryAmount}>
                          ${Number(selectedInvoice.total_amount).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={styles.placeholderContainer}>
              <div style={styles.placeholderIconBox}>
                <ShoppingBag size={48} style={{ opacity: 0.15 }} />
              </div>
              <div style={{ fontWeight: 700 }}>Select an invoice to view details</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
