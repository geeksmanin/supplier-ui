import React, { useState, useMemo } from 'react';
import { Select, Input, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { CustomerAccountCardProps } from './CustomerAccountCard.types';
import { QuickCreateCustomerModal } from './QuickCreateCustomerModal';
import { Building2, UserPlus } from 'lucide-react';

export const CustomerAccountCardDesktop: React.FC<CustomerAccountCardProps> = ({
  formData,
  updateField,
  organisations,
  setOrganisations,
  isView,
}) => {
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);

  const customerDisplayName = useMemo(() => {
    if (formData.customer_name_snapshot) return formData.customer_name_snapshot;
    if (formData.customer_snapshot_json) {
      try {
        const snap = typeof formData.customer_snapshot_json === 'string'
          ? JSON.parse(formData.customer_snapshot_json)
          : formData.customer_snapshot_json;
        if (snap?.name) return snap.name;
      } catch {}
    }
    const matched = organisations.find(o => String(o.id) === String(formData.customer_id));
    if (matched) return matched.name || matched.legal_name;
    if (formData.customer_id) return `Customer #${formData.customer_id}`;
    return 'Walk-in Customer (Retail / Cash)';
  }, [formData.customer_name_snapshot, formData.customer_snapshot_json, formData.customer_id, organisations]);

  const selectedOrgForSelect = useMemo(() => {
    if (!formData.customer_id) return null;
    const matched = organisations.find(o => String(o.id) === String(formData.customer_id));
    if (matched) return matched;
    if (customerDisplayName && customerDisplayName !== 'Walk-in Customer (Retail / Cash)') {
      return { id: formData.customer_id, name: customerDisplayName } as any;
    }
    return null;
  }, [formData.customer_id, organisations, customerDisplayName]);

  const hasSnapshotCustomer = Boolean(
    !formData.customer_id &&
    (formData.customer_name_snapshot || formData.customer_snapshot_json)
  );

  const handleCustomerCreated = (createdOrg: any) => {
    if (setOrganisations) {
      setOrganisations(prev => [createdOrg, ...prev]);
    }
    updateField('customer_id', String(createdOrg.id));
    if (createdOrg.gstin || createdOrg.tax_number) {
      updateField('customer_gstin', (createdOrg.gstin || createdOrg.tax_number).toUpperCase());
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '10px',
        border: '1px solid #e2e8f0',
        padding: '0.85rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Building2 size={15} style={{ color: '#2563eb' }} />
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>Customer Account</span>
        </div>
        {!isView && (
          <button
            type="button"
            onClick={() => setShowAddCustomerModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              fontSize: '0.7rem',
              fontWeight: 600,
              color: '#2563eb',
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '4px',
              padding: '2px 7px',
              cursor: 'pointer',
            }}
          >
            <UserPlus size={11} />
            <span>+ New Customer</span>
          </button>
        )}
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 600, color: '#475569', marginBottom: '0.2rem' }}>
          Organisation <span style={{ color: '#ef4444' }}>*</span>
        </label>
        {isView ? (
          <div style={{
            padding: '0.45rem 0.65rem',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: '#1e293b',
          }}>
            {customerDisplayName}
          </div>
        ) : (
        <>
        {hasSnapshotCustomer && (
          <div
            data-testid="pos-customer-name-snapshot"
            style={{
              marginBottom: '0.35rem',
              padding: '0.35rem 0.6rem',
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '6px',
              fontSize: '0.76rem',
              fontWeight: 600,
              color: '#1e40af',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span>{customerDisplayName}</span>
            <span style={{ fontSize: '0.65rem', fontWeight: 500, color: '#3b82f6' }}>POS Customer</span>
          </div>
        )}
        <OrganisationSelect
          value={formData.customer_id}
          selectedOrganisation={selectedOrgForSelect}
          disabled={isView}
          baseFilter={{ organisationType: 'customer', status: 'ACTIVE' }}
          onChange={(val, org: any) => {
            const selectedId = Array.isArray(val) ? val[0] : val;
            updateField('customer_id', selectedId ? String(selectedId) : '');
            if (org && !Array.isArray(org)) {
              updateField('customer_name_snapshot', org.name || org.legal_name || '');
              if (setOrganisations) {
                setOrganisations(prev => {
                  if (!prev.some(o => String(o.id) === String(org.id))) {
                    return [org, ...prev];
                  }
                  return prev;
                });
              }
              const gst = (org.gstin || org.tax_number?.String || org.tax_number || org.statutory_info?.gst || org.statutory_info?.gstin || '').trim();
              const panVal = (org.pan || org.registration_number?.String || org.registration_number || org.statutory_info?.pan || (gst.length >= 12 ? gst.substring(2, 12) : '')).trim();
              const reg = org.reg_type || org.statutory_info?.registration_type || (gst ? 'Regular' : 'Unregistered');
              if (gst) updateField('customer_gstin', gst.toUpperCase());
              if (panVal) updateField('customer_pan', panVal.toUpperCase());
              if (reg) updateField('customer_reg_type', reg);
            } else if (!selectedId) {
              updateField('customer_name_snapshot', '');
            }
          }}
          placeholder="Search Customer (e.g. RWA, ABC)..."
          variant="form"
          showProfileLink={true}
          style={{ minHeight: '32px', fontSize: '0.78rem' }}
        />
        </>
        )}
      </div>

      {formData.customer_id && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 600, color: '#64748b' }}>GSTIN</label>
              <Input
                containerStyle={{ marginBottom: 0 }}
                style={{ height: '28px', fontSize: '0.74rem', padding: '0.1rem 0.35rem' }}
                value={formData.customer_gstin || ''}
                disabled={isView}
                onChange={(e) => updateField('customer_gstin', e.target.value.toUpperCase())}
                placeholder="GSTIN"
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 600, color: '#64748b' }}>PAN</label>
              <Input
                containerStyle={{ marginBottom: 0 }}
                style={{ height: '28px', fontSize: '0.74rem', padding: '0.1rem 0.35rem' }}
                value={formData.customer_pan || ''}
                disabled={isView}
                onChange={(e) => updateField('customer_pan', e.target.value.toUpperCase())}
                placeholder="PAN"
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 600, color: '#64748b' }}>Place of Supply</label>
            <Select
              style={{ height: '28px', fontSize: '0.74rem' }}
              options={INDIAN_STATES_GST_OPTIONS}
              value={formData.place_of_supply || ''}
              disabled={isView}
              onChange={(val) => updateField('place_of_supply', String(val))}
              placeholder="Place of Supply..."
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 600, color: '#64748b' }}>Billing Address</label>
            <textarea
              rows={2}
              value={formData.billing_address || ''}
              disabled={isView}
              onChange={(e) => updateField('billing_address', e.target.value)}
              placeholder="Enter Billing Address..."
              style={{
                width: '100%',
                padding: '0.25rem 0.35rem',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                fontSize: '0.72rem',
                fontFamily: 'inherit',
                outline: 'none',
                boxSizing: 'border-box',
                resize: 'none',
              }}
            />
          </div>
        </div>
      )}

      <QuickCreateCustomerModal
        isOpen={showAddCustomerModal}
        onClose={() => setShowAddCustomerModal(false)}
        onCreated={handleCustomerCreated}
      />
    </div>
  );
};
