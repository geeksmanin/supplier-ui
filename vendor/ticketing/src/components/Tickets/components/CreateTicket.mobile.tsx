import React from 'react';
import { motion } from 'framer-motion';
import { Select, ImageUpload } from '@geeksman/core-ui';

interface CreateTicketMobileProps {
  showCreateDrawer: boolean;
  setShowCreateDrawer: (show: boolean) => void;
  createCustomerId: string;
  setCreateCustomerId: (id: string) => void;
  createTitle: string;
  setCreateTitle: (title: string) => void;
  createDescription: string;
  setCreateDescription: (desc: string) => void;
  createReferenceType: string;
  setCreateReferenceType: (type: string) => void;
  createReferenceId: string;
  setCreateReferenceId: (id: string) => void;
  createSubscriptionId: string;
  setCreateSubscriptionId: (id: string) => void;
  subscriptions: any[];
  createImages: string[];
  setCreateImages: (urls: string[]) => void;
  organisations: any[];
  setOrganisations: React.Dispatch<React.SetStateAction<any[]>>;
  references: any[];
  orderLines: any[];
  loadingLines: boolean;
  selectedProducts: string[];
  handleProductToggle: (productId: string) => void;
  handleCreateTicket: (e: React.FormEvent) => Promise<void>;
  isCustomerUser?: boolean;
  createTicketType?: string;
  setCreateTicketType?: (val: string) => void;
}

export const CreateTicketMobile: React.FC<CreateTicketMobileProps> = ({
  showCreateDrawer,
  setShowCreateDrawer,
  createCustomerId,
  setCreateCustomerId,
  createTitle,
  setCreateTitle,
  createDescription,
  setCreateDescription,
  createReferenceType,
  setCreateReferenceType,
  createReferenceId,
  setCreateReferenceId,
  createSubscriptionId,
  setCreateSubscriptionId,
  subscriptions,
  createImages,
  setCreateImages,
  organisations,
  setOrganisations,
  references,
  orderLines,
  loadingLines,
  selectedProducts,
  handleProductToggle,
  handleCreateTicket,
  isCustomerUser,
  createTicketType,
  setCreateTicketType,
}) => {
  if (!showCreateDrawer) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.3)',
      backdropFilter: 'blur(8px)',
      zIndex: 19000,
      display: 'flex',
      alignItems: 'flex-end'
    }}>
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'tween', duration: 0.25 }}
        style={{
          width: '100%',
          maxHeight: '90vh',
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          textAlign: 'left'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#1f2937' }}>Create Ticket</h3>
          <button
            onClick={() => setShowCreateDrawer(false)}
            style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748b' }}
          >
            ×
          </button>
        </div>

        <form onSubmit={async (e) => {
          await handleCreateTicket(e);
          setShowCreateDrawer(false);
        }} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.85rem', overflowY: 'auto', paddingBottom: '2rem' }}>
          {!isCustomerUser && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
                Customer *
              </label>
              <Select
                value={createCustomerId}
                onChange={val => setCreateCustomerId(String(val))}
                placeholder="Search Organisation..."
                options={organisations.map(o => ({ value: String(o.id), label: `${o.name} (${o.code || ''})` }))}
                async={{
                  url: '/contacts/organisations',
                  searchParam: 'search',
                  debounceMs: 400,
                  transform: (data: any) => {
                    const list = data?.data || [];
                    setOrganisations(prev => {
                      const next = [...prev];
                      list.forEach((org: any) => {
                        if (!next.some(o => String(o.id) === String(org.id))) {
                          next.push(org);
                        }
                      });
                      return next;
                    });
                    return list.map((org: any) => ({
                      value: String(org.id),
                      label: `${org.name} (${org.code || ''})`
                    }));
                  }
                }}
              />
              {createCustomerId && (() => {
                const selectedOrg = organisations.find(o => String(o.id) === createCustomerId);
                if (!selectedOrg || (!selectedOrg.primary_contact_name && !selectedOrg.primary_contact_email)) return null;
                return (
                  <div style={{
                    marginTop: '0.5rem',
                    padding: '0.625rem 0.875rem',
                    borderRadius: '6px',
                    border: '1px dashed #cbd5e1',
                    backgroundColor: '#f8fafc',
                    fontSize: '0.8rem',
                    color: '#475569'
                  }}>
                    <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Primary Customer Contact:</div>
                    {selectedOrg.primary_contact_name && <div>Name: {selectedOrg.primary_contact_name}</div>}
                    {selectedOrg.primary_contact_email && <div>Email: {selectedOrg.primary_contact_email}</div>}
                    {selectedOrg.primary_contact_phone && <div>Phone: {selectedOrg.primary_contact_phone}</div>}
                  </div>
                );
              })()}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
              Title *
            </label>
            <input
              type="text"
              required
              value={createTitle}
              onChange={e => setCreateTitle(e.target.value)}
              placeholder="e.g. Broken screen, billing issue..."
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '0.85rem',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
              Description *
            </label>
            <textarea
              required
              rows={3}
              value={createDescription}
              onChange={e => setCreateDescription(e.target.value)}
              placeholder="Details about the issue..."
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '0.85rem',
                outline: 'none',
                resize: 'vertical',
                boxSizing: 'border-box',
                fontFamily: 'inherit'
              }}
            />
          </div>

          {setCreateTicketType && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
                Ticket Type
              </label>
              <Select
                value={createTicketType || ''}
                onChange={val => setCreateTicketType(val as string)}
                options={[
                  { value: '', label: 'General / Auto' },
                  { value: 'support_chat', label: 'Support Chat' },
                  { value: 'purchase_order', label: 'Purchase Order' },
                  { value: 'order_chat', label: 'Sales Order' },
                  { value: 'enquiry', label: 'Enquiry' }
                ]}
                style={{ fontSize: '0.85rem' }}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
              Reference Type
            </label>
            <Select
              value={createReferenceType}
              onChange={val => {
                setCreateReferenceType(val as string);
                setCreateReferenceId('');
              }}
              options={[
                { value: '', label: 'General (No Document)' },
                { value: 'purchase_order', label: 'Purchase Order' },
                { value: 'order', label: 'Sales Order' },
                { value: 'invoice', label: 'Sales Invoice' },
                { value: 'enquiry', label: 'Sales Enquiry' },
                { value: 'subscription', label: 'Subscription Plan' }
              ]}
              style={{ fontSize: '0.85rem' }}
            />
          </div>

          {createReferenceType && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
                Select {createReferenceType === 'purchase_order' ? 'Purchase Order' : createReferenceType === 'order' ? 'Sales Order' : createReferenceType === 'invoice' ? 'Sales Invoice' : createReferenceType === 'enquiry' ? 'Sales Enquiry' : 'Subscription Plan'} *
              </label>
              <Select
                value={createReferenceId}
                onChange={val => setCreateReferenceId(val as string)}
                options={[
                  { value: '', label: `Choose ${createReferenceType === 'order' ? 'Order' : createReferenceType === 'invoice' ? 'Invoice' : createReferenceType === 'enquiry' ? 'Enquiry' : 'Subscription'}` },
                  ...references
                    .filter((ref: any) => ref.type === createReferenceType)
                    .map((ref: any) => ({ value: String(ref.id), label: ref.number }))
                ]}
                style={{ fontSize: '0.85rem' }}
              />
            </div>
          )}

          {/* Dynamic Products Checklist (Orders only) */}
          {createReferenceType === 'order' && createReferenceId && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
                Affected Products
              </label>
              {loadingLines ? (
                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>Loading products...</div>
              ) : orderLines.length === 0 ? (
                <div style={{ fontSize: '0.8rem', color: '#ef4444' }}>No products found.</div>
              ) : (
                <div style={{
                  maxHeight: '120px',
                  overflowY: 'auto',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '0.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                  backgroundColor: '#f8fafc'
                }}>
                  {orderLines.map(line => (
                    <label key={line.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', cursor: 'pointer', color: '#374151' }}>
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(line.product_id)}
                        onChange={() => handleProductToggle(line.product_id)}
                        style={{ cursor: 'pointer' }}
                      />
                      <span>{line.product_name_snapshot} ({line.sku})</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          <div>
            <ImageUpload
              folder="tickets"
              label="Attachments (Optional)"
              value={createImages}
              onChange={urls => setCreateImages(urls)}
              multiple={true}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setShowCreateDrawer(false)}
              style={{
                flex: 1,
                padding: '0.65rem',
                border: '1px solid #cbd5e1',
                borderRadius: '10px',
                backgroundColor: '#ffffff',
                color: '#475569',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                flex: 1,
                padding: '0.65rem',
                border: 'none',
                borderRadius: '10px',
                backgroundColor: '#10b981',
                color: '#ffffff',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Save Ticket
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
