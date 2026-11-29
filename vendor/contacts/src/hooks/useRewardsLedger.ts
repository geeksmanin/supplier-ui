import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export function useRewardsLedger() {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const fetchRewardsStatement = useCallback(async (params: any) => {
    setLoading(true);
    try {
      const res = await apiClient.get('/payment/payments/rewards/party/statement', { params });
      return res.data?.data || null;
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
      const res = await apiClient.post('/payment/payments/rewards/assign', payload);
      showToast('Reward points assigned successfully!', 'success');
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to assign rewards';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const deductRewards = useCallback(async (payload: any) => {
    try {
      const res = await apiClient.post('/payment/payments/rewards/deduct', payload);
      showToast('Reward points redeemed successfully!', 'success');
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to redeem rewards';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const voidRewardsVoucher = useCallback(async (voucherId: string, payload: any) => {
    try {
      const res = await apiClient.post(`/payment/payments/rewards/vouchers/${voucherId}/void`, payload);
      showToast('Rewards entry voided successfully', 'success');
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to void rewards voucher';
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
