import React from 'react';
import { X } from 'lucide-react';
import { Select, ImageUpload } from '@geeksman/core-ui';
import type { CustomerTicketFormViewProps } from './useCustomerTicketForm';

export const CustomerTicketFormMobile: React.FC<CustomerTicketFormViewProps> = ({
  selectedReferenceType,
  setSelectedReferenceType,
  selectedReferenceID,
  setSelectedReferenceID,
  references,
  loadingLines,
  orderLines,
  selectedProducts,
  subject,
  setSubject,
  priority,
  setPriority,
  description,
  setDescription,
  uploadedImages,
  setUploadedImages,
  submitting,
  onProductToggle,
  onPaste,
  onDragOver,
  onDrop,
  onFormSubmit,
  onClose,
}) => {
  const selectedRef = references.find((r) => r.id === selectedReferenceID);

  return (
    <div style={{
      width: '100%',
      backgroundColor: '#fff',
      borderTopLeftRadius: '1.5rem',
      borderTopRightRadius: '1.5rem',
      padding: '1.5rem',
      boxSizing: 'border-box',
      maxHeight: '85%',
      overflowY: 'auto',
      textAlign: 'left',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1rem',
        borderBottom: '1px solid #f1f5f9',
        paddingBottom: '0.5rem',
      }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 900, margin: 0, color: '#111827' }}>Raise a Ticket</h2>
        <button
          type="button"
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={onFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280' }}>Reference Type *</label>
          <Select
            value={selectedReferenceType}
            onChange={(val: string) => {
              setSelectedReferenceType(val as any);
              setSelectedReferenceID('');
            }}
            options={[
              { value: 'general', label: 'General (No Document)' },
              { value: 'order', label: 'Sales Order' },
              { value: 'invoice', label: 'Sales Invoice' },
              { value: 'enquiry', label: 'Sales Enquiry' },
              { value: 'subscription', label: 'Subscription Plan' },
            ]}
            placeholder="Choose Type"
          />
        </div>

        {selectedReferenceType && selectedReferenceType !== 'general' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280' }}>
              Select {selectedReferenceType === 'order' ? 'Sales Order' : selectedReferenceType === 'invoice' ? 'Sales Invoice' : selectedReferenceType === 'enquiry' ? 'Sales Enquiry' : 'Subscription Plan'} *
            </label>
            <Select
              value={selectedReferenceID}
              onChange={(val: string) => setSelectedReferenceID(val as string)}
              options={references
                .filter((ref) => ref.type === selectedReferenceType)
                .map((ref) => ({
                  value: ref.id,
                  label: ref.number,
                }))}
              placeholder={`Choose ${selectedReferenceType === 'order' ? 'Order' : selectedReferenceType === 'invoice' ? 'Invoice' : selectedReferenceType === 'enquiry' ? 'Enquiry' : 'Subscription'}`}
            />
          </div>
        )}

        {selectedRef && selectedRef.type === 'order' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280' }}>Affected Products</label>
            {loadingLines ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', padding: '0.5rem', border: '1px solid #e5e7eb', borderRadius: '0.65rem', backgroundColor: '#f9fafb' }}>
                <div style={{ height: '12px', width: '65%', borderRadius: '4px', backgroundColor: '#e5e7eb' }} />
                <div style={{ height: '12px', width: '45%', borderRadius: '4px', backgroundColor: '#e5e7eb' }} />
              </div>
            ) : orderLines.length === 0 ? (
              <div style={{ fontSize: '0.75rem', color: '#ef4444' }}>No products found.</div>
            ) : (
              <div style={{
                maxHeight: '100px',
                overflowY: 'auto',
                border: '1px solid #e5e7eb',
                borderRadius: '0.65rem',
                padding: '0.4rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
                backgroundColor: '#f9fafb',
              }}>
                {orderLines.map((line) => (
                  <label key={line.id} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedProducts.includes(line.id)}
                      onChange={() => onProductToggle(line.id)}
                    />
                    <span>{line.product_name_snapshot}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280' }}>Subject</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary..."
            style={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '0.65rem',
              padding: '0.55rem',
              color: '#111827',
              fontSize: '0.85rem',
              outline: 'none',
            }}
            required
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280' }}>Priority</label>
          <Select
            value={priority}
            onChange={(val: string) => setPriority(val as any)}
            options={[
              { value: 'LOW', label: 'Low' },
              { value: 'MEDIUM', label: 'Medium' },
              { value: 'HIGH', label: 'High' },
            ]}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280' }}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onPaste={onPaste}
            onDragOver={onDragOver}
            onDrop={onDrop}
            placeholder="Details of the problem... (paste images to attach them)"
            rows={3}
            style={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '0.65rem',
              padding: '0.55rem',
              color: '#111827',
              fontSize: '0.85rem',
              outline: 'none',
              resize: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <ImageUpload
            folder="tickets"
            label="Attachments"
            value={uploadedImages}
            onChange={(urls: string[]) => setUploadedImages(urls)}
            multiple
            maxFiles={5}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          style={{
            backgroundColor: '#0b2240',
            color: '#ffffff',
            border: 'none',
            borderRadius: '0.65rem',
            padding: '0.65rem',
            fontSize: '0.85rem',
            fontWeight: 800,
            cursor: 'pointer',
            marginTop: '0.25rem',
          }}
        >
          {submitting ? 'Submitting...' : 'Submit Support Request'}
        </button>
      </form>
    </div>
  );
};
