import React from 'react';
import { Button } from '@geeksman/core-ui';
import { rewardsStyles } from './OrganisationRewardsTab.styles';
import type { UseOrganisationRewardsTabReturn } from './useOrganisationRewardsTab';

export const OrganisationRewardsModalsDesktop: React.FC<{ state: UseOrganisationRewardsTabReturn }> = ({ state }) => (
  <>
    {state.assignModalOpen && (
      <div style={rewardsStyles.modalOverlay}>
        <div style={rewardsStyles.modalCard}>
          <h3 style={rewardsStyles.modalTitle}>Assign Points to {state.organisationName}</h3>
          <p style={rewardsStyles.modalSubtitle}>Credit organisation loyalty ledger &amp; debit system liability</p>

          <form onSubmit={state.handleAssignSubmit} style={rewardsStyles.modalForm}>
            <div>
              <label style={rewardsStyles.inputLabel}>Points to Credit *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="e.g. 500"
                value={state.assignPoints}
                onChange={(e) => state.setAssignPoints(e.target.value)}
                required
                style={rewardsStyles.inputField}
              />
            </div>

            <div>
              <label style={rewardsStyles.inputLabel}>Reference / Order ID</label>
              <input
                type="text"
                placeholder="e.g. SO-10023"
                value={state.assignReference}
                onChange={(e) => state.setAssignReference(e.target.value)}
                style={rewardsStyles.inputField}
              />
            </div>

            <div>
              <label style={rewardsStyles.inputLabel}>Narration / Reason</label>
              <textarea
                rows={2}
                placeholder="e.g. Festival purchase loyalty bonus"
                value={state.assignNarration}
                onChange={(e) => state.setAssignNarration(e.target.value)}
                style={rewardsStyles.inputField}
              />
            </div>

            <div style={rewardsStyles.modalActions}>
              <Button type="button" variant="secondary" onClick={() => state.setAssignModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={state.assignSubmitting}>Confirm &amp; Credit</Button>
            </div>
          </form>
        </div>
      </div>
    )}

    {state.deductModalOpen && (
      <div style={rewardsStyles.modalOverlay}>
        <div style={rewardsStyles.modalCard}>
          <h3 style={rewardsStyles.modalTitle}>Redeem / Deduct Points from {state.organisationName}</h3>
          <p style={rewardsStyles.modalSubtitle}>
            Available Balance: <strong>{(state.statement?.closing_balance || 0).toLocaleString()} pts</strong>
          </p>

          <form onSubmit={state.handleDeductSubmit} style={rewardsStyles.modalForm}>
            <div>
              <label style={rewardsStyles.inputLabel}>Points to Redeem *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={state.statement?.closing_balance || 0}
                placeholder="e.g. 200"
                value={state.deductPoints}
                onChange={(e) => state.setDeductPoints(e.target.value)}
                required
                style={rewardsStyles.inputField}
              />
            </div>

            <div>
              <label style={rewardsStyles.inputLabel}>Reference / Invoice ID</label>
              <input
                type="text"
                placeholder="e.g. INV-9901"
                value={state.deductReference}
                onChange={(e) => state.setDeductReference(e.target.value)}
                style={rewardsStyles.inputField}
              />
            </div>

            <div>
              <label style={rewardsStyles.inputLabel}>Narration / Reason</label>
              <textarea
                rows={2}
                placeholder="e.g. Redeemed for discount on invoice INV-9901"
                value={state.deductNarration}
                onChange={(e) => state.setDeductNarration(e.target.value)}
                style={rewardsStyles.inputField}
              />
            </div>

            <div style={rewardsStyles.modalActions}>
              <Button type="button" variant="secondary" onClick={() => state.setDeductModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={state.deductSubmitting} style={rewardsStyles.dangerSubmitBtn}>Confirm &amp; Redeem</Button>
            </div>
          </form>
        </div>
      </div>
    )}

    {state.voidModalOpen && state.selectedEntryToVoid && (
      <div style={rewardsStyles.modalOverlay}>
        <div style={rewardsStyles.modalCard}>
          <h3 style={rewardsStyles.modalTitle}>Void Transaction: {state.selectedEntryToVoid.voucher_number}</h3>
          <p style={rewardsStyles.modalSubtitle}>
            This will create a double-entry reversing voucher in the ledger. Please state the reason for audit compliance.
          </p>

          <form onSubmit={state.handleVoidSubmit} style={rewardsStyles.modalForm}>
            <div>
              <label style={rewardsStyles.inputLabel}>Reason for Voiding *</label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Inadvertent duplicate entry / Order cancelled / Customer dispute resolution"
                value={state.voidReason}
                onChange={(e) => state.setVoidReason(e.target.value)}
                style={rewardsStyles.inputField}
              />
            </div>

            <div style={rewardsStyles.modalActions}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  state.setVoidModalOpen(false);
                  state.setSelectedEntryToVoid(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={state.voidSubmitting} style={rewardsStyles.dangerSubmitBtn}>Confirm &amp; Void Transaction</Button>
            </div>
          </form>
        </div>
      </div>
    )}
  </>
);
