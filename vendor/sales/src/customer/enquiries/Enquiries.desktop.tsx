import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Package,
  Search,
  Clock,
  ShoppingBag,
  ChevronLeft,
  RefreshCw
} from 'lucide-react';
import { EnquiriesProps, Enquiry } from './Enquiries';
import { EnquiryManifestTableDesktop } from './EnquiryManifestTable.desktop';
import { enquiriesDesktopStyles as ds } from './Enquiries.desktop.styles';

export const EnquiriesDesktop: React.FC<EnquiriesProps> = ({
  enquiries,
  loading,
  error,
  search,
  setSearch,
  selectedEnquiry,
  setSelectedEnquiry,
  enquiryLines,
  loadingDetail,
  fetchEnquiryDetail,
  refreshEnquiries
}) => {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (label: string) => {
    setCollapsedGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const getStatusColor = (status: Enquiry['status']) => {
    switch (status) {
      case 'CONVERTED':
        return '#10b981';
      case 'SUBMITTED':
        return '#f59e0b';
      case 'DRAFT':
        return '#38bdf8';
      case 'CLOSED':
        return '#6b7280';
      default:
        return '#ef4444';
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

  const filteredEnquiries = enquiries.filter(enq => {
    const query = search.trim().toLowerCase();
    if (!query) return true;

    const enqNo = enq.enquiry_number.toLowerCase();
    const status = enq.status.toLowerCase();
    const remarks = (enq.remarks || '').toLowerCase();
    const formattedDate = formatDate(enq.enquiry_date).toLowerCase();

    const enqStr = `enquiry ${enqNo}`;
    const enqHashStr = `enquiry #${enqNo}`;
    const hashStr = `#${enqNo}`;

    return enqNo.includes(query) ||
           status.includes(query) ||
           remarks.includes(query) ||
           formattedDate.includes(query) ||
           enqStr.includes(query) ||
           enqHashStr.includes(query) ||
           hashStr.includes(query);
  });

  return (
    <div style={ds.container}>
      <style>{`
        .enquiries-refresh-btn {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 1rem;
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #4b5563;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          flex-shrink: 0;
          transition: all 0.2s ease;
          outline: none;
        }
        .enquiries-refresh-btn:hover {
          background: #f1f5f9;
          color: #1f2937;
          border-color: #cbd5e1;
          transform: scale(1.05);
        }
        .enquiries-refresh-btn:active {
          background: #e2e8f0;
          transform: scale(0.95);
        }
      `}</style>
      {/* Page Header */}
      <div style={ds.headerRow}>
        <div>
          <h1 style={ds.title}>Product Enquiries</h1>
          <p style={ds.subtitle}>View history of your submitted product enquiries</p>
        </div>
      </div>

      <div style={ds.mainColumns}>
        {/* Master List Column */}
        <div style={ds.masterColumn}>
          {/* List Search & Controls */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} size={16} />
              <input
                type="text"
                placeholder="Search Enquiry # or Status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={ds.searchInput}
              />
            </div>
            <button
              type="button"
              className="enquiries-refresh-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (refreshEnquiries) {
                  void refreshEnquiries();
                }
              }}
              title="Refresh Enquiries"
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
          <div style={ds.listScroll}>
            {loading && enquiries.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem' }}>
                {[1, 2, 3, 4].map((k) => (
                  <div key={k} style={{ height: '72px', borderRadius: '0.75rem', backgroundColor: '#f1f5f9' }} />
                ))}
              </div>
            ) : filteredEnquiries.length === 0 ? (
              <div style={ds.emptyListCard}>
                <Package size={42} color="#d1d5db" style={{ marginBottom: '1rem' }} />
                <div style={{ color: '#6b7280', fontWeight: 600, fontSize: '0.9rem' }}>No enquiries found</div>
              </div>
            ) : (() => {
              const currentYear = new Date().getFullYear();
              const monthNames = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"
              ];

              const sorted = [...filteredEnquiries].sort((a, b) => {
                const dateA = a.enquiry_date ? new Date(a.enquiry_date).getTime() : 0;
                const dateB = b.enquiry_date ? new Date(b.enquiry_date).getTime() : 0;
                return dateB - dateA;
              });

              const groups: { label: string; items: typeof filteredEnquiries }[] = [];
              sorted.forEach(enq => {
                const date = enq.enquiry_date ? new Date(enq.enquiry_date) : new Date();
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
                existing.items.push(enq);
              });

              return groups.map(group => (
                <div key={group.label} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {/* Sticky Pill Header */}
                  <div 
                    onClick={() => toggleGroup(group.label)}
                    style={ds.stickyGroupHeader}
                  >
                    <span style={ds.stickyGroupPill}>
                      {group.label} ({group.items.length})
                      {collapsedGroups[group.label] ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                    </span>
                    <div style={{ flex: 1, height: '1px', background: '#e5e7eb', marginLeft: '0.75rem' }} />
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
                        {group.items.map(enq => (
                          <motion.div
                            key={enq.id}
                            onClick={() => {
                              setSelectedEnquiry(enq);
                              fetchEnquiryDetail(enq);
                            }}
                            whileHover={{ y: -2 }}
                            style={{
                              background: selectedEnquiry?.id === enq.id ? 'rgba(26, 86, 219, 0.04)' : '#fff',
                              borderRadius: '1rem',
                              padding: '1.25rem',
                              cursor: 'pointer',
                              border: `2px solid ${selectedEnquiry?.id === enq.id ? 'var(--primary, #1a56db)' : '#f1f5f9'}`,
                              transition: 'all 0.2s',
                              boxShadow: selectedEnquiry?.id === enq.id ? '0 10px 15px -3px rgba(26, 86, 219, 0.05)' : '0 2px 4px rgba(0,0,0,0.02)'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#111827' }}>Enquiry {enq.enquiry_number}</div>
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <div style={{ 
                                  fontSize: '0.75rem', 
                                  fontWeight: 900, 
                                  color: getStatusColor(enq.status), 
                                  background: `${getStatusColor(enq.status)}15`, 
                                  padding: '0.2rem 0.6rem', 
                                  borderRadius: '1rem' 
                                }}>
                                  {enq.status}
                                </div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                                {formatDate(enq.enquiry_date)}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))
            })()}
          </div>
        </div>

        {/* Detail View Column */}
        <div style={ds.detailPanel}>
          {selectedEnquiry ? (
            <>
              {(() => {
                const estimatedTotal = enquiryLines.reduce((sum, line) => sum + (line.quantity * (line.price || 0)), 0);
                return (
                  <>
                    <div style={ds.detailHeader}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 950, color: '#1e293b', letterSpacing: '-0.02em' }}>Enquiry #{selectedEnquiry.enquiry_number}</h2>
                            <div style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 700 }}>{formatDate(selectedEnquiry.enquiry_date)}</div>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                        {!loadingDetail && (
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Estimated Value</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#1e293b' }}>₹{estimatedTotal.toFixed(2)}</div>
                          </div>
                        )}
                        <span style={{ 
                          fontSize: '0.85rem', 
                          fontWeight: 900, 
                          color: getStatusColor(selectedEnquiry.status), 
                          background: `${getStatusColor(selectedEnquiry.status)}15`, 
                          padding: '0.4rem 1rem', 
                          borderRadius: '1.5rem' 
                        }}>
                          {selectedEnquiry.status}
                        </span>
                      </div>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
                      {loadingDetail ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem' }}>
                          <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                            <Clock size={40} color="var(--primary, #1a56db)" />
                          </div>
                          <div style={{ color: '#6b7280', fontSize: '1rem' }}>Getting Enquiry data...</div>
                        </div>
                      ) : (
                        <EnquiryManifestTableDesktop
                          remarks={selectedEnquiry.remarks}
                          enquiryLines={enquiryLines}
                          estimatedTotal={estimatedTotal}
                        />
                      )}
                    </div>
                  </>
                );
              })()}
            </>
          ) : (
            <div style={ds.emptyDetail}>
              <div style={ds.emptyIconBox}>
                <ShoppingBag size={48} style={{ opacity: 0.15 }} />
              </div>
              <div style={{ fontWeight: 700 }}>Select an enquiry to view details</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
