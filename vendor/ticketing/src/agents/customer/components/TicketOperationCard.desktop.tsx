import React, { useState } from 'react';
import { Zap, Camera, User } from 'lucide-react';
import { VisitRequiredField } from './VisitRequiredField';
import {
  OperationCardShell,
  PhotoProofBar,
  CameraCaptureModal,
  ImageLightboxModal,
  Select,
  DraftBanner,
} from '@geeksman/core-ui';
import { ModernTicketIcon } from '../../../components/icons/ModernTicketIcon';
import { CustomerTicketCategory } from '../../../types/customerSupport';
import { TicketOperationCardViewProps } from './TicketOperationCard.types';
import { CustomerOrderPicker } from './pickers/CustomerOrderPicker';
import { CustomerOrganisationPicker } from './pickers/CustomerOrganisationPicker';
import { CustomerSubscriptionPicker } from './pickers/CustomerSubscriptionPicker';
import {
  OrderIssue3DIcon,
  SubscriptionCategory3DIcon,
  ProductEnquiry3DIcon,
  TechSupport3DIcon,
} from '../../../components/icons/TicketCategory3DIcon';

const categories: Array<{ id: CustomerTicketCategory; label: string; icon: React.ReactNode }> = [
  { id: 'ORDER_ISSUE', label: 'Order / Delivery', icon: <OrderIssue3DIcon size={18} /> },
  { id: 'SUBSCRIPTION', label: 'Subscription', icon: <SubscriptionCategory3DIcon size={18} /> },
  { id: 'PRODUCT_ENQUIRY', label: 'Product Enquiry', icon: <ProductEnquiry3DIcon size={18} /> },
  { id: 'TECHNICAL_SUPPORT', label: 'Technical Help', icon: <TechSupport3DIcon size={18} /> },
];

export const TicketOperationCardDesktop: React.FC<TicketOperationCardViewProps> = ({
  onClose,
  organisations,
  orders,
  loadingOrderLines,
  onFetchOrderLines,
  form,
  submitting,
}) => {
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);

  const {
    category,
    handleCategoryChange,
    referenceId,
    setReferenceId,
    setReferenceName,
    affectedItems,
    handleToggleAffectedItem,
    subject,
    setSubject,
    description,
    setDescription,
    urgency,
    setUrgency,
    visitRequired,
    setVisitRequired,
    photos,
    handlePhotoUpload,
    handleRemovePhoto,
    callerName,
    setCallerName,
    callerPhone,
    setCallerPhone,
    callerEmail,
    setCallerEmail,
    callerDesignation,
    setCallerDesignation,
    queryTypeId,
    handleQueryTypeChange,
    subqueryTypeId,
    handleSubqueryTypeChange,
    queryTypeOptions,
    subqueryTypeOptions,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleSubmit,
  } = form;

  return (
    <div style={{ margin: '12px 0', width: '100%' }}>
      <OperationCardShell
        title="Raise Support Ticket"
        subtitle="Submit your issue and our dedicated support coordinators will assist you"
        icon={<ModernTicketIcon size={22} />}
        statusBadge={
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '12px',
              fontSize: '11px',
              fontWeight: 700,
              backgroundColor: '#e6f4ea',
              color: '#008069',
              border: '1px solid #b7ebc6',
            }}
          >
            24/7 Active Desk
          </span>
        }
        accentColor="#008069"
        onClose={onClose}
        onCancel={onClose}
        onSubmit={handleSubmit}
        isSubmitting={submitting}
        submitLabel="Submit Ticket"
        cancelLabel="Cancel"
        maxWidth="100%"
        fullWidth
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <DraftBanner
            hasDraft={hasDraft}
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDismiss={handleDismissDraft}
          />
          {/* 1. Category Segmented Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
              Inquiry Category <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {categories.map((cat) => {
                const isActive = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    disabled={submitting}
                    style={{
                      padding: '7px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: isActive ? 700 : 500,
                      backgroundColor: isActive ? '#008069' : '#f1f5f9',
                      color: isActive ? '#ffffff' : '#334155',
                      border: isActive ? '1px solid #006D59' : '1px solid #e2e8f0',
                      cursor: submitting ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 2. Query Type and Subquery Type Dropdowns */}
          {!hideQueryTypes && queryTypeOptions && queryTypeOptions.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                  Query Type
                </label>
                <Select
                  value={queryTypeId}
                  onChange={(val) => handleQueryTypeChange(String(val || ''))}
                  options={queryTypeOptions}
                  placeholder="-- Select Query Type --"
                  disabled={submitting}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                  Query Subtype
                </label>
                <Select
                  value={subqueryTypeId}
                  onChange={(val) => handleSubqueryTypeChange(String(val || ''))}
                  options={subqueryTypeOptions}
                  placeholder={queryTypeId ? '-- Select Subquery --' : '-- Select Query Type First --'}
                  disabled={submitting || !queryTypeId || subqueryTypeOptions.length === 0}
                />
              </div>
            </div>
          )}

          {/* 3. Contextual Dynamic Reference Picker */}
          {category === 'ORDER_ISSUE' && (
            <CustomerOrderPicker
              orders={orders}
              selectedOrderId={referenceId}
              onSelectOrder={(id, name) => {
                setReferenceId(id);
                setReferenceName(name);
                if (name) setSubject(`Issue with Order #${name}`);
                if (id && onFetchOrderLines) {
                  onFetchOrderLines(id);
                }
              }}
              affectedItems={affectedItems}
              onToggleItem={handleToggleAffectedItem}
              loadingItems={loadingOrderLines}
              disabled={submitting}
            />
          )}

          {category === 'SUBSCRIPTION' && (
            <>
              {showOrgPicker && (
                <CustomerOrganisationPicker
                  organisations={organisations}
                  selectedOrganisationId={selectedOrgId}
                  onSelectOrganisation={handleOrgChange}
                  disabled={submitting}
                />
              )}
              <CustomerSubscriptionPicker
                subscriptions={filteredSubscriptions}
                selectedSubscriptionId={referenceId}
                onSelectSubscription={(id, name) => {
                  setReferenceId(id);
                  setReferenceName(name);
                  if (name) setSubject(`Inquiry for ${name}`);
                }}
                disabled={submitting}
                needsOrganisationSelection={needsOrganisationSelection}
              />
            </>
          )}

          {/* 4. Subject Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
              Subject / Short Title <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Broken item received, Delivery delayed, License renewal..."
              disabled={submitting}
              style={{
                width: '100%',
                padding: '9px 12px',
                fontSize: '13px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                outline: 'none',
                boxSizing: 'border-box',
                color: '#1e293b',
              }}
            />
          </div>

          {/* 5. Description Textarea */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                Detailed Description <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>Auto-saved to draft</span>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please provide full details about the issue, unboxing condition, or required assistance..."
              rows={4}
              disabled={submitting}
              style={{
                width: '100%',
                padding: '10px 12px',
                fontSize: '13px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                outline: 'none',
                resize: 'vertical',
                boxSizing: 'border-box',
                color: '#1e293b',
                fontFamily: 'inherit',
                lineHeight: 1.5,
              }}
            />
          </div>

          {/* 6. Caller & Contact Details (Auto-filled, editable) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              padding: '12px',
              backgroundColor: '#f8fafc',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <User size={14} color="#008069" />
                Contact & Caller Information (Auto-filled)
              </label>
              <span style={{ fontSize: '11px', color: '#64748b' }}>Editable</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '11px', color: '#64748b', display: 'block', marginBottom: '2px' }}>Caller Name</label>
                <input
                  type="text"
                  value={callerName}
                  onChange={(e) => setCallerName(e.target.value)}
                  placeholder="Your Name"
                  disabled={submitting}
                  style={{ width: '100%', padding: '7px 10px', fontSize: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '11px', color: '#64748b', display: 'block', marginBottom: '2px' }}>Contact Phone</label>
                <input
                  type="tel"
                  value={callerPhone}
                  onChange={(e) => setCallerPhone(e.target.value)}
                  placeholder="Phone number"
                  disabled={submitting}
                  style={{ width: '100%', padding: '7px 10px', fontSize: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '11px', color: '#64748b', display: 'block', marginBottom: '2px' }}>Contact Email</label>
                <input
                  type="email"
                  value={callerEmail}
                  onChange={(e) => setCallerEmail(e.target.value)}
                  placeholder="Email address"
                  disabled={submitting}
                  style={{ width: '100%', padding: '7px 10px', fontSize: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '11px', color: '#64748b', display: 'block', marginBottom: '2px' }}>Designation</label>
                <input
                  type="text"
                  value={callerDesignation}
                  onChange={(e) => setCallerDesignation(e.target.value)}
                  placeholder="e.g. Manager, Customer"
                  disabled={submitting}
                  style={{ width: '100%', padding: '7px 10px', fontSize: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </div>

          {/* 7. Urgency Toggle Row */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Zap size={14} color="#f59e0b" />
              Urgency Level
            </label>
            <div style={{ display: 'flex', gap: '8px', maxWidth: '320px' }}>
              <button
                type="button"
                onClick={() => setUrgency('NORMAL')}
                disabled={submitting}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: urgency === 'NORMAL' ? 700 : 500,
                  backgroundColor: urgency === 'NORMAL' ? '#e2e8f0' : '#f8fafc',
                  color: urgency === 'NORMAL' ? '#0f172a' : '#64748b',
                  border: urgency === 'NORMAL' ? '1px solid #94a3b8' : '1px solid #e2e8f0',
                  cursor: 'pointer',
                }}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => setUrgency('URGENT')}
                disabled={submitting}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: urgency === 'URGENT' ? 700 : 500,
                  backgroundColor: urgency === 'URGENT' ? '#fee2e2' : '#f8fafc',
                  color: urgency === 'URGENT' ? '#dc2626' : '#64748b',
                  border: urgency === 'URGENT' ? '1px solid #f87171' : '1px solid #e2e8f0',
                  cursor: 'pointer',
                }}
              >
                ⚡ Urgent
              </button>
            </div>
          </div>

          <VisitRequiredField
            visitRequired={visitRequired}
            onChange={setVisitRequired}
            disabled={submitting}
            maxWidth="320px"
          />

          {/* 8. Photo Proof Bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Camera size={14} color="#008069" />
              Attach Photos, Receipts, or Screenshots (Optional)
            </label>
            <PhotoProofBar
              photos={photos}
              onPhotoUpload={handlePhotoUpload}
              onRemovePhoto={handleRemovePhoto}
              onZoomPhoto={(url) => setZoomUrl(url)}
              onCameraClick={() => setIsCameraModalOpen(true)}
              disabled={submitting}
            />
          </div>
        </div>

        {isCameraModalOpen && (
          <CameraCaptureModal
            isOpen={isCameraModalOpen}
            onClose={() => setIsCameraModalOpen(false)}
            onCapture={(file) => {
              handlePhotoUpload(file);
              setIsCameraModalOpen(false);
            }}
          />
        )}

        {zoomUrl && (
          <ImageLightboxModal
            isOpen={true}
            src={zoomUrl}
            onClose={() => setZoomUrl(null)}
          />
        )}
      </OperationCardShell>
    </div>
  );
};
