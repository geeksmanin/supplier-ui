import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { OrganisationSelect } from '@geeksman/contacts';
import { Select, useToast, useFormDraft, DraftBanner, Subscription3DIcon, Contacts3DIcon, Pricing3DIcon } from '@geeksman/core-ui';
import { SubscriptionItem, CreateSubscriptionPayload } from '../../../hooks/useSubscriptionManagement';
import { generateRandomLicenseKey } from '../../../components/SubscriptionForm';
import { SubscriptionPricingSummary } from './SubscriptionPricingSummary';

export interface SubscriptionOperationCardProps {
  onSuccess: (created: SubscriptionItem) => void;
  onCancel?: () => void;
  createSubscription: (payload: CreateSubscriptionPayload) => Promise<SubscriptionItem | null>;
  calculatePricing?: (payload: any) => Promise<any>;
}

export const SubscriptionOperationCard: React.FC<SubscriptionOperationCardProps> = ({
  onSuccess,
  onCancel,
  createSubscription,
}) => {
  const { showToast } = useToast();

  const [customerId, setCustomerId] = useState<string>('');
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [productVariantId, setProductVariantId] = useState<string>('var-pharmacy-annual');
  const [subscriptionName, setSubscriptionName] = useState<string>('Geeksman ERP Professional');
  const [licenseNumber, setLicenseNumber] = useState<string>('');
  const [autoGenerateLicense, setAutoGenerateLicense] = useState<boolean>(true);
  const [startDate, setStartDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [durationMonths] = useState<number>(12);
  const [endDate, setEndDate] = useState<string>(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().split('T')[0];
  });

  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(15000);
  const [renewalPrice, setRenewalPrice] = useState<number>(12000);
  const [cgstRate, setCgstRate] = useState<number>(9.0);
  const [sgstRate, setSgstRate] = useState<number>(9.0);
  const [igstRate, setIgstRate] = useState<number>(0.0);

  const [addonSeats, setAddonSeats] = useState<number>(0);
  const [addonSeatRate, setAddonSeatRate] = useState<number>(500);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const formData = useMemo(() => ({
    customerId,
    productVariantId,
    subscriptionName,
    unitPrice,
    renewalPrice,
    quantity,
    cgstRate,
    sgstRate,
    igstRate,
    addonSeats,
    addonSeatRate,
  }), [customerId, productVariantId, subscriptionName, unitPrice, renewalPrice, quantity, cgstRate, sgstRate, igstRate, addonSeats, addonSeatRate]);

  const handleRestore = useCallback((draft: typeof formData) => {
    if (draft.customerId) setCustomerId(draft.customerId);
    if (draft.productVariantId) setProductVariantId(draft.productVariantId);
    if (draft.subscriptionName) setSubscriptionName(draft.subscriptionName);
    if (draft.unitPrice !== undefined) setUnitPrice(Number(draft.unitPrice));
    if (draft.renewalPrice !== undefined) setRenewalPrice(Number(draft.renewalPrice));
    if (draft.quantity !== undefined) setQuantity(Number(draft.quantity));
    if (draft.cgstRate !== undefined) setCgstRate(Number(draft.cgstRate));
    if (draft.sgstRate !== undefined) setSgstRate(Number(draft.sgstRate));
    if (draft.addonSeats !== undefined) setAddonSeats(Number(draft.addonSeats));
    showToast('Draft restored from local session', 'info');
  }, [showToast]);

  const {
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleClearDraft,
  } = useFormDraft({
    formKey: 'subscription-agent-new',
    formData,
    isEdit: false,
    onRestore: handleRestore,
  });

  useEffect(() => {
    if (startDate) {
      const d = new Date(startDate);
      d.setMonth(d.getMonth() + durationMonths);
      setEndDate(d.toISOString().split('T')[0]);
    }
  }, [startDate, durationMonths]);

  const calculations = useMemo(() => {
    const baseTotal = (Number(unitPrice) || 0) * (Number(quantity) || 1);
    const addonTotal = (Number(addonSeats) || 0) * (Number(addonSeatRate) || 0) * (durationMonths || 12);
    const subtotal = baseTotal + addonTotal;
    const cgstAmt = (subtotal * (Number(cgstRate) || 0)) / 100;
    const sgstAmt = (subtotal * (Number(sgstRate) || 0)) / 100;
    const igstAmt = (subtotal * (Number(igstRate) || 0)) / 100;
    const totalTax = cgstAmt + sgstAmt + igstAmt;
    const grandTotal = subtotal + totalTax;

    return { baseTotal, addonTotal, subtotal, totalTax, grandTotal };
  }, [unitPrice, quantity, addonSeats, addonSeatRate, durationMonths, cgstRate, sgstRate, igstRate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      showToast('Please select a customer organisation', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const finalKey = licenseNumber || generateRandomLicenseKey();
      const payload: CreateSubscriptionPayload = {
        customer_id: customerId,
        owner_id: customerId,
        owner_type: 'organisation',
        product_id: 'prod-geeksman-erp',
        product_variant_id: productVariantId,
        subscription_name: subscriptionName,
        license_number: finalKey,
        auto_generate: false,
        start_date: `${startDate}T00:00:00Z`,
        end_date: `${endDate}T23:59:59Z`,
        quantity: Number(quantity) || 1,
        unit_price: Number(unitPrice) || 0,
        renewal_price: Number(renewalPrice) || 0,
        cgst_rate: Number(cgstRate) || 0,
        sgst_rate: Number(sgstRate) || 0,
        igst_rate: Number(igstRate) || 0,
        remarks: 'Activated via Subscriptions Manager Agent',
        resources: addonSeats > 0 ? [
          {
            resource_code: 'USER_SEATS',
            display_name: 'User Seats',
            included_quantity: Number(quantity) || 1,
            purchased_headroom: Number(addonSeats) || 0,
            active_quantity: (Number(quantity) || 1) + (Number(addonSeats) || 0),
            addon_purchase_rate: Number(addonSeatRate) || 0,
            addon_renewal_rate: Number(addonSeatRate) || 0,
          }
        ] : undefined,
      };

      const created = await createSubscription(payload);
      if (created) {
        handleClearDraft();
        onSuccess(created);
      }
    } catch (err: any) {
      console.error('Submit error:', err);
    } finally {
      setSubmitting(false);
    }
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
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>Create New Subscription</h3>
            <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>Staff rate overrides, GST calculation & addon headroom</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
            onChange={(val: any) => {
              setProductVariantId(val);
              if (val.includes('enterprise')) {
                setSubscriptionName('Geeksman ERP Enterprise');
                setUnitPrice(35000);
                setRenewalPrice(28000);
              } else {
                setSubscriptionName('Geeksman ERP Professional');
                setUnitPrice(15000);
                setRenewalPrice(12000);
              }
            }}
            options={[
              { value: 'var-pharmacy-annual', label: 'Geeksman ERP Professional (Annual ₹15,000)' },
              { value: 'var-enterprise-annual', label: 'Geeksman ERP Enterprise Multi-Branch (Annual ₹35,000)' },
              { value: 'var-standard-annual', label: 'Geeksman Standard Retail Plan (Annual ₹9,999)' },
            ]}
          />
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
              <input type="number" min={0} value={addonSeats} onChange={(e) => setAddonSeats(Math.max(0, Number(e.target.value)))} placeholder="+3 Headroom Seats" className="sub-form-input" />
            </div>
            <div>
              <label className="sub-form-sublabel">Addon Rate (₹/month)</label>
              <input type="number" value={addonSeatRate} onChange={(e) => setAddonSeatRate(Number(e.target.value))} className="sub-form-input" />
            </div>
          </div>
        </div>

        <SubscriptionPricingSummary
          baseTotal={calculations.baseTotal}
          addonTotal={calculations.addonTotal}
          totalTax={calculations.totalTax}
          grandTotal={calculations.grandTotal}
          quantity={quantity}
          unitPrice={unitPrice}
          addonSeats={addonSeats}
          addonSeatRate={addonSeatRate}
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
          {onCancel && (
            <button type="button" onClick={onCancel} className="sub-form-btn-cancel">Cancel</button>
          )}
          <button type="submit" disabled={submitting} className="sub-form-btn-submit">
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            <span>Activate Subscription</span>
          </button>
        </div>
      </form>
    </div>
  );
};
