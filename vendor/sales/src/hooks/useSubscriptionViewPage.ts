import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@geeksman/core-ui';
import { useOrganisations, useContacts } from '@geeksman/contacts';
import {
  fetchSubscriptionById,
  deleteSubscriptionRecord,
  fetchHRTeamsList,
  fetchHRStaffList,
} from './useSubscription';
import { useSubscriptionManagement } from './useSubscriptionManagement';
import { Subscription } from '../components/Subscriptions';

export function useSubscriptionViewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { organisations: hookOrgs } = useOrganisations({ autoFetch: true, limit: 1000 });
  const { fetchContacts } = useContacts();
  const { cancelSubscription } = useSubscriptionManagement();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [teams, setTeams] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [showMoreActions, setShowMoreActions] = useState(false);

  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleBack = useCallback(() => {
    navigate(`/subscriptions${window.location.search}`);
  }, [navigate]);

  const handleEdit = useCallback(() => {
    if (id) {
      navigate(`/subscriptions/${id}/edit${window.location.search}`);
    }
  }, [id, navigate]);

  const handleNavigate = useCallback((path: string) => {
    navigate(path);
  }, [navigate]);

  const handleCopyLicense = useCallback(() => {
    if (subscription?.license_number) {
      navigator.clipboard.writeText(subscription.license_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [subscription?.license_number]);

  const fetchSubscription = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const body = await fetchSubscriptionById(id);
      const sub = body?.data || body;
      if (sub) {
        setSubscription(sub);
      } else {
        setError('Subscription not found');
      }
    } catch (err: any) {
      console.error('Failed to load subscription:', err);
      setError(err?.response?.data?.message || err?.message || 'Failed to load subscription details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchMetadata = useCallback(async () => {
    try {
      const [teamList, hrStaff, contactStaffRes] = await Promise.all([
        fetchHRTeamsList(1000).catch(() => []),
        fetchHRStaffList().catch(() => []),
        fetchContacts('/contacts/contacts', { role: 'EMPLOYEE', limit: 1000 }).catch(() => ({ data: [] })),
      ]);

      setTeams(teamList);

      const contactStaff = contactStaffRes.data || [];
      const staffMap = new Map();
      hrStaff.forEach((s: any) => {
        if (s.id) staffMap.set(String(s.id), s);
      });
      (Array.isArray(contactStaff) ? contactStaff : []).forEach((c: any) => {
        if (c.id && !staffMap.has(String(c.id))) {
          staffMap.set(String(c.id), c);
        }
      });
      setStaffList(Array.from(staffMap.values()));
    } catch (err) {
      console.error('Failed to fetch metadata:', err);
    }
  }, [fetchContacts]);

  useEffect(() => {
    fetchSubscription();
    fetchMetadata();
  }, [fetchSubscription, fetchMetadata]);

  const handleConfirmCancel = useCallback(async () => {
    if (!subscription) return;
    try {
      await cancelSubscription(subscription.id, 'Subscription cancelled');
      showToast('Subscription cancelled successfully', 'success');
      setIsCancelModalOpen(false);
      fetchSubscription();
    } catch (err: any) {
      console.error('Failed to cancel subscription:', err);
      showToast(err?.response?.data?.message || 'Failed to cancel subscription', 'error');
    }
  }, [subscription, cancelSubscription, showToast, fetchSubscription]);

  const handleConfirmDelete = useCallback(async () => {
    if (!subscription) return;
    try {
      await deleteSubscriptionRecord(subscription.id);
      showToast('Subscription deleted successfully', 'success');
      setIsDeleteModalOpen(false);
      handleBack();
    } catch (err: any) {
      console.error('Failed to delete subscription:', err);
      showToast(err?.response?.data?.message || 'Failed to delete subscription', 'error');
    }
  }, [subscription, showToast, handleBack]);

  return {
    loading,
    error,
    subscription,
    organisations: hookOrgs || [],
    teams,
    staffList,
    copied,
    showMoreActions,
    setShowMoreActions,
    isRenewModalOpen,
    setIsRenewModalOpen,
    isAssignModalOpen,
    setIsAssignModalOpen,
    isCancelModalOpen,
    setIsCancelModalOpen,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    handleBack,
    handleEdit,
    handleNavigate,
    handleCopyLicense,
    fetchSubscription,
    handleConfirmCancel,
    handleConfirmDelete,
  };
}
