import React, { useState } from 'react';
import { Ticket, Search, Plus, Clock, MessageSquare, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { AgentTabProps } from '@geeksman/core-ui';
import { useTicketingAgent, CustomerTicketItem } from '../hooks/useTicketingAgent';

export const TicketListTab: React.FC<AgentTabProps> = ({
  context,
  onNavigateToTab,
}) => {
  const { tickets, loading, createTicket } = useTicketingAgent(context?.customerId);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Technical Issue');
  const [newDescription, setNewDescription] = useState('');

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const created = await createTicket({
        title: newTitle.trim(),
        description: newDescription.trim() || newTitle.trim(),
        category: newCategory,
        priority: 'medium',
      });

      setShowCreateModal(false);
      setNewTitle('');
      setNewDescription('');

      if (context?.showToast) {
        context.showToast(`Ticket #${created.ticket_number} created successfully`, 'success');
      }
    } catch (err: any) {
      if (context?.showToast) {
        context.showToast(err?.message || 'Failed to create ticket', 'error');
      }
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const matchesFilter = filterStatus === 'all' || t.status === filterStatus;
    const matchesSearch =
      !search.trim() ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.ticket_number.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status: CustomerTicketItem['status'] | string) => {
    switch (status) {
      case 'open':
        return (
          <span style={{ padding: '3px 8px', borderRadius: '12px', backgroundColor: '#fef3c7', color: '#92400e', fontSize: '11px', fontWeight: 600 }}>
            🟡 Open
          </span>
        );
      case 'in_progress':
        return (
          <span style={{ padding: '3px 8px', borderRadius: '12px', backgroundColor: '#dbeafe', color: '#1e40af', fontSize: '11px', fontWeight: 600 }}>
            🔵 In Progress
          </span>
        );
      case 'resolved':
      case 'closed':
        return (
          <span style={{ padding: '3px 8px', borderRadius: '12px', backgroundColor: '#dcfce7', color: '#166534', fontSize: '11px', fontWeight: 600 }}>
            🟢 Resolved
          </span>
        );
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#f8fafc',
      }}
    >
      {/* Search & Actions Header */}
      <div
        style={{
          padding: '12px 16px',
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px' }}>
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#f1f5f9',
              borderRadius: '20px',
              padding: '0 12px',
              gap: '8px',
            }}
          >
            <Search size={16} color="#64748b" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ticket # or subject..."
              style={{
                flex: 1,
                border: 'none',
                background: 'none',
                outline: 'none',
                padding: '8px 0',
                fontSize: '13px',
              }}
            />
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            style={{
              padding: '8px 14px',
              borderRadius: '20px',
              backgroundColor: '#008069',
              color: '#ffffff',
              border: 'none',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              whiteSpace: 'nowrap',
            }}
          >
            <Plus size={16} /> New Ticket
          </button>
        </div>

        {/* Filter Chips */}
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', scrollbarWidth: 'none' }}>
          {['all', 'open', 'in_progress', 'resolved'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              style={{
                padding: '4px 12px',
                borderRadius: '14px',
                border: 'none',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: filterStatus === st ? '#008069' : '#f1f5f9',
                color: filterStatus === st ? '#ffffff' : '#64748b',
                textTransform: 'capitalize',
              }}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Ticket List */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          maxWidth: '800px',
          margin: '0 auto',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {filteredTickets.map((ticket) => (
          <div
            key={ticket.id}
            onClick={() => onNavigateToTab('chat')}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '14px 16px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              transition: 'transform 0.1s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#2563eb' }}>
                #{ticket.ticket_number}
              </span>
              {getStatusBadge(ticket.status)}
            </div>

            <div style={{ fontSize: '14px', fontWeight: 600, color: '#111b21', lineHeight: 1.4 }}>
              {ticket.title}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: '#64748b' }}>
              <span style={{ backgroundColor: '#f1f5f9', padding: '2px 8px', borderRadius: '6px' }}>
                {ticket.category}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={13} />
                <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            {ticket.last_reply && (
              <div
                style={{
                  fontSize: '12px',
                  color: '#475569',
                  backgroundColor: '#f8fafc',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  borderLeft: '3px solid #008069',
                  marginTop: '4px',
                }}
              >
                💬 {ticket.last_reply}
              </div>
            )}
          </div>
        ))}

        {filteredTickets.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
            <Ticket size={40} style={{ opacity: 0.4, marginBottom: '8px' }} />
            <div style={{ fontSize: '15px', fontWeight: 600 }}>No tickets found</div>
            <div style={{ fontSize: '13px', marginTop: '4px' }}>Click "New Ticket" to report any issue or request support.</div>
          </div>
        )}
      </div>

      {/* Quick Create Ticket Modal */}
      {showCreateModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '20px',
              maxWidth: '480px',
              width: '100%',
              boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            }}
          >
            <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#111b21', marginBottom: '14px' }}>
              Open New Support Ticket
            </h3>
            <form onSubmit={handleCreateTicket} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <option value="Technical Issue">Technical Issue</option>
                  <option value="Dispatch & Logistics">Dispatch & Logistics</option>
                  <option value="Billing & Invoicing">Billing & Invoicing</option>
                  <option value="Software License">Software License</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>
                  Subject / Summary *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Missing delivery tracking information"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Provide any relevant details, order numbers, or screenshots..."
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    color: '#475569',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#008069',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
