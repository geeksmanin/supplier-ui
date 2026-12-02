import React, { useState, useMemo } from 'react';
import { Select, Input, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { CustomerAccountCardProps } from './CustomerAccountCard.types';
import { QuickCreateCustomerModal } from './QuickCreateCustomerModal';
import { Building2, UserPlus } from 'lucide-react';

export const CustomerAccountCardMobile: React.FC<CustomerAccountCardProps> = ({
  formData,
  updateField,
  organisations,
  setOrganisations,
  isView,
}) => {
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);

  const customerOptions = useMemo(() => {
    const list = [...organisations];
    if (formData.customer_id && !list.some(o => String(o.id) === String(formData.customer_id))) {
      let label = `Customer #${formData.customer_id}`;
      if (formData.customer_snapshot_json) {
        try {
          const snap = JSON.parse(formData.customer_snapshot_json);
          if (snap?.name) label = snap.name;
        } catch {}
      }
      list.unshift({ id: formData.customer_id, name: label });
    }
    return list.map((org: any) => {
      const code = org.code || org.organisation_code || org.internal_code || org.tax_number || '';
      return {
        value: String(org.id),
        label: code ? `${org.name || org.legal_name || 'Customer'} (${code})` : (org.name || org.legal_name || `Customer #${org.id}`),
        meta: org,
      };
    });
  }, [organisations, formData.customer_id, formData.customer_snapshot_json]);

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
        borderRadius: '14px',
        border: '1px solid #e2e8f0',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.65rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.45rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Building2 size={18} style={{ color: '#2563eb' }} />
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>Customer Account</span>
        </div>
        {!isView && (
          <button
            type="button"
            onClick={() => setShowAddCustomerModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.74rem',
              fontWeight: 600,
              color: '#2563eb',
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '6px',
              padding: '3px 8px',
              cursor: 'pointer',
            }}
          >
            <UserPlus size={13} />
            <span>+ Customer</span>
          </button>
        )}
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
          Organisation <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <OrganisationSelect
          value={formData.customer_id}
          disabled={isView}
          baseFilter={{ organisationType: 'customer', status: 'ACTIVE' }}
          onChange={(val, org: any) => {
            const selectedId = Array.isArray(val) ? val[0] : val;
            updateField('customer_id', selectedId ? String(selectedId) : '');
            if (org && !Array.isArray(org)) {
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
            }
          }}
          placeholder="Search Customer (e.g. RWA, ABC)..."
          variant="form"
          showProfileLink={true}
          style={{ minHeight: '36px', fontSize: '0.82rem' }}
        />
      </div>

      {formData.customer_id && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#64748b' }}>GSTIN</label>
              <Input
                containerStyle={{ marginBottom: 0 }}
                style={{ height: '32px', fontSize: '0.78rem' }}
                value={formData.customer_gstin || ''}
                disabled={isView}
                onChange={(e) => updateField('customer_gstin', e.target.value.toUpperCase())}
                placeholder="GSTIN"
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#64748b' }}>PAN</label>
              <Input
                containerStyle={{ marginBottom: 0 }}
                style={{ height: '32px', fontSize: '0.78rem' }}
                value={formData.customer_pan || ''}
                disabled={isView}
                onChange={(e) => updateField('customer_pan', e.target.value.toUpperCase())}
                placeholder="PAN"
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#64748b' }}>Place of Supply</label>
            <Select
              style={{ height: '32px', fontSize: '0.78rem' }}
              options={INDIAN_STATES_GST_OPTIONS}
              value={formData.place_of_supply || ''}
              disabled={isView}
              onChange={(val) => updateField('place_of_supply', String(val))}
              placeholder="Place of Supply..."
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
