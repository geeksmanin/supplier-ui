import React from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@geeksman/core-ui';
import { CustomerProfileData } from './useCustomer360View';
import { Customer360TicketSummary } from './Customer360TicketSummary';
import { resolveContactLoginIdentifiers } from '../../utils/portalCredentials';
import { styles, sectionHeaderStyle, mobileStatusBadge } from './Customer360.mobile.styles';

interface Props {
  data: CustomerProfileData;
  openSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
  erpHistory: any;
  crmActivities: any;
  commLogs: any[];
  canSetupProfileLogin: boolean;
  openPortalLoginForEntity: (entity: any, fallbackName?: string) => void;
  onRefresh: () => void;
  onBack: () => void;
  onCreateTicket: (profileId: string, displayName: string) => void;
}

export const Customer360Mobile: React.FC<Props> = ({
  data,
  openSections,
  toggleSection,
  erpHistory,
  crmActivities,
  commLogs,
  canSetupProfileLogin,
  openPortalLoginForEntity,
  onRefresh,
  onBack,
  onCreateTicket,
}) => {
  const { profile, contact_persons, addresses } = data;
  const linkedOrgs: any[] = data.linked_organisations || (profile as any).linked_organisations || [];
  const erp_history = { orders: erpHistory?.orders || [], quotations: erpHistory?.quotations || [] };
  const crm_activities = {
    leads: crmActivities?.leads || [],
    enquiries: crmActivities?.enquiries || [],
    tickets: crmActivities?.tickets || [],
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerCard}>
        <div style={styles.avatarRow}>
          <div style={styles.avatarCircle}>
            {profile.photo ? (
              <img src={profile.photo} alt="Profile" style={styles.avatarImg} />
            ) : (
              <span style={{ fontSize: '1.5rem' }}>Profile</span>
            )}
          </div>
          <div>
            <h1 style={styles.title}>{profile.display_name}</h1>
            <div style={styles.badgeRow}>
              <span style={mobileStatusBadge(profile.status)}>{profile.status}</span>
              <span style={styles.typeBadge}>{profile.customer_type || 'B2B'}</span>
            </div>
          </div>
        </div>

        <div style={styles.infoList}>
          <div><strong>Code:</strong> {profile.code}</div>
          {linkedOrgs.length > 0 ? (
            <div><strong>Orgs:</strong> {linkedOrgs.map((o: any) => o.name || o.organisation_name || 'Organisation').join(', ')}</div>
          ) : (
            profile.organisation && <div><strong>Org:</strong> {profile.organisation.name}</div>
          )}
          <div><strong>Email:</strong> {profile.email || '-'}</div>
          <div><strong>Phone:</strong> {profile.phone || profile.mobile || '-'}</div>
        </div>

        {canSetupProfileLogin && (
          <Button
            variant="secondary"
            style={styles.credBtn}
            data-testid="customer360-setup-login-btn"
            onClick={() => openPortalLoginForEntity(profile, profile.display_name)}
          >
            Setup Portal Login
          </Button>
        )}

        <div style={styles.headerBtnRow}>
          <Button variant="secondary" style={styles.headerHalfBtn} onClick={onRefresh}>Refresh</Button>
          <Button variant="primary" style={styles.headerHalfBtn} onClick={onBack}>Back</Button>
        </div>
      </div>

      <div style={styles.sectionsContainer}>
        <div>
          <button style={sectionHeaderStyle(openSections.profile)} onClick={() => toggleSection('profile')}>
            <span>Profile &amp; Branches</span>
            {openSections.profile ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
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
                    {contact_persons.map((person) => {
                      const canLogin = resolveContactLoginIdentifiers(person).hasIdentifier;
                      return (
                        <div key={person.id} style={styles.personCard}>
                          <div style={styles.personName}>
                            {person.first_name} {person.last_name || ''} {person.is_primary && '(Primary)'}
                          </div>
                          <div style={styles.personDetails}>
                            {person.designation && <div>{person.designation}</div>}
                            {person.email && <div>{person.email}</div>}
                            {(person.phone || person.mobile) && <div>{person.phone || person.mobile}</div>}
                          </div>
                          {canLogin && (
                            <button
                              type="button"
                              onClick={() => openPortalLoginForEntity(person)}
                              style={styles.personLoginBtn}
                            >
                              Setup Portal Login
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <h4 style={styles.sectionSubTitle}>Addresses</h4>
                {addresses.length === 0 ? (
                  <p style={styles.emptyText}>No addresses.</p>
                ) : (
                  <div style={styles.cardStack}>
                    {addresses.map((addr) => (
                      <div key={addr.id} style={styles.addressCard}>
                        <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{addr.label || 'Branch Office'} ({addr.type})</div>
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

        <div>
          <button style={sectionHeaderStyle(openSections.erp)} onClick={() => toggleSection('erp')}>
            <span>ERP Order History ({erp_history.orders.length})</span>
            {openSections.erp ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {openSections.erp && (
            <div style={styles.sectionBody}>
              <div>
                <h4 style={styles.sectionSubTitleBold}>Orders</h4>
                {erp_history.orders.length === 0 ? (
                  <p style={styles.emptyText}>No orders.</p>
                ) : (
                  <div style={styles.cardStack}>
                    {erp_history.orders.map((order: any) => (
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
                    {erp_history.quotations.map((quote: any) => (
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

        <div>
          <button style={sectionHeaderStyle(openSections.crm)} onClick={() => toggleSection('crm')}>
            <span>CRM Activities</span>
            {openSections.crm ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {openSections.crm && (
            <div style={styles.sectionBody}>
              <div>
                <div style={styles.ticketHeaderRow}>
                  <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700 }}>Support Tickets</h4>
                  <Button variant="primary" onClick={() => onCreateTicket(profile.id, profile.display_name)} style={styles.ticketBtn}>
                    + Create Ticket
                  </Button>
                </div>
                {crm_activities.tickets.length === 0 ? (
                  <p style={styles.emptyText}>No tickets.</p>
                ) : (
                  <div style={styles.cardStackDense}>
                    <Customer360TicketSummary tickets={crm_activities.tickets} isMobile={true} />
                    {crm_activities.tickets.map((ticket: any) => (
                      <div key={ticket.id} style={styles.ticketItem}>
                        <div style={{ flex: 1 }}>
                          <div style={styles.ticketTitle}>{ticket.title}</div>
                          <div style={styles.ticketDesc}>{ticket.description || 'No description.'}</div>
                        </div>
                        <span style={mobileStatusBadge(ticket.status)}>{ticket.status}</span>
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
                    {crm_activities.enquiries.map((enq: any) => (
                      <div key={enq.id} style={styles.dataPairRow}>
                        <div style={{ fontWeight: 700 }}>{enq.enquiry_number}</div>
                        <div>{new Date(enq.enquiry_date).toLocaleDateString()}</div>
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
                    {crm_activities.leads.map((lead: any) => (
                      <div key={lead.id} style={styles.dataPairRow}>
                        <div style={{ fontWeight: 700 }}>{lead.title}</div>
                        <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>{lead.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div>
          <button style={sectionHeaderStyle(openSections.logs)} onClick={() => toggleSection('logs')}>
            <span>Communication Logs ({commLogs.length})</span>
            {openSections.logs ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {openSections.logs && (
            <div style={styles.sectionBody}>
              {commLogs.length === 0 ? (
                <p style={styles.emptyText}>No logs recorded.</p>
              ) : (
                <div style={styles.cardStack}>
                  {commLogs.map((log: any) => (
                    <div key={log.id} style={styles.logCard}>
                      <div style={styles.logHeader}>
                        <span style={{ fontWeight: 700 }}>{log.type}</span>
                        <span style={{ fontSize: '0.7rem' }}>{new Date(log.created_at).toLocaleString()}</span>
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
    </div>
  );
};
