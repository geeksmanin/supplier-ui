import React from 'react';
import { Tag } from 'lucide-react';
import type { DesiredResourceItem } from '../hooks/useRenewSubscriptionModal';

interface RenewSubscriptionComparisonBoxProps {
  pricingResult: any;
  desiredResources: DesiredResourceItem[];
}

export const RenewSubscriptionComparisonBox: React.FC<RenewSubscriptionComparisonBoxProps> = ({
  pricingResult,
  desiredResources,
}) => {
  if (!pricingResult) return null;

  return (
    <div style={{
      backgroundColor: '#f8fafc',
      borderRadius: '12px',
      border: '1.5px solid #dbeafe',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '0.65rem 1rem',
        backgroundColor: '#eff6ff',
        borderBottom: '1px solid #bfdbfe',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Tag size={15} color="#2563eb" />
          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e3a8a' }}>
            Rate Comparison: Current Catalog vs Stored Price
          </span>
        </div>
        {pricingResult.savings > 0 ? (
          <span style={{
            fontSize: '0.72rem',
            fontWeight: 800,
            backgroundColor: '#dcfce7',
            color: '#15803d',
            padding: '2px 8px',
            borderRadius: '12px',
            border: '1px solid #86efac',
          }}>
            Customer Saves ₹{Number(pricingResult.savings).toLocaleString('en-IN')}
          </span>
        ) : (
          <span style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            backgroundColor: '#f1f5f9',
            color: '#475569',
            padding: '2px 8px',
            borderRadius: '12px',
          }}>
            Contract Rates Active
          </span>
        )}
      </div>

      <div style={{ padding: '0.75rem 1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
          <thead>
            <tr style={{ borderBottom: '1.5px solid #e2e8f0', textAlign: 'left', color: '#64748b', fontSize: '0.7rem' }}>
              <th style={{ padding: '0.35rem 0' }}>Plan / Resource</th>
              <th style={{ padding: '0.35rem 0.5rem', textAlign: 'right' }}>Current Price</th>
              <th style={{ padding: '0.35rem 0.5rem', textAlign: 'right' }}>Stored Price</th>
              <th style={{ padding: '0.35rem 0', textAlign: 'right', color: '#16a34a' }}>Applied Rate</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
              <td style={{ padding: '0.5rem 0', fontWeight: 700, color: '#0f172a' }}>
                Base Contract (Annual)
              </td>
              <td style={{ padding: '0.5rem 0.5rem', textAlign: 'right', color: '#64748b' }}>
                ₹{Number(pricingResult.current_base_price || pricingResult.base_renewal_price || 0).toLocaleString('en-IN')}
              </td>
              <td style={{ padding: '0.5rem 0.5rem', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                ₹{Number(pricingResult.stored_base_price || pricingResult.base_renewal_price || 0).toLocaleString('en-IN')}
              </td>
              <td style={{ padding: '0.5rem 0', textAlign: 'right', fontWeight: 800, color: '#16a34a' }}>
                ₹{Number(pricingResult.applied_base_price || pricingResult.stored_base_price || pricingResult.base_renewal_price || 0).toLocaleString('en-IN')}
              </td>
            </tr>

            {((pricingResult.resources && pricingResult.resources.length > 0) ? pricingResult.resources : desiredResources).map((r: any) => {
              const name = r.display_name || r.resource_type || r.resource_code || 'Resource';
              const desired = r.desired_quantity || r.desired_qty || 0;
              const currentRate = r.current_renewal_rate || r.renewal_rate || 0;
              const storedRate = r.stored_renewal_rate || r.renewal_rate || 0;
              const appliedRate = r.applied_rate || storedRate;

              return (
                <tr key={r.resource_type || r.resource_code} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.45rem 0', color: '#334155' }}>
                    <span style={{ fontWeight: 600 }}>{name}</span>
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', marginLeft: '4px' }}>
                      ({desired} seat{desired !== 1 ? 's' : ''})
                    </span>
                  </td>
                  <td style={{ padding: '0.45rem 0.5rem', textAlign: 'right', color: '#64748b' }}>
                    ₹{Number(currentRate).toLocaleString('en-IN')}/seat
                  </td>
                  <td style={{ padding: '0.45rem 0.5rem', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                    ₹{Number(storedRate).toLocaleString('en-IN')}/seat
                  </td>
                  <td style={{ padding: '0.45rem 0', textAlign: 'right', fontWeight: 800, color: '#16a34a' }}>
                    ₹{Number(appliedRate).toLocaleString('en-IN')}/seat
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '0.85rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.35rem',
        fontSize: '0.8rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
          <span>Current Catalog Total (Standard):</span>
          <span style={{ textDecoration: pricingResult.savings > 0 ? 'line-through' : 'none' }}>
            ₹{Number(pricingResult.current_total_amount || pricingResult.current_subtotal || pricingResult.subtotal || 0).toLocaleString('en-IN')}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
          <span>Stored Custom Subtotal:</span>
          <span style={{ fontWeight: 700, color: '#1e293b' }}>
            ₹{Number(pricingResult.applied_subtotal || pricingResult.stored_subtotal || pricingResult.subtotal || 0).toLocaleString('en-IN')}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
          <span>GST ({pricingResult.tax_rate || 18}%):</span>
          <span style={{ fontWeight: 700, color: '#1e293b' }}>
            ₹{Number(pricingResult.tax_amount || 0).toLocaleString('en-IN')}
          </span>
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          paddingTop: '6px',
          borderTop: '1.5px solid #cbd5e1',
          marginTop: '2px',
          alignItems: 'baseline',
        }}>
          <span style={{ fontSize: '0.92rem', fontWeight: 900, color: '#0f172a' }}>
            Total Renewal Payable:
          </span>
          <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#16a34a' }}>
            ₹{Number(pricingResult.total_amount || 0).toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </div>
  );
};
