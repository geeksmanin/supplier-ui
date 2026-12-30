import React, { useEffect, useState } from 'react';
import { Minus, Plus, Trash2, ShoppingBag, CheckCircle2, Loader2 } from 'lucide-react';
import { Select, resolveMediaUrl } from '@geeksman/core-ui';
import { useCustomerContacts } from '@geeksman/contacts';
import { useCustomerCart } from '../../../customer/cart/useCustomerCart';
import { useCustomerSales } from '../../../hooks/useCustomerSales';
import { useCartTaxSummary } from './useCartTaxSummary';
import { getSalesPortalPolicy, ORDERS_DISABLED_MESSAGE } from '../../../utils/salesPortalPolicy';

export interface SalesChatCartCardProps {
  onBrowseCatalog: () => void;
  onOrderPlaced: (orderNumber: string, totalAmount: number) => void;
  showToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const SalesChatCartCard: React.FC<SalesChatCartCardProps> = ({
  onBrowseCatalog,
  onOrderPlaced,
  showToast,
}) => {
  const { items, totalCount, updateQty, removeItem, clear } = useCustomerCart();
  const { fetchCustomerAddresses } = useCustomerContacts();
  const { createCustomerOrder } = useCustomerSales();
  const taxSummary = useCartTaxSummary(items);

  const [addresses, setAddresses] = useState<any[]>([]);
  const [billingAddress, setBillingAddress] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { allow_place_order: allowPlaceOrder } = getSalesPortalPolicy();

  const formatAddressString = (addr: any) =>
    [addr?.address_line1, addr?.address_line2, addr?.city, addr?.state, addr?.postal_code, addr?.country]
      .filter(Boolean)
      .join(', ');

  useEffect(() => {
    let mounted = true;
    fetchCustomerAddresses()
      .then((addrList) => {
        if (!mounted || !Array.isArray(addrList)) return;
        setAddresses(addrList);
        const defBilling =
          addrList.find((a: any) => a.type === 'BILLING' && a.is_default) ||
          addrList.find((a: any) => a.type === 'BILLING');
        const defShipping =
          addrList.find((a: any) => a.type === 'SHIPPING' && a.is_default) ||
          addrList.find((a: any) => a.type === 'SHIPPING');
        if (defBilling) setBillingAddress(`${defBilling.type}: ${formatAddressString(defBilling)}`);
        if (defShipping) setShippingAddress(`${defShipping.type}: ${formatAddressString(defShipping)}`);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [fetchCustomerAddresses]);

  const addressOptions = addresses.map((a: any) => {
    const label = `${a.type || 'ADDR'}: ${formatAddressString(a)}`;
    return { value: label, label };
  });

  const handlePlaceOrder = async () => {
    if (!allowPlaceOrder) {
      showToast?.(ORDERS_DISABLED_MESSAGE, 'info');
      return;
    }
    if (items.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      const orderNumber = `SO-${Math.floor(Date.now() / 1000)}`;
      const payload = {
        order: {
          order_number: orderNumber,
          company_id: '1',
          currency_code: 'INR',
          exchange_rate: 1.0,
          status: 'DRAFT',
          subtotal: taxSummary.subtotal,
          tax_amount: taxSummary.taxTotal,
          cgst_total: taxSummary.cgstTotal,
          sgst_total: taxSummary.sgstTotal,
          total_amount: taxSummary.grandTotal,
          notes: remarks.trim() || 'Placed via Orders Agent',
          billing_address_snapshot_json: billingAddress ? { address: billingAddress } : undefined,
          shipping_address_snapshot_json: shippingAddress ? { address: shippingAddress } : undefined,
        },
        lines: taxSummary.lines.map((line) => ({
          product_id: line.product_id ? String(line.product_id) : String(line.id),
          variant_id: line.variant_id ? String(line.variant_id) : '',
          sku: line.sku || '1 Pc',
          hsn_code_snapshot: line.hsnCode || undefined,
          product_name_snapshot: line.name,
          quantity: line.quantity,
          unit_price: line.price,
          tax_rate: line.taxRate,
          cgst_rate: line.cgstRate,
          sgst_rate: line.sgstRate,
          tax_amount: line.taxAmount,
          line_total: line.lineSubtotal,
          company_id: '1',
        })),
      };

      const res = await createCustomerOrder(payload);
      const createdNo = res?.order_number || orderNumber;
      await clear();
      showToast?.(`Order #${createdNo} placed successfully!`, 'success');
      onOrderPlaced(createdNo, taxSummary.grandTotal);
    } catch (err: any) {
      showToast?.(err?.message || 'Failed to place order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div
        style={{
          marginTop: '6px',
          padding: '12px',
          borderRadius: '10px',
          backgroundColor: '#f8fafc',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '13px', fontWeight: 600 }}>
          <ShoppingBag size={16} color="#008069" />
          Your cart is currently empty.
        </div>
        <button
          type="button"
          onClick={onBrowseCatalog}
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            backgroundColor: '#008069',
            color: '#ffffff',
            border: 'none',
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          🏷️ Browse Product Catalogue
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        marginTop: '6px',
        padding: '12px',
        borderRadius: '12px',
        backgroundColor: '#f8fafc',
        border: '1px solid #cbd5e1',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        minWidth: '260px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
          <ShoppingBag size={15} color="#008069" />
          Order Cart ({totalCount} {totalCount === 1 ? 'item' : 'items'})
        </div>
        <button
          type="button"
          onClick={() => clear()}
          style={{
            background: 'none',
            border: 'none',
            color: '#dc2626',
            fontSize: '11px',
            fontWeight: 600,
            cursor: 'pointer',
            padding: '2px 4px',
          }}
        >
          Empty
        </button>
      </div>

      {/* Cart Item Rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {taxSummary.lines.map((item) => {
          const imgSrc = item.image_url ? resolveMediaUrl(item.image_url) : '';
          return (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px',
                borderRadius: '8px',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
              }}
            >
              {imgSrc && (
                <img
                  src={imgSrc}
                  alt={item.name}
                  style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                />
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.name}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                  ₹{Number(item.price || 0).toLocaleString('en-IN')} × {item.quantity} = <strong style={{ color: '#008069' }}>₹{item.lineSubtotal.toLocaleString('en-IN')}</strong>
                  {item.hsnCode ? ` • HSN ${item.hsnCode}` : ''}
                  {item.taxRate > 0 ? ` • GST ${item.taxRate}%` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                <button
                  type="button"
                  aria-label={`Decrease ${item.name}`}
                  onClick={() => updateQty(item.id, item.quantity - 1)}
                  style={{ width: '24px', height: '24px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Minus size={12} />
                </button>
                <span style={{ minWidth: '18px', textAlign: 'center', fontSize: '12px', fontWeight: 700 }}>{item.quantity}</span>
                <button
                  type="button"
                  aria-label={`Increase ${item.name}`}
                  onClick={() => updateQty(item.id, item.quantity + 1)}
                  style={{ width: '24px', height: '24px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Plus size={12} />
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => removeItem(item.id)}
                  style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', padding: '4px', display: 'flex' }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delivery & Billing Selectors */}
      {addressOptions.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <Select
            value={billingAddress}
            onChange={(val) => setBillingAddress(String(val || ''))}
            placeholder="Select Billing Address"
            options={addressOptions}
          />
          <Select
            value={shippingAddress}
            onChange={(val) => setShippingAddress(String(val || ''))}
            placeholder="Select Shipping Address"
            options={addressOptions}
          />
        </div>
      )}

      {/* Remarks */}
      <input
        type="text"
        value={remarks}
        onChange={(e) => setRemarks(e.target.value)}
        placeholder="Order remarks (optional)..."
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '7px 10px',
          borderRadius: '8px',
          border: '1px solid #cbd5e1',
          backgroundColor: '#ffffff',
          fontSize: '12px',
          outline: 'none',
        }}
      />

      {/* Tax Breakdown & Total */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '6px', borderTop: '1px solid #e2e8f0', fontSize: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
          <span>Subtotal</span>
          <span>₹{taxSummary.subtotal.toLocaleString('en-IN')}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
          <span>GST / Tax (HSN)</span>
          <span>
            {taxSummary.loadingTax
              ? 'Calculating...'
              : `₹${taxSummary.taxTotal.toLocaleString('en-IN')}`}
          </span>
        </div>
      </div>

      {/* Total & Place Order */}
      {!allowPlaceOrder && (
        <div
          data-testid="orders-disabled-banner"
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: '#fef3c7',
            border: '1px solid #fcd34d',
            color: '#92400e',
            fontSize: '12px',
            fontWeight: 600,
            lineHeight: 1.4,
          }}
        >
          {ORDERS_DISABLED_MESSAGE}
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '6px', borderTop: '1px dashed #cbd5e1' }}>
        <div>
          <div style={{ fontSize: '11px', color: '#64748b' }}>Total Order Value (incl. GST)</div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#008069' }}>
            ₹{taxSummary.grandTotal.toLocaleString('en-IN')}
          </div>
        </div>
        <button
          type="button"
          disabled={submitting || !allowPlaceOrder}
          onClick={handlePlaceOrder}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '9px 16px',
            borderRadius: '8px',
            backgroundColor: submitting || !allowPlaceOrder ? '#94a3b8' : '#008069',
            color: '#ffffff',
            border: 'none',
            fontSize: '13px',
            fontWeight: 600,
            cursor: submitting || !allowPlaceOrder ? 'not-allowed' : 'pointer',
          }}
        >
          {submitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={15} />}
          {submitting ? 'Placing...' : allowPlaceOrder ? 'Place Order' : 'Orders Paused'}
        </button>
      </div>
    </div>
  );
};
