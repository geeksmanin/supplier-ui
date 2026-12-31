import React from 'react';
import { Tag } from 'lucide-react';
import { subFormStyles as s } from './SubscriptionForm.styles';

interface SubscriptionFormBillingCardProps {
  quantity: number;
  setQuantity: (v: number) => void;
  unitPrice: number;
  setUnitPrice: (v: number) => void;
  renewalPrice: number;
  setRenewalPrice: (v: number) => void;
  igstRate: number;
  setIgstRate: (v: number) => void;
  cgstRate: number;
  setCgstRate: (v: number) => void;
  sgstRate: number;
  setSgstRate: (v: number) => void;
}

export const SubscriptionFormBillingCard: React.FC<SubscriptionFormBillingCardProps> = ({
  quantity, setQuantity,
  unitPrice, setUnitPrice,
  renewalPrice, setRenewalPrice,
  igstRate, setIgstRate,
  cgstRate, setCgstRate,
  sgstRate, setSgstRate,
}) => (
  <div style={{ ...s.card, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
      <Tag size={12} style={{ color: '#2563eb' }} />
      <h3 style={{ fontSize: '0.7rem', fontWeight: 800, color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        Billing & Invoice Terms
      </h3>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
      <div>
        <label style={s.label}>Quantity</label>
        <input type="number" min={1} value={quantity} onChange={e => setQuantity(Math.max(1, Number(e.target.value)))} placeholder="1" style={{ ...s.input, fontWeight: 700 }} />
      </div>
      <div>
        <label style={s.label}>Purchase (₹)</label>
        <input type="number" min={0} value={unitPrice} onChange={e => setUnitPrice(Number(e.target.value))} placeholder="0.00" style={{ ...s.input, fontWeight: 700 }} />
      </div>
      <div>
        <label style={s.label}>Renewal (₹)</label>
        <input type="number" min={0} value={renewalPrice || 0} onChange={e => setRenewalPrice(Number(e.target.value))} placeholder="0.00" style={{ ...s.input, fontWeight: 700 }} />
      </div>
      <div>
        <label style={s.label}>IGST (%)</label>
        <input type="number" min={0} max={28} value={igstRate} onChange={e => setIgstRate(Number(e.target.value))} style={s.input} />
      </div>
      <div>
        <label style={{ ...s.label, color: '#64748b' }}>CGST (%)</label>
        <input type="number" min={0} max={28} value={cgstRate} onChange={e => setCgstRate(Number(e.target.value))} style={s.input} />
      </div>
      <div>
        <label style={{ ...s.label, color: '#64748b' }}>SGST (%)</label>
        <input type="number" min={0} max={28} value={sgstRate} onChange={e => setSgstRate(Number(e.target.value))} style={s.input} />
      </div>
    </div>
  </div>
);
