import React from 'react';
import { Button, Rewards3DIcon } from '@geeksman/core-ui';
import { Award, Flame, RefreshCw, Ban } from 'lucide-react';
import { rewardsStyles } from './OrganisationRewardsTab.styles';
import { ShimmerCardList } from '../common/ShimmerSkeleton';
import { OrganisationRewardsModals } from './OrganisationRewardsModals';
import type { UseOrganisationRewardsTabReturn } from './useOrganisationRewardsTab';

export const OrganisationRewardsTabMobile: React.FC<{ state: UseOrganisationRewardsTabReturn }> = ({ state }) => {
  const { statement, loading, filteredEntries, currentPage } = state;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ ...rewardsStyles.headerCard, flexDirection: 'column', alignItems: 'stretch', gap: '0.75rem', padding: '1rem' }}>
        <div style={rewardsStyles.balanceGroup}>
          <div style={rewardsStyles.iconBox}>
            <Rewards3DIcon width="100%" height="100%" />
          </div>
          <div>
            <div style={rewardsStyles.balanceLabel}>Available Reward Points</div>
            <div style={rewardsStyles.balanceVal}>
              {(statement?.closing_balance || 0).toLocaleString()} <span style={rewardsStyles.ptsText}>pts</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button
            type="button"
            variant="secondary"
            onClick={state.openDeductModal}
            disabled={(statement?.closing_balance || 0) <= 0}
            style={{ ...rewardsStyles.redeemBtn, flex: 1 }}
          >
            <Flame size={15} style={rewardsStyles.btnIcon} />
            Redeem
          </Button>
          <Button type="button" variant="primary" onClick={state.openAssignModal} style={{ flex: 1 }}>
            <Award size={15} style={rewardsStyles.btnIcon} />
            + Assign
          </Button>
          <button type="button" onClick={() => state.fetchStatement(currentPage)} title="Refresh" style={rewardsStyles.pageBtn}>
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {loading ? (
        <ShimmerCardList count={4} height={64} />
      ) : filteredEntries.length === 0 ? (
        <div style={{ ...rewardsStyles.emptyCol, padding: '2rem 1rem', backgroundColor: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
          <div style={rewardsStyles.emptyTitle}>No reward transactions found.</div>
          <Button type="button" variant="primary" onClick={state.openAssignModal} style={rewardsStyles.emptyActionBtn}>
            <Award size={15} style={rewardsStyles.btnIcon} />
            + Assign Reward Points
          </Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {filteredEntries.map((e) => {
            const isVoided = e.status === 'VOIDED';
            return (
              <div
                key={e.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: '0.75rem',
                  opacity: isVoided ? 0.7 : 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>{e.voucher_number}</span>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: e.entry_type === 'CREDIT' ? '#059669' : '#e11d48' }}>
                    {e.entry_type === 'CREDIT' ? `+${((e.credit_points ?? e.points) || 0).toLocaleString()}` : `-${((e.debit_points ?? e.points) || 0).toLocaleString()}`} pts
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b' }}>
                  <span>{new Date(e.transaction_date).toLocaleDateString()}</span>
                  <span>Bal: {e.running_balance.toLocaleString()} pts</span>
                </div>
                {e.narration && <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: 4 }}>{e.narration}</div>}
                {!isVoided && !e.is_reversal && e.voucher_id && (
                  <div style={{ marginTop: 6, display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => state.openVoidModal(e)} style={rewardsStyles.voidBtn}>
                      <Ban size={11} />
                      Void
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <OrganisationRewardsModals state={state} />
    </div>
  );
};
