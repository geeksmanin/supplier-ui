import React from 'react';
import { OrderCartSelect } from './OrderCartSelect';
import type { OrderCartAddressModalProps } from './OrderCartAddressModal';

export const OrderCartAddressModalDesktop: React.FC<OrderCartAddressModalProps> = ({
  showAddressModal,
  setShowAddressModal,
  newAddressType,
  setNewAddressType,
  newAddressLine1,
  setNewAddressLine1,
  newAddressLine2,
  setNewAddressLine2,
  newAddressCity,
  setNewAddressCity,
  newAddressState,
  setNewAddressState,
  newAddressPostalCode,
  setNewAddressPostalCode,
  newAddressCountry,
  setNewAddressCountry,
  newAddressIsDefault,
  setNewAddressIsDefault,
  isSubmittingAddress,
  onQuickAddAddress,
  styles,
}) => {
  if (!showAddressModal) return null;

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalCard}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h3 style={{ ...styles.asideTitle, margin: 0 }}>Quick Add Address</h3>
          <button
            onClick={() => setShowAddressModal(false)}
            style={{ background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)', lineHeight: 1 }}
          >
            &times;
          </button>
        </div>
        <form onSubmit={onQuickAddAddress} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>Address Type</label>
            <OrderCartSelect
              styles={styles}
              value={newAddressType}
              onChange={(val) => setNewAddressType(val as any)}
              placeholder="-- Select Address Type --"
              options={[
                { value: 'BILLING', label: 'Billing Address' },
                { value: 'SHIPPING', label: 'Shipping Address' },
                { value: 'OFFICE', label: 'Office Address' },
                { value: 'WAREHOUSE', label: 'Warehouse Address' },
              ]}
            />
          </div>

          <div>
            <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>Address Line 1 *</label>
            <input
              type="text"
              required
              value={newAddressLine1}
              onChange={(e) => setNewAddressLine1(e.target.value)}
              placeholder="Street, Company name, c/o"
              style={styles.modalInput}
            />
          </div>

          <div>
            <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>Address Line 2</label>
            <input
              type="text"
              value={newAddressLine2}
              onChange={(e) => setNewAddressLine2(e.target.value)}
              placeholder="Apartment, suite, unit, building, floor"
              style={styles.modalInput}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>City *</label>
              <input
                type="text"
                required
                value={newAddressCity}
                onChange={(e) => setNewAddressCity(e.target.value)}
                style={styles.modalInput}
              />
            </div>
            <div>
              <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>State</label>
              <input
                type="text"
                value={newAddressState}
                onChange={(e) => setNewAddressState(e.target.value)}
                style={styles.modalInput}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>Postal Code</label>
              <input
                type="text"
                value={newAddressPostalCode}
                onChange={(e) => setNewAddressPostalCode(e.target.value)}
                style={styles.modalInput}
              />
            </div>
            <div>
              <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>Country *</label>
              <input
                type="text"
                required
                value={newAddressCountry}
                onChange={(e) => setNewAddressCountry(e.target.value)}
                style={styles.modalInput}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
            <input
              type="checkbox"
              id="is_default"
              checked={newAddressIsDefault}
              onChange={(e) => setNewAddressIsDefault(e.target.checked)}
              style={{ width: '16px', height: '16px' }}
            />
            <label htmlFor="is_default" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Set as default address</label>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setShowAddressModal(false)}
              style={styles.modalCancelBtn}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingAddress}
              style={{
                ...styles.modalSubmitBtn,
                cursor: isSubmittingAddress ? 'not-allowed' : 'pointer',
                opacity: isSubmittingAddress ? 0.7 : 1,
              }}
            >
              {isSubmittingAddress ? 'Saving...' : 'Save Address'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
