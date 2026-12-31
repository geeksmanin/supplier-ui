import { useState, useCallback } from 'react';
import { useToast, UIRegistry } from '@geeksman/core-ui';

export function useRewardsLedger() {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const fetchRewardsStatement = useCallback(async (params: any) => {
    setLoading(true);
    try {
      const bridgeFn = UIRegistry.getPartyDataBridge().fetchRewardsStatement;
      if (!bridgeFn) return null;
      return (await bridgeFn(params)) || null;
    } catch (err: any) {
      console.error('fetchRewardsStatement error:', err);
      showToast(err.response?.data?.message || 'Failed to load rewards statement', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const assignRewards = useCallback(async (payload: any) => {
    try {
      const bridgeFn = UIRegistry.getPartyDataBridge().assignRewards;
      if (!bridgeFn) throw new Error('Rewards service not registered');
      const data = await bridgeFn(payload);
      showToast('Reward points assigned successfully!', 'success');
      return data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to assign rewards';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const deductRewards = useCallback(async (payload: any) => {
    try {
      const bridgeFn = UIRegistry.getPartyDataBridge().deductRewards;
      if (!bridgeFn) throw new Error('Rewards service not registered');
      const data = await bridgeFn(payload);
      showToast('Reward points redeemed successfully!', 'success');
      return data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to redeem rewards';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const voidRewardsVoucher = useCallback(async (voucherId: string, payload: any) => {
    try {
      const bridgeFn = UIRegistry.getPartyDataBridge().voidRewardsVoucher;
      if (!bridgeFn) throw new Error('Rewards service not registered');
      const data = await bridgeFn(voucherId, payload);
      showToast('Rewards entry voided successfully', 'success');
      return data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to void rewards voucher';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  return {
    loading,
    fetchRewardsStatement,
    assignRewards,
    deductRewards,
    voidRewardsVoucher,
  };
}
