import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerProfileData } from './Customer360';
import { Button } from '@geeksman/core-ui';
import { useCustomer360 } from '../../hooks/useCustomer360';
import { styles, sectionHeaderStyle, mobileStatusBadge } from './Customer360.mobile.styles';

interface Props {
  data: CustomerProfileData;
  onRefresh: () => void;
}

export const Customer360Mobile: React.FC<Props> = ({ data, onRefresh }) => {
  const { fetchErpHistory, fetchCrmActivities, fetchCommLogs, updatePersonCredentials } = useCustomer360();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    profile: true,
    erp: false,
    crm: false,
    logs: false,
  });
  const [selectedPerson, setSelectedPerson] = useState<any | null>(null);
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [credentialError, setCredentialError] = useState<string | null>(null);
  const [credentialSuccess, setCredentialSuccess] = useState<string | null>(null);
  const navigate = useNavigate();

  const toggleSection = (section: string) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const { profile, contact_persons, addresses } = data;
  const linkedOrgs: any[] = data.linked_organisations || (profile as any).linked_organisations || [];

  // ── Lazy section data ──────────────────────────────────────────────────────
  const [erpHistory, setErpHistory] = useState<any>(null);
  const [crmActivities, setCrmActivities] = useState<any>(null);
  const [commLogs, setCommLogs] = useState<any[]>([]);
  const fetchedSections = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!profile?.id) return;
    Object.entries(openSections).forEach(([section, open]) => {
      if (!open || fetchedSections.current.has(section)) return;
      fetchedSections.current.add(section);
      if (section === 'erp') {
        fetchErpHistory(profile.id).then(data => setErpHistory(data)).catch(() => {});
      } else if (section === 'crm') {
        fetchCrmActivities(profile.id).then(data => setCrmActivities(data)).catch(() => {});
      } else if (section === 'logs') {
        fetchCommLogs(profile.id).then(data => setCommLogs(data || [])).catch(() => {});
      }
    });
  }, [openSections, profile?.id]);

  const erp_history = { orders: erpHistory?.orders || [], quotations: erpHistory?.quotations || [] };
  const crm_activities = { leads: crmActivities?.leads || [], enquiries: crmActivities?.enquiries || [], tickets: crmActivities?.tickets || [], tasks: crmActivities?.tasks || [] };
  const communication_logs = commLogs;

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

  return (
    <div style={styles.container}>
      
      {/* Top Header Card */}
      <div style={styles.headerCard}>
        <div style={styles.avatarRow}>
          <div style={styles.avatarCircle}>
            {profile.photo ? (
              <img src={profile.photo} alt="Profile" style={styles.avatarImg} />
            ) : (
              <span style={{ fontSize: '1.75rem' }}>👤</span>
            )}
          </div>
          <div>
            <h1 style={styles.title}>{profile.display_name}</h1>
            <div style={styles.badgeRow}>
              <span style={mobileStatusBadge(profile.status)}>
                {profile.status}
              </span>
              <span style={styles.typeBadge}>
                {profile.customer_type || 'B2B'}
              </span>
            </div>
          </div>
        </div>

        <div style={styles.infoList}>
          <div><strong>Code:</strong> {profile.code}</div>
          {linkedOrgs && linkedOrgs.length > 0 ? (
            <div>
              <strong>Orgs:</strong> {linkedOrgs.map((org: any) => org.name || org.organisation_name || 'Organisation').join(', ')}
            </div>
          ) : (
            profile.organisation && <div><strong>Org:</strong> {profile.organisation.name}</div>
          )}
          <div><strong>Email:</strong> {profile.email || '-'}</div>
          <div><strong>Phone:</strong> {profile.phone || profile.mobile || '-'}</div>
        </div>

        {profile.email && (
          <Button
            variant="secondary"
            style={styles.credBtn}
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
            🔑 Setup Portal Login
          </Button>
        )}

        <div style={styles.headerBtnRow}>
          <Button variant="secondary" style={styles.headerHalfBtn} onClick={onRefresh}>Refresh</Button>
          <Button variant="primary" style={styles.headerHalfBtn} onClick={() => window.history.back()}>Back</Button>
        </div>
      </div>

      {/* Collapsible Sections */}
      <div style={styles.sectionsContainer}>
        
        {/* Profile Details & Addresses Section */}
        <div>
          <button style={sectionHeaderStyle(openSections.profile)} onClick={() => toggleSection('profile')}>
            <span>👤 Profile & Branches</span>
            <span>{openSections.profile ? '▼' : '▶'}</span>
          </button>
          {openSections.profile && (
            <div style={styles.sectionBody}>
              <div>
                <h4 style={styles.sectionSubTitle}>Credit Summary</h4>
                <div style={styles.creditBox}>
                  <div><strong>Credit Limit:</strong> ${profile.customer_profile?.credit_limit?.toLocaleString() || '0'}</div>
                  <div><strong>Payment Terms:</strong> {profile.customer_profile?.payment_terms || 'NET30'}</div>
                  <div><strong>Tax Exempt:</strong> {profile.customer_profile?.tax_exempt ? 'Yes' : 'No'}</div>
                </div>
              </div>

              <div>
                <h4 style={styles.sectionSubTitle}>Contact Persons</h4>
                {contact_persons.length === 0 ? (
                  <p style={styles.emptyText}>No contact persons.</p>
                ) : (
                  <div style={styles.cardStack}>
                    {contact_persons.map(person => (
                      <div key={person.id} style={styles.personCard}>
                        <div style={styles.personName}>
                          {person.first_name} {person.last_name || ''} {person.is_primary && '(Primary)'}
                        </div>
                        <div style={styles.personDetails}>
                          {person.designation && <div>{person.designation}</div>}
                          {person.email && <div>{person.email}</div>}
                          {person.phone && <div>{person.phone}</div>}
                        </div>
                        {person.email && (
                          <button
                            onClick={() => {
                              setSelectedPerson(person);
                              setPassword('');
                              setCredentialError(null);
                              setCredentialSuccess(null);
                            }}
                            style={styles.personLoginBtn}
                          >
                            🔑 Setup Portal Login
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 style={styles.sectionSubTitle}>Addresses</h4>
                {addresses.length === 0 ? (
                  <p style={styles.emptyText}>No addresses.</p>
                ) : (
                  <div style={styles.cardStack}>
                    {addresses.map(addr => (
                      <div key={addr.id} style={styles.addressCard}>
                        <div style={{ fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>{addr.label || 'Branch Office'} ({addr.type})</div>
                        {addr.address_line1 && <div>{addr.address_line1}</div>}
                        {addr.address_line2 && <div>{addr.address_line2}</div>}
                        <div>{addr.city}, {addr.state} {addr.postal_code}</div>
                        {addr.country && <div>{addr.country}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ERP History Section */}
        <div>
          <button style={sectionHeaderStyle(openSections.erp)} onClick={() => toggleSection('erp')}>
            <span>📦 ERP Order History ({erp_history.orders.length})</span>
            <span>{openSections.erp ? '▼' : '▶'}</span>
          </button>
          {openSections.erp && (
            <div style={styles.sectionBody}>
              <div>
                <h4 style={styles.sectionSubTitleBold}>Orders</h4>
                {erp_history.orders.length === 0 ? (
                  <p style={styles.emptyText}>No orders.</p>
                ) : (
                  <div style={styles.cardStack}>
                    {erp_history.orders.map(order => (
                      <div key={order.id} style={styles.orderRow}>
                        <div>
                          <div style={styles.orderNum}>{order.order_number}</div>
                          <div style={styles.orderDate}>{new Date(order.order_date).toLocaleDateString()}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={styles.orderTotal}>${order.total_amount?.toLocaleString() || '0'}</div>
                          <span style={mobileStatusBadge(order.status)}>{order.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 style={styles.sectionSubTitleBold}>Quotations</h4>
                {erp_history.quotations.length === 0 ? (
                  <p style={styles.emptyText}>No quotations.</p>
                ) : (
                  <div style={styles.cardStack}>
                    {erp_history.quotations.map(quote => (
                      <div key={quote.id} style={styles.orderRow}>
                        <div>
                          <div style={styles.orderNum}>{quote.quotation_number}</div>
                          <div style={styles.orderDate}>{new Date(quote.quotation_date).toLocaleDateString()}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={styles.orderTotal}>${quote.total_amount?.toLocaleString() || '0'}</div>
                          <span style={mobileStatusBadge(quote.status)}>{quote.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* CRM Activities Section */}
        <div>
          <button style={sectionHeaderStyle(openSections.crm)} onClick={() => toggleSection('crm')}>
            <span>🔥 CRM Activities</span>
            <span>{openSections.crm ? '▼' : '▶'}</span>
          </button>
          {openSections.crm && (
            <div style={styles.sectionBody}>
              
              <div>
                <div style={styles.ticketHeaderRow}>
                  <h4 style={{ margin: 0, color: '#475569', fontSize: '0.85rem', fontWeight: 700 }}>Support Tickets</h4>
                  <Button
                    variant="primary"
                    onClick={() => navigate('/tickets/new', {
                      state: {
                        subscription_id: profile.id,
                        subscription_name: profile.display_name
                      }
                    })}
                    style={styles.ticketBtn}
                  >
                    + Create Ticket
                  </Button>
                </div>

                {crm_activities.tickets.length === 0 ? (
                  <p style={styles.emptyText}>No tickets.</p>
                ) : (
                  <div style={styles.cardStackDense}>
                    {/* Ticket summary counters (mobile responsive 2x2 grid) */}
                    {(() => {
                      const openCount = crm_activities.tickets.filter(t => t.status === 'open').length;
                      const inProgressCount = crm_activities.tickets.filter(t => t.status === 'in_progress').length;
                      const resolvedCount = crm_activities.tickets.filter(t => t.status === 'resolved').length;
                      const closedCount = crm_activities.tickets.filter(t => t.status === 'closed').length;

                      return (
                        <div style={styles.ticketCounterGrid}>
                          <div style={styles.counterOpen}>
                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#d97706' }}>{openCount}</div>
                            <div style={{ fontSize: '0.7rem', color: '#78350f', fontWeight: 600 }}>Open</div>
                          </div>
                          <div style={styles.counterProgress}>
                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#2563eb' }}>{inProgressCount}</div>
                            <div style={{ fontSize: '0.7rem', color: '#1e40af', fontWeight: 600 }}>In Progress</div>
                          </div>
                          <div style={styles.counterResolved}>
                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#16a34a' }}>{resolvedCount}</div>
                            <div style={{ fontSize: '0.7rem', color: '#166534', fontWeight: 600 }}>Resolved</div>
                          </div>
                          <div style={styles.counterClosed}>
                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#475569' }}>{closedCount}</div>
                            <div style={{ fontSize: '0.7rem', color: '#334155', fontWeight: 600 }}>Closed</div>
                          </div>
                        </div>
                      );
                    })()}

                    {crm_activities.tickets.map(ticket => (
                      <div key={ticket.id} style={styles.ticketItem}>
                        <div style={{ flex: 1 }}>
                          <div style={styles.ticketTitle}>{ticket.title}</div>
                          <div style={styles.ticketDesc}>{ticket.description || 'No description.'}</div>
                        </div>
                        <span style={mobileStatusBadge(ticket.status)}>
                          {ticket.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 style={styles.sectionSubTitleBold}>Enquiries</h4>
                {crm_activities.enquiries.length === 0 ? (
                  <p style={styles.emptyText}>No enquiries.</p>
                ) : (
                  <div style={styles.cardStackDense}>
                    {crm_activities.enquiries.map(enq => (
                      <div key={enq.id} style={styles.dataPairRow}>
                        <div style={{ fontWeight: 700, color: '#334155' }}>{enq.enquiry_number}</div>
                        <div style={{ color: '#64748b' }}>{new Date(enq.enquiry_date).toLocaleDateString()}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 style={styles.sectionSubTitleBold}>Leads</h4>
                {crm_activities.leads.length === 0 ? (
                  <p style={styles.emptyText}>No leads.</p>
                ) : (
                  <div style={styles.cardStackDense}>
                    {crm_activities.leads.map(lead => (
                      <div key={lead.id} style={styles.dataPairRow}>
                        <div style={{ fontWeight: 700, color: '#334155' }}>{lead.title}</div>
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569' }}>{lead.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Communication Logs Section */}
        <div>
          <button style={sectionHeaderStyle(openSections.logs)} onClick={() => toggleSection('logs')}>
            <span>💬 Communication Logs ({communication_logs.length})</span>
            <span>{openSections.logs ? '▼' : '▶'}</span>
          </button>
          {openSections.logs && (
            <div style={{ padding: '1rem', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderTop: 'none', borderRadius: '0 0 12px 12px' }}>
              {communication_logs.length === 0 ? (
                <p style={styles.emptyText}>No logs recorded.</p>
              ) : (
                <div style={styles.cardStack}>
                  {communication_logs.map(log => (
                    <div key={log.id} style={styles.logCard}>
                      <div style={styles.logHeader}>
                        <span style={{ fontWeight: 700, color: '#334155' }}>{getLogIcon(log.type)} {log.type}</span>
                        <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{new Date(log.created_at).toLocaleString()}</span>
                      </div>
                      <div style={styles.logBody}>{log.message}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Modal for setting credentials */}
      {selectedPerson && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalBox}>
            <div style={styles.modalHeader}>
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
                  {isSubmitting ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
