import React from 'react';
import { MobileBottomBanner } from '@geeksman/core-ui';
import { OrderCartSelect } from './OrderCartSelect';
import type { OrderCartAddressModalProps } from './OrderCartAddressModal';

export const OrderCartAddressModalMobile: React.FC<OrderCartAddressModalProps> = ({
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
}) => (
  <MobileBottomBanner
    isOpen={showAddressModal}
    onClose={() => setShowAddressModal(false)}
    title="Quick Add Address"
  >
    <form onSubmit={onQuickAddAddress} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', padding: '0.25rem 0 1rem' }}>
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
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
          id="is_default_mobile"
          checked={newAddressIsDefault}
          onChange={(e) => setNewAddressIsDefault(e.target.checked)}
          style={{ width: '16px', height: '16px' }}
        />
        <label htmlFor="is_default_mobile" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Set as default address</label>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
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
  </MobileBottomBanner>
);
