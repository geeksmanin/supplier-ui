import React from 'react';
import { Select, ImageUpload } from '@geeksman/core-ui';
import { X } from 'lucide-react';
import type { CustomerTicketFormViewProps } from './useCustomerTicketForm';

export const CustomerTicketFormDesktop: React.FC<CustomerTicketFormViewProps> = ({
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
    <div style={{ padding: '2rem', overflowY: 'auto', height: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#111827', margin: 0 }}>Raise a New Issue</h2>
        <button
          type="button"
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            transition: 'all 0.2s',
          }}
        >
          <X size={20} />
        </button>
      </div>
      <form onSubmit={onFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px' }}>
        {/* Reference Type & Specific Item Selection Row */}
        <div style={{ display: 'grid', gridTemplateColumns: selectedReferenceType && selectedReferenceType !== 'general' ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase' }}>Reference Type *</label>
            <Select
              value={selectedReferenceType}
              onChange={(val) => {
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase' }}>
                Select {selectedReferenceType === 'order' ? 'Sales Order' : selectedReferenceType === 'invoice' ? 'Sales Invoice' : selectedReferenceType === 'enquiry' ? 'Sales Enquiry' : 'Subscription Plan'} *
              </label>
              <Select
                value={selectedReferenceID}
                onChange={(val) => setSelectedReferenceID(val as string)}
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
        </div>

        {/* Dynamic Products Checklist (Orders only) */}
        {selectedRef && selectedRef.type === 'order' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase' }}>Affected Products (Select one or more)</label>
            {loadingLines ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '0.75rem', backgroundColor: '#f8fafc' }}>
                <div style={{ height: '14px', width: '60%', borderRadius: '4px', backgroundColor: '#e2e8f0' }} />
                <div style={{ height: '14px', width: '45%', borderRadius: '4px', backgroundColor: '#e2e8f0' }} />
              </div>
            ) : orderLines.length === 0 ? (
              <div style={{ fontSize: '0.8rem', color: '#ef4444' }}>No products found in this order.</div>
            ) : (
              <div style={{
                maxHeight: '150px',
                overflowY: 'auto',
                border: '1px solid #e2e8f0',
                borderRadius: '0.75rem',
                padding: '0.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                backgroundColor: '#f8fafc',
              }}>
                {orderLines.map((line) => (
                  <label key={line.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', cursor: 'pointer', color: '#374151' }}>
                    <input
                      type="checkbox"
                      checked={selectedProducts.includes(line.id)}
                      onChange={() => onProductToggle(line.id)}
                      style={{ cursor: 'pointer' }}
                    />
                    <span>{line.product_name_snapshot} ({line.sku})</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Subject & Priority Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: '1.5rem', alignItems: 'end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase' }}>Subject *</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Summary of the issue..."
              style={{
                backgroundColor: '#fff',
                border: '1px solid #cbd5e1',
                borderRadius: '0.75rem',
                padding: '0.75rem',
                color: '#111827',
                fontSize: '0.85rem',
                outline: 'none',
                height: '42px',
                boxSizing: 'border-box',
              }}
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase' }}>Priority</label>
            <Select
              value={priority}
              onChange={(val) => setPriority(val as any)}
              options={[
                { value: 'LOW', label: 'Low' },
                { value: 'MEDIUM', label: 'Medium' },
                { value: 'HIGH', label: 'High' },
              ]}
            />
          </div>
        </div>

        {/* Description */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase' }}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onPaste={onPaste}
            onDragOver={onDragOver}
            onDrop={onDrop}
            placeholder="Details of the problem... (You can drag & drop or paste images to attach them)"
            rows={5}
            style={{
              backgroundColor: '#fff',
              border: '1px solid #cbd5e1',
              borderRadius: '0.75rem',
              padding: '0.75rem',
              color: '#111827',
              fontSize: '0.85rem',
              outline: 'none',
              resize: 'none',
            }}
          />
        </div>

        {/* Attachments */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <ImageUpload
            folder="tickets"
            label="Attachments"
            value={uploadedImages}
            onChange={(urls) => setUploadedImages(urls)}
            multiple
            maxFiles={5}
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
          <button
            type="submit"
            disabled={submitting}
            style={{
              backgroundColor: '#17375E',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0.75rem',
              padding: '0.75rem 2rem',
              fontSize: '0.85rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(23, 55, 94, 0.15)',
              transition: 'background-color 0.2s',
            }}
          >
            {submitting ? 'Submitting...' : 'Raise Ticket'}
          </button>
          <button
            type="button"
            onClick={onClose}
            style={{
              backgroundColor: '#f3f4f6',
              color: '#4b5563',
              border: 'none',
              borderRadius: '0.75rem',
              padding: '0.75rem 2rem',
              fontSize: '0.85rem',
              fontWeight: 800,
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
