import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerProfileData } from './Customer360';
import { Button, DataTable } from '@geeksman/core-ui';
import { useCustomer360 } from '../../hooks/useCustomer360';
import { ArrowLeft, RefreshCw, Key, Plus, Edit } from 'lucide-react';
import { styles, getStatusColor, statusBadgeStyle } from './Customer360.desktop.styles';

interface Props {
  data: CustomerProfileData;
  onRefresh: () => void;
}

export const Customer360Desktop: React.FC<Props> = ({ data, onRefresh }) => {
  const { fetchErpHistory, fetchCrmActivities, fetchCommLogs, updatePersonCredentials } = useCustomer360();
  const [activeTab, setActiveTab] = useState<'summary' | 'addresses' | 'documents' | 'organisations' | 'orders' | 'quotes' | 'crm' | 'logs'>('summary');
  const [selectedPerson, setSelectedPerson] = useState<any | null>(null);
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [credentialError, setCredentialError] = useState<string | null>(null);
  const [credentialSuccess, setCredentialSuccess] = useState<string | null>(null);
  const navigate = useNavigate();

  const { profile, contact_persons, addresses } = data;
  const linkedOrgs: any[] = data.linked_organisations || (profile as any).linked_organisations || [];

  // ── Lazy tab data ──────────────────────────────────────────────────────────
  const [erpHistory, setErpHistory] = useState<any>(null);
  const [erpLoading, setErpLoading] = useState(false);
  const [crmActivities, setCrmActivities] = useState<any>(null);
  const [crmLoading, setCrmLoading] = useState(false);
  const [commLogs, setCommLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const fetchedTabs = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!profile?.id) return;
    if (fetchedTabs.current.has(activeTab)) return;
    fetchedTabs.current.add(activeTab);

    if (activeTab === 'orders' || activeTab === 'quotes') {
      setErpLoading(true);
      fetchErpHistory(profile.id)
        .then(data => setErpHistory(data))
        .catch(() => {})
        .finally(() => setErpLoading(false));
    } else if (activeTab === 'crm') {
      setCrmLoading(true);
      fetchCrmActivities(profile.id)
        .then(data => setCrmActivities(data))
        .catch(() => {})
        .finally(() => setCrmLoading(false));
    } else if (activeTab === 'logs') {
      setLogsLoading(true);
      fetchCommLogs(profile.id)
        .then(data => setCommLogs(data || []))
        .catch(() => {})
        .finally(() => setLogsLoading(false));
    }
  }, [activeTab, profile?.id]);

  // Convenient aliases that fall back to empty lists until loaded
  const orders = erpHistory?.orders || [];
  const quotations = erpHistory?.quotations || [];
  const leads = crmActivities?.leads || [];
  const enquiries = crmActivities?.enquiries || [];
  const tickets = crmActivities?.tickets || [];
  const tasks = crmActivities?.tasks || [];
  const communication_logs = commLogs;
  const crm_activities = { leads, enquiries, tickets, tasks };
  const erp_history = { orders, quotations };

  // Local state for each list tab (for client-side search & pagination in DataTable)
  const [addressSearch, setAddressSearch] = useState('');
  const [addressPage, setAddressPage] = useState(1);
  const [addressPageSize, setAddressPageSize] = useState(10);

  const [orderSearch, setOrderSearch] = useState('');
  const [orderPage, setOrderPage] = useState(1);
  const [orderPageSize, setOrderPageSize] = useState(10);

  const [quoteSearch, setQuoteSearch] = useState('');
  const [quotePage, setQuotePage] = useState(1);
  const [quotePageSize, setQuotePageSize] = useState(10);

  const [ticketSearch, setTicketSearch] = useState('');
  const [ticketPage, setTicketPage] = useState(1);
  const [ticketPageSize, setTicketPageSize] = useState(10);

  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryPage, setEnquiryPage] = useState(1);
  const [enquiryPageSize, setEnquiryPageSize] = useState(10);

  const [leadSearch, setLeadSearch] = useState('');
  const [leadPage, setLeadPage] = useState(1);
  const [leadPageSize, setLeadPageSize] = useState(10);

  const [taskSearch, setTaskSearch] = useState('');
  const [taskPage, setTaskPage] = useState(1);
  const [taskPageSize, setTaskPageSize] = useState(10);

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPerson) return;
    setIsSubmitting(true);
    setCredentialError(null);
    setCredentialSuccess(null);
    try {
      await updatePersonCredentials(selectedPerson.id, {
        password: password,
      });
      setCredentialSuccess('Credentials updated successfully!');
      setPassword('');
      setTimeout(() => {
        setSelectedPerson(null);
        setCredentialSuccess(null);
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setCredentialError(err.response?.data?.error || 'Failed to update credentials');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper function for local filtering and pagination
  const getPaginatedData = (items: any[], searchVal: string, currentPage: number, pageSize: number, searchKeys: string[]) => {
    if (!items || !Array.isArray(items)) return { items: [], total: 0 };
    let filtered = items;
    if (searchVal.trim() !== '') {
      const lower = searchVal.toLowerCase();
      filtered = items.filter(item => {
        return searchKeys.some(key => {
          const val = item[key];
          return val && String(val).toLowerCase().includes(lower);
        });
      });
    }
    const startIndex = (currentPage - 1) * pageSize;
    return {
      items: filtered.slice(startIndex, startIndex + pageSize),
      total: filtered.length
    };
  };

  const getLogIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'email':
        return '✉️';
      case 'call':
        return '📞';
      case 'sms':
        return '💬';
      default:
        return '📝';
    }
  };

  return (
    <div>
      {/* Top Header Card */}
      <div style={styles.workspaceHeader}>
        <div style={styles.headerLeft}>
          <button onClick={() => window.history.back()} style={styles.backBtn} title="Back to Directory">
            <ArrowLeft size={16} />
          </button>
          <div>
            <div style={styles.breadcrumb}>
              <span>Dashboard</span> &gt; <span>Customers</span> &gt; <span style={styles.breadcrumbCurrent}>{profile.display_name}</span>
            </div>
            <div style={styles.titleRow}>
              <h2 style={styles.workspaceTitle}>{profile.display_name}</h2>
              <span style={statusBadgeStyle(profile.status)}>
                {profile.status}
              </span>
              <span style={styles.typeBadge}>
                {profile.customer_type || 'B2B'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={styles.headerActions}>
          <button
            onClick={() => navigate(`/contacts/${profile.id}/edit`)}
            style={styles.editBtn}
          >
            <Edit size={16} /> <span>Edit Customer</span>
          </button>
          {profile.email && (
            <button
              style={styles.secondaryBtn}
              onClick={() => {
                setSelectedPerson({
                  id: profile.id,
                  first_name: profile.display_name,
                  last_name: '',
                  email: profile.email
                });
                setPassword('');
                setCredentialError(null);
                setCredentialSuccess(null);
              }}
            >
              <Key size={16} /> <span>Setup Portal Login</span>
            </button>
          )}
          <button onClick={onRefresh} style={styles.secondaryBtn}>
            <RefreshCw size={16} /> <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Horizontal Navigation Tabs */}
      <div style={styles.tabsContainer}>
        {[
          { id: 'summary', label: 'Summary' },
          { id: 'addresses', label: 'Addresses' },
          { id: 'documents', label: 'Document Attachments' },
          { id: 'organisations', label: 'Linked Organisations' },
          { id: 'orders', label: 'Sales Orders' },
          { id: 'quotes', label: 'Quotations' },
          { id: 'crm', label: 'CRM Activities' },
          { id: 'logs', label: 'Communication Logs' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              ...styles.tabBtn,
              borderBottom: activeTab === tab.id ? '2px solid #4f46e5' : '2px solid transparent',
              color: activeTab === tab.id ? '#4f46e5' : '#64748b',
              fontWeight: activeTab === tab.id ? 700 : 500
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={styles.tabWorkspaceBody}>

        {/* SUMMARY TAB */}
        {activeTab === 'summary' && (
          <div style={styles.grid2Col} className="fade-in">
            {/* Card 1: Basic Information */}
            <div style={styles.infoCard}>
              <h4 style={styles.cardHeaderTitle}>Basic Information</h4>
              <div style={styles.cardGrid}>
                <div><label style={styles.gridLabel}>Customer Name</label><span style={styles.gridValue}>{profile.display_name}</span></div>
                <div><label style={styles.gridLabel}>Customer Code</label><span style={styles.gridValue}>{profile.code}</span></div>
                <div><label style={styles.gridLabel}>Legal Name</label><span style={styles.gridValue}>{profile.legal_name || 'N/A'}</span></div>
                <div><label style={styles.gridLabel}>Email</label><span style={styles.gridValue}>{profile.email || 'N/A'}</span></div>
                <div><label style={styles.gridLabel}>Phone / Mobile</label><span style={styles.gridValue}>{profile.phone || profile.mobile || 'N/A'}</span></div>
                <div><label style={styles.gridLabel}>Website</label><span style={styles.gridValue}>{profile.website || 'N/A'}</span></div>
                <div><label style={styles.gridLabel}>Status</label><span style={styles.gridValue}>{profile.status}</span></div>
                <div><label style={styles.gridLabel}>Customer Since</label><span style={styles.gridValue}>{profile.customer_profile?.customer_since ? new Date(profile.customer_profile.customer_since).toLocaleDateString() : 'N/A'}</span></div>
                {linkedOrgs && linkedOrgs.length > 0 ? (
                  <div>
                    <label style={styles.gridLabel}>Organisations</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.25rem' }}>
                      {linkedOrgs.map((org: any, idx: number) => {
                        const orgId = org.id || org.organisation_id;
                        const orgName = org.name || org.organisation_name || 'Organisation';
                        return (
                          <span key={idx} style={styles.primaryPill}>
                            {orgId ? (
                              <a href={`/#/contacts-organisations/${orgId}/360`} style={{ color: 'inherit', textDecoration: 'none' }}>
                                🏢 {orgName}
                              </a>
                            ) : (
                              <span>🏢 {orgName}</span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  profile.organisation && (
                    <div>
                      <label style={styles.gridLabel}>Organisation</label>
                      <span style={styles.gridValue}>
                        {profile.organisation.id ? (
                          <a href={`/#/contacts-organisations/${profile.organisation.id}/360`} style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 600 }}>
                            🏢 {profile.organisation.name}
                          </a>
                        ) : (
                          profile.organisation.name
                        )}
                      </span>
                    </div>
                  )
                )}
                {profile.notes && (
                  <div style={styles.notesWrapper}>
                    <label style={styles.gridLabel}>Notes</label>
                    <span style={styles.gridValue}>{profile.notes}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Card 2: Activity Summary */}
            <div style={styles.infoCard}>
              <h4 style={styles.cardHeaderTitle}>Activity Summary</h4>
              <div style={styles.activityGrid}>
                <div style={styles.activityCardBlue}>
                  <div style={styles.statNumBlue}>{erp_history.orders.length}</div>
                  <div style={styles.statLabel}>Total Orders</div>
                </div>
                <div style={styles.activityCardPurple}>
                  <div style={styles.statNumPurple}>{crm_activities.tickets.length}</div>
                  <div style={styles.statLabel}>Support Tickets</div>
                </div>
                <div style={styles.activityCardAmber}>
                  <div style={styles.statNumAmber}>{crm_activities.leads.length}</div>
                  <div style={styles.statLabel}>Total Leads</div>
                </div>
                <div style={styles.activityCardEmerald}>
                  <div style={styles.statNumEmerald}>{crm_activities.enquiries.length}</div>
                  <div style={styles.statLabel}>Enquiries</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ADDRESSES TAB */}
        {activeTab === 'addresses' && (() => {
          const paginated = getPaginatedData(addresses, addressSearch, addressPage, addressPageSize, ['label', 'type', 'attention', 'address_line1', 'city', 'state', 'postal_code', 'country']);
          const addressColumns = [
            { key: 'label', label: 'Label' },
            { key: 'type', label: 'Type' },
            { key: 'attention', label: 'Attention' },
            { key: 'address_line1', label: 'Address Line 1' },
            { key: 'city', label: 'City' },
            { key: 'state', label: 'State' },
            { key: 'postal_code', label: 'Postal Code' },
            { key: 'country', label: 'Country' }
          ];

          return (
            <div style={styles.infoCard} className="fade-in">
              <h4 style={styles.cardHeaderTitle}>Addresses</h4>
              <DataTable
                columns={addressColumns}
                data={paginated.items}
                searchVal={addressSearch}
                setSearchVal={setAddressSearch}
                pageSize={addressPageSize}
                setPageSize={setAddressPageSize}
                currentPage={addressPage}
                setCurrentPage={setAddressPage}
                totalItems={paginated.total}
                loading={false}
                onRefresh={() => {}}
              />
            </div>
          );
        })()}

        {/* DOCUMENTS TAB */}
        {activeTab === 'documents' && (
          <div style={styles.infoCard} className="fade-in">
            <h4 style={styles.cardHeaderTitle}>Document Attachments</h4>
            {(profile.documents || profile.document_attachments) && (profile.documents || profile.document_attachments).length > 0 ? (
              <table style={styles.table}>
                <thead>
                  <tr style={styles.trHead}>
                    <th style={styles.th}>Document Type</th>
                    <th style={styles.th}>Document Name</th>
                    <th style={styles.th}>Action / Download</th>
                  </tr>
                </thead>
                <tbody>
                  {(profile.documents || profile.document_attachments).map((d: any, idx: number) => {
                    const rawUrl = d.file_url || d.url || d.file_path || d.filepath || d.path || d.link || d.document_url || d.document_path || d.src;
                    let fileUrl = null;
                    if (rawUrl && typeof rawUrl === 'string' && rawUrl.trim() !== '') {
                      const trimmed = rawUrl.trim();
                      fileUrl = (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/'))
                        ? trimmed
                        : `/api/media/general/${trimmed}`;
                    } else if (d.file_id || d.id || d.media_id) {
                      fileUrl = `/api/media/general/${d.file_id || d.id || d.media_id}`;
                    }
                    return (
                      <tr key={idx} style={styles.trBorder}>
                        <td style={styles.tdBold}>{d.document_type || d.type || 'Document'}</td>
                        <td style={styles.tdNormal}>{d.name || d.file_name || 'Attachment'}</td>
                        <td style={styles.tdAction}>
                          {fileUrl ? (
                            <a href={fileUrl} target="_blank" rel="noopener noreferrer" style={styles.downloadLink}>
                              📁 Open / Download File
                            </a>
                          ) : (
                            <span style={styles.noFileText}>No file link available</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div style={styles.emptyContainer}>
                No document attachments uploaded for this customer.
              </div>
            )}
          </div>
        )}

        {/* LINKED ORGANISATIONS TAB */}
        {activeTab === 'organisations' && (() => {
          const orgList = linkedOrgs.length > 0 ? linkedOrgs : profile.organisations || (profile.organisation ? [profile.organisation] : []);
          return (
            <div style={styles.infoCard} className="fade-in">
              <h4 style={styles.cardHeaderTitle}>Linked Organisations</h4>
              {orgList && orgList.length > 0 ? (
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.trHead}>
                      <th style={styles.th}>Organisation Name</th>
                      <th style={styles.th}>Designation</th>
                      <th style={styles.th}>Department</th>
                      <th style={styles.th}>Primary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orgList.map((org: any, idx: number) => {
                      const orgId = org.id || org.organisation_id;
                      const orgName = org.name || org.organisation_name || 'Organisation';
                      return (
                        <tr key={idx} style={styles.trBorder}>
                          <td style={{ ...styles.td, fontWeight: 700 }}>
                            {orgId ? (
                              <a href={`/#/contacts-organisations/${orgId}/360`} style={{ color: '#4f46e5', textDecoration: 'none' }}>
                                🏢 {orgName}
                              </a>
                            ) : (
                              <span>🏢 {orgName}</span>
                            )}
                          </td>
                          <td style={styles.tdBold}>{org.designation || org.ContactPersonDesignation || 'Key Contact'}</td>
                          <td style={{ ...styles.td, color: '#475569' }}>{org.department || 'General'}</td>
                          <td style={styles.tdAction}>
                            {org.is_primary ? (
                              <span style={styles.primaryPill}>Primary</span>
                            ) : (
                              <span style={styles.secondaryPill}>Secondary</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div style={styles.emptyContainer}>
                  No linked organisations found for this contact.
                </div>
              )}
            </div>
          );
        })()}

        {/* SALES ORDERS TAB */}
        {activeTab === 'orders' && (() => {
          const paginated = getPaginatedData(erp_history.orders, orderSearch, orderPage, orderPageSize, ['order_number', 'status']);
          const orderColumns = [
            { key: 'order_number', label: 'Order Number', sortable: true },
            {
              key: 'order_date',
              label: 'Date',
              render: (val: string) => new Date(val).toLocaleDateString()
            },
            {
              key: 'total_amount',
              label: 'Total Amount',
              render: (val: number) => `$${val?.toLocaleString() || '0'}`
            },
            {
              key: 'status',
              label: 'Status',
              render: (val: string) => (
                <span style={statusBadgeStyle(val)}>
                  {val}
                </span>
              )
            }
          ];

          return (
            <div style={styles.infoCard} className="fade-in">
              <h4 style={styles.cardHeaderTitle}>Sales Orders</h4>
              <DataTable
                columns={orderColumns}
                data={paginated.items}
                searchVal={orderSearch}
                setSearchVal={setOrderSearch}
                pageSize={orderPageSize}
                setPageSize={setOrderPageSize}
                currentPage={orderPage}
                setCurrentPage={setOrderPage}
                totalItems={paginated.total}
                loading={false}
                onRefresh={() => {}}
              />
            </div>
          );
        })()}

        {/* QUOTATIONS TAB */}
        {activeTab === 'quotes' && (() => {
          const paginated = getPaginatedData(erp_history.quotations, quoteSearch, quotePage, quotePageSize, ['quotation_number', 'status']);
          const quoteColumns = [
            { key: 'quotation_number', label: 'Quote Number', sortable: true },
            {
              key: 'quotation_date',
              label: 'Date',
              render: (val: string) => new Date(val).toLocaleDateString()
            },
            {
              key: 'total_amount',
              label: 'Total Amount',
              render: (val: number) => `$${val?.toLocaleString() || '0'}`
            },
            {
              key: 'status',
              label: 'Status',
              render: (val: string) => (
                <span style={statusBadgeStyle(val)}>
                  {val}
                </span>
              )
            }
          ];

          return (
            <div style={styles.infoCard} className="fade-in">
              <h4 style={styles.cardHeaderTitle}>Quotations</h4>
              <DataTable
                columns={quoteColumns}
                data={paginated.items}
                searchVal={quoteSearch}
                setSearchVal={setQuoteSearch}
                pageSize={quotePageSize}
                setPageSize={setQuotePageSize}
                currentPage={quotePage}
                setCurrentPage={setQuotePage}
                totalItems={paginated.total}
                loading={false}
                onRefresh={() => {}}
              />
            </div>
          );
        })()}

        {/* CRM ACTIVITIES TAB */}
        {activeTab === 'crm' && (() => {
          const paginatedTickets = getPaginatedData(crm_activities.tickets, ticketSearch, ticketPage, ticketPageSize, ['title', 'description', 'status']);
          const paginatedEnquiries = getPaginatedData(crm_activities.enquiries, enquirySearch, enquiryPage, enquiryPageSize, ['enquiry_number', 'status']);
          const paginatedLeads = getPaginatedData(crm_activities.leads, leadSearch, leadPage, leadPageSize, ['title', 'status']);
          const paginatedTasks = getPaginatedData(crm_activities.tasks, taskSearch, taskPage, taskPageSize, ['title', 'status']);

          const ticketColumns = [
            { key: 'title', label: 'Title' },
            { key: 'description', label: 'Description' },
            {
              key: 'status',
              label: 'Status',
              render: (val: string) => (
                <span style={statusBadgeStyle(val)}>
                  {val}
                </span>
              )
            }
          ];

          const enquiryColumns = [
            { key: 'enquiry_number', label: 'Enquiry Number' },
            {
              key: 'enquiry_date',
              label: 'Date',
              render: (val: string) => new Date(val).toLocaleDateString()
            },
            {
              key: 'status',
              label: 'Status',
              render: (val: string) => (
                <span style={statusBadgeStyle(val)}>
                  {val}
                </span>
              )
            }
          ];

          const leadColumns = [
            { key: 'title', label: 'Title' },
            {
              key: 'status',
              label: 'Status',
              render: (val: string) => (
                <span style={statusBadgeStyle(val)}>
                  {val}
                </span>
              )
            }
          ];

          const taskColumns = [
            { key: 'title', label: 'Title' },
            {
              key: 'due_date',
              label: 'Due Date',
              render: (val: string) => val ? new Date(val).toLocaleDateString() : '-'
            },
            {
              key: 'status',
              label: 'Status',
              render: (val: string) => (
                <span style={statusBadgeStyle(val)}>
                  {val}
                </span>
              )
            }
          ];

          return (
            <div style={styles.columnStack} className="fade-in">
              {/* Support Tickets */}
              <div style={styles.infoCard}>
                <div style={styles.cardHeaderRow}>
                  <h4 style={styles.cardHeaderTitleNoMargin}>Support Tickets</h4>
                  <button
                    onClick={() => navigate('/tickets/new', {
                      state: {
                        subscription_id: profile.id,
                        subscription_name: profile.display_name
                      }
                    })}
                    style={styles.actionSmallBtn}
                  >
                    <Plus size={14} /> Create Ticket
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
                  {(() => {
                    const openCount = crm_activities.tickets.filter(t => t.status === 'open').length;
                    const inProgressCount = crm_activities.tickets.filter(t => t.status === 'in_progress').length;
                    const resolvedCount = crm_activities.tickets.filter(t => t.status === 'resolved').length;
                    const closedCount = crm_activities.tickets.filter(t => t.status === 'closed').length;

                    return (
                      <>
                        <div style={{ flex: 1, backgroundColor: '#fef3c7', padding: '0.75rem', borderRadius: '10px', textAlign: 'center', border: '1px solid #fde68a' }}>
                          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#d97706' }}>{openCount}</div>
                          <div style={{ fontSize: '0.75rem', color: '#78350f', fontWeight: 600 }}>Open</div>
                        </div>
                        <div style={{ flex: 1, backgroundColor: '#eff6ff', padding: '0.75rem', borderRadius: '10px', textAlign: 'center', border: '1px solid #bfdbfe' }}>
                          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2563eb' }}>{inProgressCount}</div>
                          <div style={{ fontSize: '0.75rem', color: '#1e40af', fontWeight: 600 }}>In Progress</div>
                        </div>
                        <div style={{ flex: 1, backgroundColor: '#dcfce7', padding: '0.75rem', borderRadius: '10px', textAlign: 'center', border: '1px solid #bbf7d0' }}>
                          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a' }}>{resolvedCount}</div>
                          <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>Resolved</div>
                        </div>
                        <div style={{ flex: 1, backgroundColor: '#f1f5f9', padding: '0.75rem', borderRadius: '10px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#475569' }}>{closedCount}</div>
                          <div style={{ fontSize: '0.75rem', color: '#334155', fontWeight: 600 }}>Closed</div>
                        </div>
                      </>
                    );
                  })()}
                </div>

                <DataTable
                  columns={ticketColumns}
                  data={paginatedTickets.items}
                  searchVal={ticketSearch}
                  setSearchVal={setTicketSearch}
                  pageSize={ticketPageSize}
                  setPageSize={setTicketPageSize}
                  currentPage={ticketPage}
                  setCurrentPage={setTicketPage}
                  totalItems={paginatedTickets.total}
                  loading={false}
                  onRefresh={() => {}}
                />
              </div>

              {/* Enquiries */}
              <div style={styles.infoCard}>
                <h4 style={styles.cardHeaderTitle}>Sales Enquiries</h4>
                <DataTable
                  columns={enquiryColumns}
                  data={paginatedEnquiries.items}
                  searchVal={enquirySearch}
                  setSearchVal={setEnquirySearch}
                  pageSize={enquiryPageSize}
                  setPageSize={setEnquiryPageSize}
                  currentPage={enquiryPage}
                  setCurrentPage={setEnquiryPage}
                  totalItems={paginatedEnquiries.total}
                  loading={false}
                  onRefresh={() => {}}
                />
              </div>

              {/* CRM Leads & Tasks in columns */}
              <div style={styles.grid2Col}>
                {/* Leads */}
                <div style={styles.infoCard}>
                  <h4 style={styles.cardHeaderTitle}>CRM Leads</h4>
                  <DataTable
                    columns={leadColumns}
                    data={paginatedLeads.items}
                    searchVal={leadSearch}
                    setSearchVal={setLeadSearch}
                    pageSize={leadPageSize}
                    setPageSize={setLeadPageSize}
                    currentPage={leadPage}
                    setCurrentPage={setLeadPage}
                    totalItems={paginatedLeads.total}
                    loading={false}
                    onRefresh={() => {}}
                  />
                </div>

                {/* Tasks */}
                <div style={styles.infoCard}>
                  <h4 style={styles.cardHeaderTitle}>Tasks</h4>
                  <DataTable
                    columns={taskColumns}
                    data={paginatedTasks.items}
                    searchVal={taskSearch}
                    setSearchVal={setTaskSearch}
                    pageSize={taskPageSize}
                    setPageSize={setTaskPageSize}
                    currentPage={taskPage}
                    setCurrentPage={setTaskPage}
                    totalItems={paginatedTasks.total}
                    loading={false}
                    onRefresh={() => {}}
                  />
                </div>
              </div>
            </div>
          );
        })()}

        {/* COMMUNICATION TIMELINE TAB */}
        {activeTab === 'logs' && (
          <div style={styles.infoCard} className="fade-in">
            <h4 style={styles.cardHeaderTitle}>Communication Timeline</h4>
            {communication_logs.length === 0 ? (
              <p style={styles.emptyListText}>No communication logs recorded.</p>
            ) : (
              <div style={{ position: 'relative', paddingLeft: '2.5rem' }}>
                {/* Vertical line */}
                <div style={{ position: 'absolute', left: '15px', top: '10px', bottom: '10px', width: '2px', backgroundColor: '#e2e8f0' }} />

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {communication_logs.map(log => (
                    <div key={log.id} style={{ position: 'relative' }}>
                      {/* Timeline dot */}
                      <div style={{
                        position: 'absolute',
                        left: '-37px',
                        top: '4px',
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: '#ffffff',
                        border: '2px solid #3b82f6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.8rem',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                      }}>
                        {getLogIcon(log.type)}
                      </div>

                      <div style={{ backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <span style={{ fontWeight: 700, color: '#334155', fontSize: '0.9rem' }}>{log.type} Communication</span>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(log.created_at).toLocaleString()}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569', lineHeight: 1.5 }}>{log.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Modal for setting credentials */}
      {selectedPerson && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalBox}>
            <div style={styles.modalHeaderRow}>
              <h3 style={styles.modalTitle}>Setup Portal Login</h3>
              <button
                onClick={() => setSelectedPerson(null)}
                style={styles.modalCloseBtn}
              >
                &times;
              </button>
            </div>
            
            <p style={styles.modalDesc}>
              Set credentials for <strong>{selectedPerson.first_name} {selectedPerson.last_name || ''}</strong>. They will use their email (<strong>{selectedPerson.email}</strong>) and password to login.
            </p>

            <form onSubmit={handleSaveCredentials} style={styles.formCol}>
              <div style={styles.fieldCol}>
                <label style={styles.fieldLabel}>Password</label>
                <input
                  type="password"
                  required
                  placeholder="Enter secure password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={styles.passwordInput}
                />
              </div>

              {credentialError && (
                <div style={styles.errorAlert}>
                  ⚠️ {credentialError}
                </div>
              )}

              {credentialSuccess && (
                <div style={styles.successAlert}>
                  ✓ {credentialSuccess}
                </div>
              )}

              <div style={styles.modalFooter}>
                <Button variant="secondary" type="button" onClick={() => setSelectedPerson(null)} disabled={isSubmitting}>Cancel</Button>
                <Button variant="primary" type="submit" disabled={isSubmitting || !password}>
                  {isSubmitting ? 'Saving...' : 'Save Password'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
