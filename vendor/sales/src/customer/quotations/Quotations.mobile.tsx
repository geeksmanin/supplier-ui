import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Package,
  Search,
  Calendar,
  Clock,
  ShoppingBag
} from 'lucide-react';
import { QuotationsProps, Quotation } from './Quotations';
import { styles } from './Quotations.mobile.styles';

export const QuotationsMobile: React.FC<QuotationsProps> = ({
  quotations,
  loading,
  search,
  setSearch,
  selectedQuotation,
  setSelectedQuotation,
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
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>My Quotations</h1>
      </div>

      <div style={styles.searchContainer}>
        <Search style={styles.searchIcon} size={18} />
        <input
          type="text"
          placeholder="Search Quotations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {loading ? (
        <div style={styles.loadingBox}>
          <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
            <Clock size={40} style={{ color: 'var(--primary)' }} />
          </div>
          <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Loading quotations...</span>
        </div>
      ) : filteredQuotations.length === 0 ? (
        <div style={styles.emptyBox}>
          <Package size={48} style={{ marginBottom: '1rem', color: 'var(--text-muted)' }} />
          <h3 style={styles.emptyTitle}>No quotations found</h3>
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

        return (
          <div style={styles.groupsWrapper}>
            {groups.map(group => (
              <div key={group.label} style={styles.groupContainer}>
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
                      {group.items.map((q) => (
                        <motion.div
                          key={q.id}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => fetchQuotationDetail(q)}
                          style={styles.cardItem}
                        >
                          <div style={styles.cardInner}>
                            <div style={styles.cardIconBox}>
                              <ShoppingBag size={24} />
                            </div>
                            <div style={styles.cardBody}>
                              <div style={styles.cardTitleRow}>
                                <div style={styles.cardTitle}>Quote {q.quotation_number}</div>
                                <div style={{ display: 'flex', gap: '0.4rem' }}>
                                  <div style={{ 
                                    fontSize: '0.6rem', 
                                    fontWeight: 950, 
                                    color: getStatusColor(q.status), 
                                    background: `${getStatusColor(q.status)}15`, 
                                    padding: '0.15rem 0.4rem', 
                                    borderRadius: '0.5rem' 
                                  }}>
                                    {q.status}
                                  </div>
                                </div>
                              </div>

                              <div style={styles.cardMetaRow}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Calendar size={12} />
                                  {formatDate(q.quotation_date)}
                                </span>
                                <span style={styles.cardAmount}>
                                  ${Number(q.total_amount || 0).toFixed(2)}
                                </span>
                              </div>
                            </div>
                            <ChevronRight size={18} style={{ color: 'var(--text-muted)' }} />
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Mobile Details Overlay */}
      <AnimatePresence>
        {selectedQuotation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={styles.overlay}
            onClick={() => setSelectedQuotation(null)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', ease: 'easeOut', duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              style={styles.sheet}
            >
              {/* Header */}
              <div style={styles.sheetHeader}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={styles.sheetHeaderTop}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <button
                        onClick={() => setSelectedQuotation(null)}
                        style={styles.backBtn}
                      >
                        <ChevronLeft size={20} style={{ color: 'var(--text-muted)' }} />
                      </button>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={styles.sheetTitle}>Quote #{selectedQuotation.quotation_number}</span>
                        <span style={styles.sheetValidUntil}>Valid Until: {formatDate(selectedQuotation.valid_until)}</span>
                      </div>
                    </div>
                    <div>
                      <span style={{ 
                        fontSize: '0.75rem', 
                        fontWeight: 955, 
                        color: getStatusColor(selectedQuotation.status), 
                        background: `${getStatusColor(selectedQuotation.status)}15`, 
                        padding: '0.25rem 0.6rem', 
                        borderRadius: '0.75rem' 
                      }}>
                        {selectedQuotation.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div style={styles.sheetBody}>
                {loadingDetail ? (
                  <div style={styles.loadingDetails}>
                    <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                      <Clock size={32} style={{ color: 'var(--primary)' }} />
                    </div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Syncing details...</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {selectedQuotation.remarks && (
                      <div style={styles.sheetSection}>
                        <div style={styles.remarksTitle}>Remarks & Terms</div>
                        <div style={styles.remarksText}>
                          "{selectedQuotation.remarks}"
                        </div>
                      </div>
                    )}

                    {/* Items */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                      <h3 style={styles.itemsTitle}>Items ({quotationLines.length})</h3>
                      {quotationLines.map((item, idx) => (
                        <div 
                          key={item.id || idx} 
                          style={styles.itemCard}
                        >
                          <div style={styles.itemCardInner}>
                            <div style={styles.itemIndex}>
                              {idx + 1}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={styles.itemName}>{item.product_name || `Variant ${item.variant_id}`}</div>
                              <div style={styles.itemFooter}>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                  Qty: <strong style={{ color: 'var(--primary)' }}>{item.quantity}</strong> &times; ${Number(item.unit_price || 0).toFixed(2)}
                                </span>
                                <span style={styles.itemTotal}>
                                  ${Number(item.line_total || 0).toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Total Summary */}
                    <div style={styles.summaryBox}>
                      <span style={styles.summaryLabel}>Total Quote Amount</span>
                      <span style={styles.summaryValue}>
                        ${Number(selectedQuotation.total_amount || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
