import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Package,
  Search,
  Clock,
  ShoppingBag,
} from 'lucide-react';
import { QuotationsProps, Quotation } from './Quotations';
import { styles } from './Quotations.desktop.styles';

export const QuotationsDesktop: React.FC<QuotationsProps> = ({
  quotations,
  loading,
  search,
  setSearch,
  selectedQuotation,
  quotationLines,
  loadingDetail,
  fetchQuotationDetail
}) => {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (label: string) => {
    setCollapsedGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const getStatusColor = (status: Quotation['status']) => {
    switch (status) {
      case 'ACCEPTED':
        return '#10b981';
      case 'SENT':
        return '#38bdf8';
      case 'DRAFT':
        return '#94a3b8';
      case 'REJECTED':
        return '#ef4444';
      case 'EXPIRED':
        return '#f59e0b';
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

  const filteredQuotations = quotations.filter(q => 
    q.quotation_number.toLowerCase().includes(search.toLowerCase()) ||
    q.status.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.container}>
      {/* Page Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>Quotations & Quotes</h1>
          <p style={styles.headerSubtitle}>View history of quotes provided for your enquiries</p>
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
                placeholder="Search Quote # or Status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={styles.searchInput}
              />
            </div>
          </div>

          {/* List Content */}
          <div style={styles.listScroll}>
            {loading && quotations.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem' }}>
                {[1, 2, 3, 4].map((k) => (
                  <div key={k} style={{ height: '72px', borderRadius: '0.75rem', backgroundColor: 'var(--bg-muted, #f1f5f9)' }} />
                ))}
              </div>
            ) : filteredQuotations.length === 0 ? (
              <div style={styles.emptyBox}>
                <Package size={42} style={{ marginBottom: '1rem', color: 'var(--text-muted)' }} />
                <div style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.9rem' }}>No quotations found</div>
              </div>
            ) : (() => {
              const currentYear = new Date().getFullYear();
              const monthNames = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"
              ];

              const sorted = [...filteredQuotations].sort((a, b) => {
                const dateA = a.quotation_date ? new Date(a.quotation_date).getTime() : 0;
                const dateB = b.quotation_date ? new Date(b.quotation_date).getTime() : 0;
                return dateB - dateA;
              });

              const groups: { label: string; items: typeof filteredQuotations }[] = [];
              sorted.forEach(q => {
                const date = q.quotation_date ? new Date(q.quotation_date) : new Date();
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
                existing.items.push(q);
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
                        {group.items.map(q => {
                          const isSelected = selectedQuotation?.id === q.id;
                          return (
                            <motion.div
                              key={q.id}
                              onClick={() => fetchQuotationDetail(q)}
                              whileHover={{ y: -2 }}
                              style={{
                                ...styles.cardBase,
                                background: isSelected ? 'rgba(26, 86, 219, 0.04)' : 'var(--bg-card)',
                                border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                                boxShadow: isSelected ? '0 10px 15px -3px rgba(26, 86, 219, 0.05)' : '0 2px 4px rgba(0,0,0,0.02)'
                              }}
                            >
                              <div style={styles.cardTop}>
                                <div style={styles.cardTitle}>Quotation {q.quotation_number}</div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <div style={{ 
                                    fontSize: '0.75rem', 
                                    fontWeight: 900, 
                                    color: getStatusColor(q.status), 
                                    background: `${getStatusColor(q.status)}15`, 
                                    padding: '0.2rem 0.6rem', 
                                    borderRadius: '1rem' 
                                  }}>
                                    {q.status}
                                  </div>
                                </div>
                              </div>
                              <div style={styles.cardBottom}>
                                <div style={styles.cardDate}>
                                  {formatDate(q.quotation_date)}
                                </div>
                                <div style={styles.cardAmount}>
                                  ${Number(q.total_amount || 0).toFixed(2)}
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
          {selectedQuotation ? (
            <>
              <div style={styles.detailHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <h2 style={styles.detailHeaderTitle}>Quotation #{selectedQuotation.quotation_number}</h2>
                      <div style={styles.detailValidUntil}>Valid Until: {formatDate(selectedQuotation.valid_until)}</div>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ 
                    fontSize: '0.85rem', 
                    fontWeight: 900, 
                    color: getStatusColor(selectedQuotation.status), 
                    background: `${getStatusColor(selectedQuotation.status)}15`, 
                    padding: '0.4rem 1rem', 
                    borderRadius: '1.5rem' 
                  }}>
                    {selectedQuotation.status}
                  </span>
                </div>
              </div>

              <div style={styles.detailBody}>
                {loadingDetail ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem' }}>
                    <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                      <Clock size={40} style={{ color: 'var(--primary)' }} />
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Getting Quotation data...</div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {selectedQuotation.remarks && (
                      <div style={styles.remarksBox}>
                        <div style={styles.remarksTitle}>Client Remarks & Terms</div>
                        <div style={styles.remarksText}>"{selectedQuotation.remarks}"</div>
                      </div>
                    )}

                    {/* Itemized Manifest Table */}
                    <div style={styles.manifestTable}>
                      {/* Header Row */}
                      <div style={{ display: 'contents', fontWeight: 800, fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        <div style={styles.manifestThNum}>#</div>
                        <div style={styles.manifestTh}>Product Variant Name</div>
                        <div style={styles.manifestTh}>Qty</div>
                        <div style={styles.manifestTh}>Rate</div>
                        <div style={styles.manifestThAmount}>Net Amount</div>
                      </div>

                      {/* Data Rows */}
                      {quotationLines.map((item, idx) => {
                        const isLast = idx === quotationLines.length - 1;
                        const borderStyle = isLast ? 'none' : '1px solid var(--border)';

                        return (
                          <React.Fragment key={item.id || idx}>
                            <div style={{ display: 'contents' }}>
                              <div style={{ ...styles.manifestCellNum, borderBottom: borderStyle }}>{idx + 1}</div>
                              <div style={{ ...styles.manifestCellText, borderBottom: borderStyle }}>
                                <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>{item.product_name || `Variant ${item.variant_id}`}</div>
                              </div>
                              <div style={{ ...styles.manifestCellCenter, borderBottom: borderStyle }}>
                                <span style={{ background: 'rgba(26, 86, 219, 0.05)', color: 'var(--primary)', padding: '0.4rem 0.85rem', borderRadius: '0.65rem', fontWeight: 900, fontSize: '0.9rem' }}>
                                  {item.quantity}
                                </span>
                              </div>
                              <div style={{ ...styles.manifestCellRight, borderBottom: borderStyle }}>
                                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>${Number(item.unit_price || 0).toFixed(2)}</div>
                              </div>
                              <div style={{ ...styles.manifestCellAmount, borderBottom: borderStyle }}>
                                ${Number(item.line_total || 0).toFixed(2)}
                              </div>
                            </div>
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Summary Card */}
                    <div style={styles.summaryCard}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={styles.summaryLabel}>Total Quotation Amount</span>
                        <span style={styles.summaryAmount}>
                          ${Number(selectedQuotation.total_amount || 0).toFixed(2)}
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
              <div style={{ fontWeight: 700 }}>Select a quotation to view details</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
