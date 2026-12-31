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
  ShoppingBag,
  RefreshCw
} from 'lucide-react';
import { EnquiriesProps, Enquiry } from './Enquiries';
import { EnquiryDetailSheetMobile } from './EnquiryDetailSheet.mobile';

export const EnquiriesMobile: React.FC<EnquiriesProps> = ({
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
    <div style={{ padding: '0 1rem 100px 1rem', backgroundColor: '#ffffff', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', minHeight: '100vh', boxSizing: 'border-box' }}>
      {selectedEnquiry && (
        <style>{`
          main {
            overflow: hidden !important;
          }
        `}</style>
      )}
      
      {/* Sticky WhatsApp-style Search & Refresh Bar */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: '#ffffff',
        padding: '0.65rem 1rem',
        borderBottom: '1px solid #e9edef',
        margin: '0 -1rem 0.75rem -1rem',
        boxSizing: 'border-box'
      }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#54656F' }} size={17} />
            <input
              type="text"
              placeholder="Search by Enquiry ID or Status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                height: '40px',
                padding: '0 1rem 0 2.6rem',
                borderRadius: '9999px',
                border: 'none',
                background: '#f0f2f5',
                color: '#111b21',
                fontSize: '0.92rem',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
          <button
            onClick={refreshEnquiries}
            disabled={loading}
            style={{
              background: '#f0f2f5',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#008069',
              flexShrink: 0,
              transition: 'all 0.2s'
            }}
          >
            <RefreshCw 
              size={18} 
              style={{ 
                animation: loading ? 'spin 1s linear infinite' : 'none' 
              }} 
            />
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
          {[1, 2, 3, 4].map((k) => (
            <div key={k} style={{ height: '80px', borderRadius: '1rem', backgroundColor: '#f1f5f9' }} />
          ))}
        </div>
      ) : filteredEnquiries.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1.5rem', background: '#fff', borderRadius: '1.5rem', border: '1px solid #e5e7eb' }}>
          <Package size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
          <h3 style={{ color: '#6b7280', fontSize: '1.1rem', margin: 0 }}>No enquiries found</h3>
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

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {groups.map(group => (
              <div key={group.label} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div 
                  onClick={() => toggleGroup(group.label)}
                  style={{
                    position: 'sticky',
                    top: '56px',
                    zIndex: 10,
                    background: '#f9fafb',
                    padding: '0.4rem 0',
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    color: 'var(--primary, #1a56db)',
                    background: 'rgba(26, 86, 219, 0.08)',
                    padding: '0.3rem 0.75rem',
                    borderRadius: '2rem',
                    border: '1px solid rgba(26, 86, 219, 0.15)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}>
                    {group.label} ({group.items.length})
                    {collapsedGroups[group.label] ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                  </span>
                  <div style={{ flex: 1, height: '1px', background: '#e5e7eb', marginLeft: '0.5rem' }} />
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
                      {group.items.map((enq) => (
                        <motion.div
                          key={enq.id}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => fetchEnquiryDetail(enq)}
                          style={{
                            background: '#fff',
                            borderRadius: '1.25rem',
                            padding: '1rem',
                            border: '1px solid #f1f5f9',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem'
                          }}
                        >
                          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '0.85rem',
                              background: 'rgba(26, 86, 219, 0.05)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--primary, #1a56db)',
                              flexShrink: 0
                            }}>
                              <ShoppingBag size={24} />
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>Enquiry {enq.enquiry_number}</div>
                                <div style={{ display: 'flex', gap: '0.4rem' }}>
                                  <div style={{ 
                                    fontSize: '0.6rem', 
                                    fontWeight: 950, 
                                    color: getStatusColor(enq.status), 
                                    background: `${getStatusColor(enq.status)}15`, 
                                    padding: '0.15rem 0.4rem', 
                                    borderRadius: '0.5rem' 
                                  }}>
                                    {enq.status}
                                  </div>
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.8rem', color: '#6b7280', marginTop: '0.5rem' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Calendar size={12} />
                                  {formatDate(enq.enquiry_date)}
                                </span>
                              </div>
                            </div>
                            <ChevronRight size={18} color="#cbd5e1" />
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
        {selectedEnquiry && (
          <EnquiryDetailSheetMobile
            selectedEnquiry={selectedEnquiry}
            enquiryLines={enquiryLines}
            onClose={() => setSelectedEnquiry(null)}
            formatDate={formatDate}
            getStatusColor={getStatusColor}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
