import React, { useState, useMemo } from 'react';
import { useToast, Select, Subscription3DIcon } from '@geeksman/core-ui';
import { X, RefreshCw, Loader2 } from 'lucide-react';
import { SubscriptionRenewModalProps } from './SubscriptionRenewModal.types';
import { SubscriptionItem } from '../../../hooks/useSubscriptionManagement';

export const SubscriptionRenewModalDesktop: React.FC<SubscriptionRenewModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onSuccess,
  onRenewSubscription,
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [durationMonths, setDurationMonths] = useState<number>(12);
  const [remarks, setRemarks] = useState('Annual Subscription Renewal');

  const renewalQuote = useMemo(() => {
    if (!subscription) return { ratePerSeat: 0, subtotal: 0, totalTax: 0, grandTotal: 0, newEndDate: '' };
    const ratePerSeat = Number(subscription.renewal_price || subscription.unit_price || 0);
    const seats = Number(subscription.quantity) || 1;
    const subtotal = ratePerSeat * seats * (durationMonths / 12);
    const taxRate = (Number(subscription.cgst_rate) || 0) + (Number(subscription.sgst_rate) || 0) + (Number(subscription.igst_rate) || 0);
    const totalTax = (subtotal * taxRate) / 100;
    const grandTotal = subtotal + totalTax;

    const baseDate = subscription.end_date ? new Date(subscription.end_date) : new Date();
    baseDate.setMonth(baseDate.getMonth() + durationMonths);
    const newEndDate = baseDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    return { ratePerSeat, seats, subtotal, totalTax, grandTotal, newEndDate };
  }, [subscription, durationMonths]);

  if (!isOpen || !subscription) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (onRenewSubscription) {
        await onRenewSubscription(subscription.id, {
          duration_months: Number(durationMonths),
          remarks: remarks || `Renewed for ${durationMonths} months via Subscriptions Manager`,
        });
      }
      const updated: SubscriptionItem = { ...subscription, status: 'ACTIVE' };
      showToast(`Subscription renewed for ${durationMonths} months`, 'success');
      onSuccess(updated);
      onClose();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to renew subscription';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        className="sub-form-card"
        style={{ width: '460px', maxWidth: '100%', margin: 0, overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ paddingBottom: '14px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Subscription3DIcon size={20} />
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>Renew Subscription</h3>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{subscription.subscription_name}</div>
            <div style={{ fontSize: '12px', color: '#64748B', fontFamily: 'monospace', marginTop: '2px' }}>License: {subscription.license_number}</div>
          </div>

          <div>
            <label className="sub-form-sublabel">Renewal Duration</label>
            <Select
              value={String(durationMonths)}
              onChange={(val: any) => setDurationMonths(Number(val))}
              options={[
                { value: '1', label: '1 Month' },
                { value: '3', label: '3 Months' },
                { value: '6', label: '6 Months' },
                { value: '12', label: '12 Months (1 Year)' },
                { value: '24', label: '24 Months (2 Years)' },
                { value: '36', label: '36 Months (3 Years)' },
              ]}
            />
          </div>

          <div style={{ backgroundColor: '#EFF6FF', borderRadius: '12px', border: '1px solid #BFDBFE', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#1E40AF' }}>
              <span>Locked Customer Renewal Rate:</span>
              <span style={{ fontWeight: 600 }}>₹{renewalQuote.ratePerSeat.toLocaleString('en-IN')}/seat/year</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#1E40AF' }}>
              <span>Seats: {renewalQuote.seats} | Subtotal:</span>
              <span style={{ fontWeight: 600 }}>₹{renewalQuote.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 700, color: '#1E3A8A', paddingTop: '6px', borderTop: '1px dashed #93C5FD' }}>
              <span>Total Renewal Payable:</span>
              <span>₹{renewalQuote.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 600, marginTop: '2px' }}>
              📅 New Expiry Date: {renewalQuote.newEndDate}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <button type="button" onClick={onClose} className="sub-form-btn-cancel">Cancel</button>
            <button type="submit" disabled={loading} className="sub-form-btn-submit">
              {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
              <span>Confirm Renewal</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
