import React from 'react';
import { Calendar, RefreshCw, Tag } from 'lucide-react';
import { subFormStyles as s } from './SubscriptionForm.styles';

interface SubscriptionFormBillingRowDesktopProps {
  startDate: string;
  setStartDate: (v: string) => void;
  endDate: string;
  setEndDate: (v: string) => void;
  handleSetDuration: (months: number) => void;
  quantity: number;
  setQuantity: (v: number) => void;
  unitPrice: number;
  setUnitPrice: (v: number) => void;
  renewalPrice: number;
  setRenewalPrice: (v: number) => void;
  cgstRate: number;
  setCgstRate: (v: number) => void;
  sgstRate: number;
  setSgstRate: (v: number) => void;
  igstRate: number;
  setIgstRate: (v: number) => void;
}

const DURATION_PRESETS = [
  { label: '+1M', months: 1 },
  { label: '+3M', months: 3 },
  { label: '+6M', months: 6 },
  { label: '+1Y', months: 12 },
  { label: '+2Y', months: 24 },
  { label: '+3Y', months: 36 },
];

export const SubscriptionFormBillingRowDesktop: React.FC<SubscriptionFormBillingRowDesktopProps> = ({
  startDate, setStartDate,
  endDate, setEndDate,
  handleSetDuration,
  quantity, setQuantity,
  unitPrice, setUnitPrice,
  renewalPrice, setRenewalPrice,
  cgstRate, setCgstRate,
  sgstRate, setSgstRate,
  igstRate, setIgstRate,
}) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr 0.65fr 0.8fr 0.8fr 1.1fr', gap: '0.75rem', alignItems: 'flex-start' }}>
    <div>
      <label style={s.label}>
        <Calendar size={11} style={{ display: 'inline', marginRight: '3px', verticalAlign: 'middle' }} />
        Activation Start Date
      </label>
      <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={s.input} />
    </div>

    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
        <label style={s.label}>
          <Calendar size={11} style={{ display: 'inline', marginRight: '3px', verticalAlign: 'middle' }} />
          Expiration Date
        </label>
        <div style={{ display: 'flex', gap: '3px' }}>
          {DURATION_PRESETS.map(p => (
            <button
              key={p.label}
              type="button"
              onClick={() => handleSetDuration(p.months)}
              style={{
                backgroundColor: '#f1f5f9',
                border: '1px solid #cbd5e1',
                borderRadius: '3px',
                padding: '1px 4px',
                fontSize: '0.62rem',
                fontWeight: 700,
                color: '#334155',
                cursor: 'pointer',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={s.input} />
    </div>

    <div>
      <label style={s.label}>Quantity</label>
      <input
        type="number"
        min={1}
        value={quantity}
        onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
        placeholder="1"
        style={{ ...s.input, fontWeight: 700 }}
      />
    </div>

    <div>
      <label style={s.label}>
        <Tag size={11} style={{ display: 'inline', marginRight: '3px', verticalAlign: 'middle' }} />
        Unit Price (₹)
      </label>
      <input
        type="number"
        min={0}
        value={unitPrice}
        onChange={e => setUnitPrice(Number(e.target.value))}
        placeholder="0.00"
        style={{ ...s.input, fontWeight: 700 }}
      />
    </div>

    <div>
      <label style={s.label}>
        <RefreshCw size={11} style={{ display: 'inline', marginRight: '3px', verticalAlign: 'middle' }} />
        Renewal Price (₹)
      </label>
      <input
        type="number"
        min={0}
        value={renewalPrice || 0}
        onChange={e => setRenewalPrice(Number(e.target.value))}
        placeholder="0.00"
        style={{ ...s.input, fontWeight: 700 }}
      />
    </div>

    <div>
      <label style={{ ...s.label, color: '#64748b' }}>GST Rates (%)</label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
        {[
          { label: 'CGST', value: cgstRate, set: setCgstRate },
          { label: 'SGST', value: sgstRate, set: setSgstRate },
          { label: 'IGST', value: igstRate, set: setIgstRate },
        ].map(({ label, value, set }) => (
          <div key={label}>
            <input
              type="number"
              min={0}
              max={28}
              value={value}
              onChange={e => set(Number(e.target.value))}
              placeholder={label}
              title={label}
              style={{ ...s.input, height: '34px', padding: '0.25rem 0.2rem', fontSize: '0.78rem', textAlign: 'center' }}
            />
          </div>
        ))}
      </div>
    </div>
  </div>
);
