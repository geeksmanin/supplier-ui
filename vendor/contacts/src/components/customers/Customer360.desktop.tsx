import React from 'react';
import { ArrowLeft, RefreshCw, Key, Edit } from 'lucide-react';
import { CustomerProfileData, Customer360TabId } from './useCustomer360View';
import { Customer360TabsDesktop } from './Customer360Tabs.desktop';
import { styles, statusBadgeStyle } from './Customer360.desktop.styles';

interface Props {
  data: CustomerProfileData;
  activeTab: Customer360TabId;
  setActiveTab: (tab: Customer360TabId) => void;
  erpHistory: any;
  crmActivities: any;
  commLogs: any[];
  getTableState: (key: string) => any;
  canSetupProfileLogin: boolean;
  openPortalLoginForEntity: (entity: any, fallbackName?: string) => void;
  onRefresh: () => void;
  onBack: () => void;
  onNavigateEdit: (profileId: string) => void;
  onCreateTicket: (profileId: string, displayName: string) => void;
}

const TABS: Array<{ id: Customer360TabId; label: string }> = [
  { id: 'summary', label: 'Summary' },
  { id: 'addresses', label: 'Addresses' },
  { id: 'documents', label: 'Document Attachments' },
  { id: 'organisations', label: 'Linked Organisations' },
  { id: 'orders', label: 'Sales Orders' },
  { id: 'quotes', label: 'Quotations' },
  { id: 'crm', label: 'CRM Activities' },
  { id: 'logs', label: 'Communication Logs' },
];

export const Customer360Desktop: React.FC<Props> = ({
  data,
  activeTab,
  setActiveTab,
  erpHistory,
  crmActivities,
  commLogs,
  getTableState,
  canSetupProfileLogin,
  openPortalLoginForEntity,
  onRefresh,
  onBack,
  onNavigateEdit,
  onCreateTicket,
}) => {
  const { profile } = data;
  const linkedOrgs: any[] = data.linked_organisations || (profile as any).linked_organisations || [];
  const orders = erpHistory?.orders || [];
  const quotations = erpHistory?.quotations || [];
  const leads = crmActivities?.leads || [];
  const enquiries = crmActivities?.enquiries || [];
  const tickets = crmActivities?.tickets || [];
  const tasks = crmActivities?.tasks || [];

  return (
    <div>
      <div style={styles.workspaceHeader}>
        <div style={styles.headerLeft}>
          <button onClick={onBack} style={styles.backBtn} title="Back to Directory">
            <ArrowLeft size={16} />
          </button>
          <div>
            <div style={styles.breadcrumb}>
              <span>Dashboard</span> &gt; <span>Customers</span> &gt;{' '}
              <span style={styles.breadcrumbCurrent}>{profile.display_name}</span>
            </div>
            <div style={styles.titleRow}>
              <h2 style={styles.workspaceTitle}>{profile.display_name}</h2>
              <span style={statusBadgeStyle(profile.status)}>{profile.status}</span>
              <span style={styles.typeBadge}>{profile.customer_type || 'B2B'}</span>
            </div>
          </div>
        </div>

        <div style={styles.headerActions}>
          <button onClick={() => onNavigateEdit(profile.id)} style={styles.editBtn}>
            <Edit size={16} /> <span>Edit Customer</span>
          </button>
          {canSetupProfileLogin && (
            <button
              style={styles.secondaryBtn}
              data-testid="customer360-setup-login-btn"
              onClick={() => openPortalLoginForEntity(profile, profile.display_name)}
            >
              <Key size={16} /> <span>Setup Portal Login</span>
            </button>
          )}
          <button onClick={onRefresh} style={styles.secondaryBtn}>
            <RefreshCw size={16} /> <span>Refresh</span>
          </button>
        </div>
      </div>

      <div style={styles.tabsContainer}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...styles.tabBtn,
              borderBottom: activeTab === tab.id ? '2px solid var(--color-primary, royalblue)' : '2px solid transparent',
              color: activeTab === tab.id ? 'var(--color-primary, royalblue)' : 'var(--color-text-secondary, gray)',
              fontWeight: activeTab === tab.id ? 700 : 500,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={styles.tabWorkspaceBody}>
        {activeTab === 'summary' ? (
          <div style={styles.grid2Col}>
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
                <div>
                  <label style={styles.gridLabel}>Customer Since</label>
                  <span style={styles.gridValue}>
                    {profile.customer_profile?.customer_since
                      ? new Date(profile.customer_profile.customer_since).toLocaleDateString()
                      : 'N/A'}
                  </span>
                </div>
                {linkedOrgs.length > 0 ? (
                  <div>
                    <label style={styles.gridLabel}>Organisations</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.25rem' }}>
                      {linkedOrgs.map((org: any) => {
                        const orgId = org.id || org.organisation_id;
                        const orgName = org.name || org.organisation_name || 'Organisation';
                        return (
                          <span key={orgId || orgName} style={styles.primaryPill}>
                            {orgId ? <a href={`/#/contacts-organisations/${orgId}/360`}>{orgName}</a> : orgName}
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
                          <a href={`/#/contacts-organisations/${profile.organisation.id}/360`}>{profile.organisation.name}</a>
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

            <div style={styles.infoCard}>
              <h4 style={styles.cardHeaderTitle}>Activity Summary</h4>
              <div style={styles.activityGrid}>
                <div style={styles.activityCardBlue}><div style={styles.statNumBlue}>{orders.length}</div><div style={styles.statLabel}>Total Orders</div></div>
                <div style={styles.activityCardPurple}><div style={styles.statNumPurple}>{tickets.length}</div><div style={styles.statLabel}>Support Tickets</div></div>
                <div style={styles.activityCardAmber}><div style={styles.statNumAmber}>{leads.length}</div><div style={styles.statLabel}>Total Leads</div></div>
                <div style={styles.activityCardEmerald}><div style={styles.statNumEmerald}>{enquiries.length}</div><div style={styles.statLabel}>Enquiries</div></div>
              </div>
            </div>
          </div>
        ) : (
          <Customer360TabsDesktop
            activeTab={activeTab}
            data={data}
            linkedOrgs={linkedOrgs}
            orders={orders}
            quotations={quotations}
            tickets={tickets}
            enquiries={enquiries}
            leads={leads}
            tasks={tasks}
            communicationLogs={commLogs}
            getTableState={getTableState}
            onCreateTicket={onCreateTicket}
          />
        )}
      </div>
    </div>
  );
};
