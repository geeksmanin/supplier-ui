import React from 'react';
import { ArrowLeft, Check, Loader2, RefreshCw } from 'lucide-react';
import { OrganisationSelect } from '@geeksman/contacts';
import { Select, DraftBanner, Subscription3DIcon, Contacts3DIcon, Pricing3DIcon } from '@geeksman/core-ui';
import { SubscriptionItem, CreateSubscriptionPayload } from '../../../hooks/useSubscriptionManagement';
import { useSubscriptionForm } from '../../../hooks/useSubscriptionForm';
import { SubscriptionPricingSummary } from './SubscriptionPricingSummary';

export interface SubscriptionOperationCardProps {
  onSuccess: (created: SubscriptionItem) => void;
  onCancel?: () => void;
  createSubscription?: (payload: CreateSubscriptionPayload) => Promise<SubscriptionItem | null>;
  calculatePricing?: (payload: any) => Promise<any>;
  subscriptionId?: string;
}

export const SubscriptionOperationCard: React.FC<SubscriptionOperationCardProps> = ({
  onSuccess,
  onCancel,
  subscriptionId,
}) => {
  const { formProps } = useSubscriptionForm({
    subscriptionId,
    draftKey: 'subscription-agent-new',
    disableKeyboardShortcuts: true,
    onSuccess,
    onCancel,
  });

  const {
    isEdit, loading, customerId, setCustomerId, productVariantId,
    licenseNumber, setLicenseNumber, handleGenerateLicenseKey,
    quantity, setQuantity, unitPrice, setUnitPrice, renewalPrice, setRenewalPrice,
    cgstRate, setCgstRate, sgstRate, setSgstRate, remarks, setRemarks,
    organisations, variants, resources, setResources,
    hasDraft, draftTime, handleRestoreDraft, handleDismissDraft,
    handleSave, handleSelectEditionVariant,
  } = formProps;

  const selectedOrg = organisations.find((o: any) => String(o.id) === String(customerId)) || null;
  const subscriptionVariants = variants.filter((v: any) => v.product_type === 'subscription' || !v.product_type);
  const primaryResource = resources[0];
  const addonSeats = primaryResource ? Number(primaryResource.purchased_headroom || 0) : 0;
  const addonSeatRate = primaryResource ? Number(primaryResource.addon_purchase_rate || 0) : 0;

  const baseTotal = (Number(unitPrice) || 0) * (Number(quantity) || 1);
  const addonTotal = addonSeats * addonSeatRate * 12;
  const subtotal = baseTotal + addonTotal;
  const totalTax = (subtotal * ((Number(cgstRate) || 0) + (Number(sgstRate) || 0))) / 100;
  const grandTotal = subtotal + totalTax;

  const handleVariantChange = (val: any) => {
    const vId = Array.isArray(val) ? String(val[0] || '') : String(val || '');
    const matched = subscriptionVariants.find((v: any) => String(v.id) === vId);
    if (matched) handleSelectEditionVariant(vId, matched);
  };

  const updatePrimaryResource = (headroom: number, rate: number) => {
    setResources(prev => {
      const base = prev[0] || {
        resource_type: 'USER',
        display_name: 'User Seats',
        included_quantity: Number(quantity) || 1,
        purchased_headroom: 0,
        active_quantity: Number(quantity) || 1,
        addon_purchase_rate: rate,
        addon_renewal_rate: rate,
      };
      const updated = {
        ...base,
        purchased_headroom: headroom,
        active_quantity: (base.included_quantity || Number(quantity) || 1) + headroom,
        addon_purchase_rate: rate,
        addon_renewal_rate: rate,
      };
      return prev.length > 0 ? [updated, ...prev.slice(1)] : [updated];
    });
  };

  const onFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSave();
  };

  return (
    <div className="sub-form-card">
      {hasDraft && (
        <div style={{ marginBottom: '14px' }}>
          <DraftBanner hasDraft={hasDraft} draftTime={draftTime} onRestore={handleRestoreDraft} onDismiss={handleDismissDraft} />
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {onCancel && (
            <button type="button" onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}>
              <ArrowLeft size={18} />
            </button>
          )}
          <div style={{ width: '32px', height: '32px', borderRadius: '9px', backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Subscription3DIcon size={20} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
              {isEdit ? 'Edit Subscription' : 'Create New Subscription'}
            </h3>
            <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>Staff rate overrides, GST calculation & addon headroom</span>
          </div>
        </div>
      </div>

      <form onSubmit={onFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label className="sub-form-label">
            <Contacts3DIcon size={16} />
            Customer Organisation <span style={{ color: '#EF4444' }}>*</span>
          </label>
          <OrganisationSelect
            value={customerId}
            onChange={(val) => setCustomerId(Array.isArray(val) ? val[0] : val)}
            selectedOrganisation={selectedOrg}
            placeholder="Search customer organisation (e.g. RWA, ABC)..."
            variant="form"
            showProfileLink={true}
          />
        </div>

        <div>
          <label className="sub-form-label">
            Product Plan & Variant <span style={{ color: '#EF4444' }}>*</span>
          </label>
          <Select
            value={productVariantId}
            onChange={handleVariantChange}
            options={subscriptionVariants.map((v: any) => ({
              value: String(v.id),
              label: `${v.label || v.name || 'Plan'}${v.sale_price || v.price ? ` (₹${Number(v.sale_price ?? v.price).toLocaleString('en-IN')})` : ''}`,
            }))}
            placeholder="Select Subscription Plan..."
          />
        </div>

        <div>
          <label className="sub-form-sublabel">License Key *</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={licenseNumber}
              onChange={(e) => setLicenseNumber(e.target.value)}
              placeholder="LIC-XXXX-XXXX-XXXX"
              className="sub-form-input"
            />
            <button type="button" onClick={handleGenerateLicenseKey} className="sub-form-btn-cancel" title="Generate License Key">
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        <div className="sub-form-section">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
            <Pricing3DIcon size={16} />
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>Staff Rate Overrides & Taxes</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="sub-form-sublabel">Unit Price (₹)</label>
              <input type="number" value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} className="sub-form-input" />
            </div>
            <div>
              <label className="sub-form-sublabel">Renewal Locked Price (₹)</label>
              <input type="number" value={renewalPrice} onChange={(e) => setRenewalPrice(Number(e.target.value))} className="sub-form-input" />
            </div>
            <div>
              <label className="sub-form-sublabel">License Seats (Quantity)</label>
              <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))} className="sub-form-input" />
            </div>
            <div>
              <label className="sub-form-sublabel">GST Rates (CGST + SGST %)</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input type="number" step="0.5" value={cgstRate} onChange={(e) => setCgstRate(Number(e.target.value))} className="sub-form-input" />
                <input type="number" step="0.5" value={sgstRate} onChange={(e) => setSgstRate(Number(e.target.value))} className="sub-form-input" />
              </div>
            </div>
          </div>
        </div>

        <div className="sub-form-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>Addon Headroom Allocation (User Seats)</span>
            <span style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600 }}>Effective Total: {quantity + addonSeats} Seats</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="sub-form-sublabel">Purchased Addon Headroom</label>
              <input type="number" min={0} value={addonSeats} onChange={(e) => updatePrimaryResource(Math.max(0, Number(e.target.value)), addonSeatRate)} placeholder="+3 Headroom Seats" className="sub-form-input" />
            </div>
            <div>
              <label className="sub-form-sublabel">Addon Rate (₹/month)</label>
              <input type="number" value={addonSeatRate} onChange={(e) => updatePrimaryResource(addonSeats, Number(e.target.value))} className="sub-form-input" />
            </div>
          </div>
        </div>

        <div>
          <label className="sub-form-sublabel">Provisioning Notes</label>
          <input
            type="text"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Contract refs, SLA notes..."
            className="sub-form-input"
          />
        </div>

        <SubscriptionPricingSummary
          baseTotal={baseTotal}
          addonTotal={addonTotal}
          totalTax={totalTax}
          grandTotal={grandTotal}
          quantity={quantity}
          unitPrice={unitPrice}
          addonSeats={addonSeats}
          addonSeatRate={addonSeatRate}
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
          {onCancel && (
            <button type="button" onClick={onCancel} className="sub-form-btn-cancel">Cancel</button>
          )}
          <button type="submit" disabled={loading} className="sub-form-btn-submit">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            <span>{isEdit ? 'Update Subscription' : 'Activate Subscription'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
