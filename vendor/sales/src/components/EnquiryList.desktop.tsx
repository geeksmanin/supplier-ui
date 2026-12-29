import React from 'react';
import { DataTable, Button, Input, Select } from '@geeksman/core-ui';
import { Enquiry } from './EnquiryList';

interface EnquiryListDesktopProps {
  data: Enquiry[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  onExportAll?: () => Promise<any[]>;
  onOpenCreateModal: () => void;
  organisations: any[];
  variants: any[];
  customerId: string;
  setCustomerId: (id: string) => void;
  enquiryNumber: string;
  setEnquiryNumber: (num: string) => void;
  remarks: string;
  setRemarks: (rem: string) => void;
  lines: any[];
  handleAddLine: (e: React.MouseEvent) => void;
  handleRemoveLine: (idx: number) => void;
  selectedVariantId: string;
  setSelectedVariantId: (id: string) => void;
  newQuantity: number;
  setNewQuantity: (qty: number) => void;
  newUom: string;
  setNewUom: (uom: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
}

export const EnquiryListDesktop: React.FC<EnquiryListDesktopProps> = ({
  data,
  total,
  loading,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  searchVal,
  setSearchVal,
  columnFilters,
  setColumnFilters,
  onExportAll,
  onOpenCreateModal,
  organisations,
  variants,
  customerId,
  setCustomerId,
  enquiryNumber,
  setEnquiryNumber,
  remarks,
  setRemarks,
  lines,
  handleAddLine,
  handleRemoveLine,
  selectedVariantId,
  setSelectedVariantId,
  newQuantity,
  setNewQuantity,
  newUom,
  setNewUom,
  handleSubmit,
  showModal,
  setShowModal,
  onNavigate
}: any) => {
  const columns = [
    { key: 'sno', label: 'S.No.', width: '80px', render: (_v: any, _r: any, idx: number) => (currentPage - 1) * pageSize + idx + 1 },
    { key: 'enquiry_number', label: 'Enquiry Number', sortable: true, filterType: 'text' as const, filterPlaceholder: 'Search number...' },
    {
      key: 'customer_id',
      label: 'Customer / Organisation',
      render: (val: string) => organisations.find(o => String(o.id) === val)?.name || val
    },
    { key: 'enquiry_date', label: 'Enquiry Date', render: (val: string) => val ? new Date(val).toLocaleDateString() : '-' },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Draft', value: 'DRAFT' },
        { label: 'Submitted', value: 'SUBMITTED' },
        { label: 'Converted', value: 'CONVERTED' },
        { label: 'Closed', value: 'CLOSED' },
        { label: 'Cancelled', value: 'CANCELLED' }
      ],
      render: (val: string) => (
        <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', backgroundColor: '#f1f5f9', color: '#475569', borderRadius: '4px', fontWeight: 600 }}>
          {val}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '120px',
      render: (_val: any, row: Enquiry) => (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button
            variant="secondary"
            onClick={() => onNavigate?.(`/sales-enquiries/${row.id}/edit${window.location.search}`)}
            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
          >
            Edit
          </Button>
        </div>
      )
    }
  ];

  const filterDropdowns = (
    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
      <div style={{ width: '220px' }}>
        <Select
          value={columnFilters.customer_id || ''}
          onChange={(val) => {
            const nextFilters = { ...columnFilters };
            if (val) nextFilters.customer_id = String(val);
            else delete nextFilters.customer_id;
            setColumnFilters(nextFilters);
          }}
          placeholder="Filter by Organisation..."
          options={organisations.map(o => ({ value: String(o.id), label: o.name }))}
          async={{
            url: '/contacts/organisations',
            searchParam: 'search',
            transform: (data: any) => {
              const list = data?.data || [];
              return list.map((org: any) => ({
                value: String(org.id),
                label: org.name
              }));
            }
          }}
        />
      </div>
    </div>
  );

  return (
    <div style={{ padding: '0.5rem 0', fontFamily: 'Inter, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden', padding: '1rem' }}>
        <DataTable
          columns={columns}
          data={data}
          searchVal={searchVal}
          setSearchVal={setSearchVal}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          onExportAll={onExportAll}
          loading={loading}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          filterDropdowns={filterDropdowns}
          onRowClick={(row) => onNavigate?.(`/sales-enquiries/${row.id}/edit${window.location.search}`)}
          actionButton={
            <Button onClick={onOpenCreateModal} variant="primary">
              + Create Enquiry
            </Button>
          }
        />
      </div>

      {false && showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'flex-end', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '2rem 1.75rem', width: '600px', height: '100vh', overflowY: 'auto', boxShadow: '-8px 0 32px rgba(15, 23, 42, 0.15)', borderLeft: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800 }}>Create Enquiry</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>Enquiry Number</label>
                <Input required value={enquiryNumber} onChange={(e) => setEnquiryNumber(e.target.value)} placeholder="e.g. ENQ-2026-001" />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>Customer</label>
                <Select value={customerId} onChange={(val) => setCustomerId(val as string)} options={organisations.map(o => ({ value: String(o.id), label: o.name }))} placeholder="Select Customer" />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>Remarks</label>
                <Input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Remarks / Notes" />
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', fontWeight: 700 }}>Line Items</h4>

                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <div style={{ flex: 2 }}>
                    <Select value={selectedVariantId} onChange={(val) => setSelectedVariantId(val as string)} options={variants.map(v => ({ value: String(v.id), label: v.name }))} placeholder="Product / Variant" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <Input type="number" value={newQuantity} onChange={(e) => setNewQuantity(Number(e.target.value))} placeholder="Qty" />
                  </div>
                  <Button onClick={handleAddLine} variant="secondary">Add</Button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {lines.map((l, index) => (
                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
                      <span>{variants.find(v => String(v.id) === l.variant_id)?.name} - Qty: {l.quantity}</span>
                      <button type="button" onClick={() => handleRemoveLine(index)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>Remove</button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '1.5rem' }}>
                <Button type="submit" variant="primary" style={{ width: '100%' }}>Submit Enquiry</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
