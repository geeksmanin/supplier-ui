import React from 'react';
import { DataTable } from '@geeksman/core-ui';
import { Plus } from 'lucide-react';
import { CustomerProfileData, Customer360TabId, Customer360TableControls } from './useCustomer360View';
import { Customer360TicketSummary } from './Customer360TicketSummary';
import { styles, statusBadgeStyle } from './Customer360.desktop.styles';

interface Customer360TabsProps {
  activeTab: Customer360TabId;
  data: CustomerProfileData;
  linkedOrgs: any[];
  orders: any[];
  quotations: any[];
  tickets: any[];
  enquiries: any[];
  leads: any[];
  tasks: any[];
  communicationLogs: any[];
  getTableState: (key: string) => Customer360TableControls;
  onCreateTicket: (profileId: string, displayName: string) => void;
}

const getPaginated = (items: any[], ctrl: Customer360TableControls, searchKeys: string[]) => {
  if (!Array.isArray(items)) return { items: [], total: 0 };
  const lower = ctrl.searchVal.trim().toLowerCase();
  const filtered = lower
    ? items.filter((item) => searchKeys.some((k) => item?.[k] && String(item[k]).toLowerCase().includes(lower)))
    : items;
  const start = (ctrl.currentPage - 1) * ctrl.pageSize;
  return { items: filtered.slice(start, start + ctrl.pageSize), total: filtered.length };
};

const getLogIcon = (type: string) => {
  const lower = type?.toLowerCase();
  if (lower === 'email') return 'Email';
  if (lower === 'call') return 'Call';
  if (lower === 'sms') return 'SMS';
  return 'Note';
};

const resolveDocHref = (d: any) => {
  const raw = d.file_url || d.url || d.file_path || d.filepath || d.path || d.link || d.document_url || d.document_path || d.src;
  if (raw && typeof raw === 'string' && raw.trim() !== '') {
    const trimmed = raw.trim();
    return trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')
      ? trimmed
      : `/api/media/general/${trimmed}`;
  }
  if (d.file_id || d.id || d.media_id) {
    return `/api/media/general/${d.file_id || d.id || d.media_id}`;
  }
  return '';
};

export const Customer360TabsDesktop: React.FC<Customer360TabsProps> = ({
  activeTab,
  data,
  linkedOrgs,
  orders,
  quotations,
  tickets,
  enquiries,
  leads,
  tasks,
  communicationLogs,
  getTableState,
  onCreateTicket,
}) => {
  const { profile, addresses } = data;
  const noop = () => {};

  if (activeTab === 'addresses') {
    const ctrl = getTableState('addresses');
    const paginated = getPaginated(addresses, ctrl, ['label', 'type', 'attention', 'address_line1', 'city', 'state', 'postal_code', 'country']);
    return (
      <div style={styles.infoCard}>
        <h4 style={styles.cardHeaderTitle}>Addresses</h4>
        <DataTable
          columns={[
            { key: 'label', label: 'Label' },
            { key: 'type', label: 'Type' },
            { key: 'attention', label: 'Attention' },
            { key: 'address_line1', label: 'Address Line 1' },
            { key: 'city', label: 'City' },
            { key: 'state', label: 'State' },
            { key: 'postal_code', label: 'Postal Code' },
            { key: 'country', label: 'Country' },
          ]}
          data={paginated.items}
          {...ctrl}
          totalItems={paginated.total}
          loading={false}
          onRefresh={noop}
          onRowClick={noop}
        />
      </div>
    );
  }

  if (activeTab === 'documents') {
    const docs = profile.documents || profile.document_attachments || [];
    const ctrl = getTableState('documents');
    const paginated = getPaginated(docs, ctrl, ['document_type', 'type', 'name', 'file_name']);
    return (
      <div style={styles.infoCard}>
        <h4 style={styles.cardHeaderTitle}>Document Attachments</h4>
        <DataTable
          columns={[
            { key: 'document_type', label: 'Document Type', render: (v: string, r: any) => v || r.type || 'Document' },
            { key: 'name', label: 'Document Name', render: (v: string, r: any) => v || r.file_name || 'Attachment' },
            {
              key: 'file_url',
              label: 'Action / Download',
              render: (_: any, d: any) => {
                const href = resolveDocHref(d);
                return href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" style={styles.downloadLink}>
                    Open / Download File
                  </a>
                ) : (
                  <span style={styles.noFileText}>No file link available</span>
                );
              },
            },
          ]}
          data={paginated.items}
          {...ctrl}
          totalItems={paginated.total}
          loading={false}
          onRefresh={noop}
          onRowClick={noop}
        />
      </div>
    );
  }

  if (activeTab === 'organisations') {
    const orgList = linkedOrgs.length > 0 ? linkedOrgs : profile.organisations || (profile.organisation ? [profile.organisation] : []);
    const ctrl = getTableState('organisations');
    const paginated = getPaginated(orgList, ctrl, ['name', 'organisation_name', 'designation', 'department']);
    return (
      <div style={styles.infoCard}>
        <h4 style={styles.cardHeaderTitle}>Linked Organisations</h4>
        <DataTable
          columns={[
            {
              key: 'name',
              label: 'Organisation Name',
              render: (_: any, org: any) => {
                const orgId = org.id || org.organisation_id;
                const orgName = org.name || org.organisation_name || 'Organisation';
                return orgId ? <a href={`/#/contacts-organisations/${orgId}/360`}>{orgName}</a> : <span>{orgName}</span>;
              },
            },
            { key: 'designation', label: 'Designation', render: (v: string, r: any) => v || r.ContactPersonDesignation || 'Key Contact' },
            { key: 'department', label: 'Department', render: (v: string) => v || 'General' },
            {
              key: 'is_primary',
              label: 'Primary',
              render: (v: boolean) => <span style={v ? styles.primaryPill : styles.secondaryPill}>{v ? 'Primary' : 'Secondary'}</span>,
            },
          ]}
          data={paginated.items}
          {...ctrl}
          totalItems={paginated.total}
          loading={false}
          onRefresh={noop}
          onRowClick={noop}
        />
      </div>
    );
  }

  if (activeTab === 'orders' || activeTab === 'quotes') {
    const isOrder = activeTab === 'orders';
    const ctrl = getTableState(activeTab);
    const items = isOrder ? orders : quotations;
    const numKey = isOrder ? 'order_number' : 'quotation_number';
    const dateKey = isOrder ? 'order_date' : 'quotation_date';
    const paginated = getPaginated(items, ctrl, [numKey, 'status']);
    return (
      <div style={styles.infoCard}>
        <h4 style={styles.cardHeaderTitle}>{isOrder ? 'Sales Orders' : 'Quotations'}</h4>
        <DataTable
          columns={[
            { key: numKey, label: isOrder ? 'Order Number' : 'Quote Number', sortable: true },
            { key: dateKey, label: 'Date', render: (v: string) => (v ? new Date(v).toLocaleDateString() : '-') },
            { key: 'total_amount', label: 'Total Amount', render: (v: number) => `$${v?.toLocaleString() || '0'}` },
            { key: 'status', label: 'Status', render: (v: string) => <span style={statusBadgeStyle(v)}>{v}</span> },
          ]}
          data={paginated.items}
          {...ctrl}
          totalItems={paginated.total}
          loading={false}
          onRefresh={noop}
          onRowClick={noop}
        />
      </div>
    );
  }

  if (activeTab === 'crm') {
    const tCtrl = getTableState('tickets');
    const eCtrl = getTableState('enquiries');
    const lCtrl = getTableState('leads');
    const kCtrl = getTableState('tasks');
    const pTickets = getPaginated(tickets, tCtrl, ['title', 'description', 'status']);
    const pEnquiries = getPaginated(enquiries, eCtrl, ['enquiry_number', 'status']);
    const pLeads = getPaginated(leads, lCtrl, ['title', 'status']);
    const pTasks = getPaginated(tasks, kCtrl, ['title', 'status']);

    return (
      <div style={styles.columnStack}>
        <div style={styles.infoCard}>
          <div style={styles.cardHeaderRow}>
            <h4 style={styles.cardHeaderTitleNoMargin}>Support Tickets</h4>
            <button onClick={() => onCreateTicket(profile.id, profile.display_name)} style={styles.actionSmallBtn}>
              <Plus size={14} /> Create Ticket
            </button>
          </div>
          <Customer360TicketSummary tickets={tickets} />
          <DataTable
            columns={[
              { key: 'title', label: 'Title' },
              { key: 'description', label: 'Description' },
              { key: 'status', label: 'Status', render: (v: string) => <span style={statusBadgeStyle(v)}>{v}</span> },
            ]}
            data={pTickets.items}
            {...tCtrl}
            totalItems={pTickets.total}
            loading={false}
            onRefresh={noop}
            onRowClick={noop}
          />
        </div>

        <div style={styles.infoCard}>
          <h4 style={styles.cardHeaderTitle}>Sales Enquiries</h4>
          <DataTable
            columns={[
              { key: 'enquiry_number', label: 'Enquiry Number' },
              { key: 'enquiry_date', label: 'Date', render: (v: string) => new Date(v).toLocaleDateString() },
              { key: 'status', label: 'Status', render: (v: string) => <span style={statusBadgeStyle(v)}>{v}</span> },
            ]}
            data={pEnquiries.items}
            {...eCtrl}
            totalItems={pEnquiries.total}
            loading={false}
            onRefresh={noop}
            onRowClick={noop}
          />
        </div>

        <div style={styles.grid2Col}>
          <div style={styles.infoCard}>
            <h4 style={styles.cardHeaderTitle}>CRM Leads</h4>
            <DataTable
              columns={[
                { key: 'title', label: 'Title' },
                { key: 'status', label: 'Status', render: (v: string) => <span style={statusBadgeStyle(v)}>{v}</span> },
              ]}
              data={pLeads.items}
              {...lCtrl}
              totalItems={pLeads.total}
              loading={false}
              onRefresh={noop}
              onRowClick={noop}
            />
          </div>
          <div style={styles.infoCard}>
            <h4 style={styles.cardHeaderTitle}>Tasks</h4>
            <DataTable
              columns={[
                { key: 'title', label: 'Title' },
                { key: 'due_date', label: 'Due Date', render: (v: string) => (v ? new Date(v).toLocaleDateString() : '-') },
                { key: 'status', label: 'Status', render: (v: string) => <span style={statusBadgeStyle(v)}>{v}</span> },
              ]}
              data={pTasks.items}
              {...kCtrl}
              totalItems={pTasks.total}
              loading={false}
              onRefresh={noop}
              onRowClick={noop}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.infoCard}>
      <h4 style={styles.cardHeaderTitle}>Communication Timeline</h4>
      {communicationLogs.length === 0 ? (
        <p style={styles.emptyListText}>No communication logs recorded.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {communicationLogs.map((log) => (
            <div key={log.id} style={{ padding: '1rem', borderRadius: '10px', border: '1px solid var(--color-border, lightgrey)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{getLogIcon(log.type)} {log.type} Communication</span>
                <span style={{ fontSize: '0.75rem' }}>{new Date(log.created_at).toLocaleString()}</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.85rem' }}>{log.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
