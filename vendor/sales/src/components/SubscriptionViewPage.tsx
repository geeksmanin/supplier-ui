import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient, useToast, useMediaQuery, ConfirmModal, Button } from '@geeksman/core-ui';
import { ArrowLeft, AlertCircle, RefreshCw } from 'lucide-react';
import { Subscription } from './Subscriptions';
import { SubscriptionViewPageDesktop } from './SubscriptionViewPage.desktop';
import { SubscriptionViewPageMobile } from './SubscriptionViewPage.mobile';
import { RenewSubscriptionModal } from './RenewSubscriptionModal';
import { AssignSubscriptionModal } from './AssignSubscriptionModal';

export const SubscriptionViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);

  // Modals state
  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Preserve search params when navigating back
  const handleBack = useCallback(() => {
    navigate(`/subscriptions${window.location.search}`);
  }, [navigate]);

  // Navigate to edit form preserving search params
  const handleEdit = useCallback(() => {
    if (id) {
      navigate(`/subscriptions/${id}/edit${window.location.search}`);
    }
  }, [id, navigate]);

  // Fetch subscription by ID
  const fetchSubscription = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get(`/sales/subscriptions/${id}`);
      const sub = res.data?.data || res.data;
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

  // Fetch associated metadata (organisations, HR teams, staff)
  const fetchMetadata = useCallback(async () => {
    try {
      const [orgRes, teamRes, hrStaffRes, contactStaffRes] = await Promise.all([
        apiClient.get('/contacts/organisations', { params: { limit: 1000 } }).catch(() => ({ data: { data: [] } })),
        apiClient.get('/hr/teams', { params: { limit: 1000 } }).catch(() => ({ data: { data: [] } })),
        apiClient.get('/hr/staff').catch(() => ({ data: { data: [] } })),
        apiClient.get('/contacts/contacts', { params: { role: 'EMPLOYEE', limit: 1000 } }).catch(() => ({ data: { data: [] } }))
      ]);

      const orgs = orgRes.data?.data || orgRes.data || [];
      setOrganisations(Array.isArray(orgs) ? orgs : []);

      const teamList = teamRes.data?.data || teamRes.data || [];
      setTeams(Array.isArray(teamList) ? teamList : []);

      const hrStaff = hrStaffRes.data?.data || hrStaffRes.data || [];
      const contactStaff = contactStaffRes.data?.data || contactStaffRes.data || [];
      const staffMap = new Map();
      hrStaff.forEach((s: any) => {
        if (s.id) staffMap.set(String(s.id), s);
      });
      contactStaff.forEach((c: any) => {
        if (c.id && !staffMap.has(String(c.id))) {
          staffMap.set(String(c.id), c);
        }
      });
      setStaffList(Array.from(staffMap.values()));
    } catch (err) {
      console.error('Failed to fetch metadata:', err);
    }
  }, []);

  useEffect(() => {
    fetchSubscription();
    fetchMetadata();
  }, [fetchSubscription, fetchMetadata]);

  // Cancellation handler
  const handleConfirmCancel = async () => {
    if (!subscription) return;
    setActionLoading(true);
    try {
      await apiClient.post(`/sales/subscriptions/${subscription.id}/cancel`);
      showToast('Subscription cancelled successfully', 'success');
      setIsCancelModalOpen(false);
      fetchSubscription();
    } catch (err: any) {
      console.error('Failed to cancel subscription:', err);
      showToast(err?.response?.data?.message || 'Failed to cancel subscription', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Deletion handler
  const handleConfirmDelete = async () => {
    if (!subscription) return;
    setActionLoading(true);
    try {
      await apiClient.delete(`/sales/subscriptions/${subscription.id}`);
      showToast('Subscription deleted successfully', 'success');
      setIsDeleteModalOpen(false);
      handleBack();
    } catch (err: any) {
      console.error('Failed to delete subscription:', err);
      showToast(err?.response?.data?.message || 'Failed to delete subscription', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Skeleton view during hydration
  if (loading) {
    return (
      <div style={{ padding: isDesktop ? '1.5rem 2rem' : '1rem', width: '100%', boxSizing: 'border-box', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: '#e2e8f0', animation: 'subViewSkeletonPulse 1.4s infinite ease-in-out' }} />
          <div style={{ width: '220px', height: '26px', borderRadius: '6px', backgroundColor: '#e2e8f0', animation: 'subViewSkeletonPulse 1.4s infinite ease-in-out' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {[1, 2, 3, 4].map(idx => (
            <div
              key={idx}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}
            >
              <div style={{ width: '160px', height: '18px', borderRadius: '4px', backgroundColor: '#e2e8f0', animation: 'subViewSkeletonPulse 1.4s infinite ease-in-out' }} />
              <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? 'repeat(3, 1fr)' : '1fr', gap: '1rem' }}>
                <div style={{ height: '44px', borderRadius: '8px', backgroundColor: '#f1f5f9', animation: 'subViewSkeletonPulse 1.4s infinite ease-in-out' }} />
                <div style={{ height: '44px', borderRadius: '8px', backgroundColor: '#f1f5f9', animation: 'subViewSkeletonPulse 1.4s infinite ease-in-out' }} />
                <div style={{ height: '44px', borderRadius: '8px', backgroundColor: '#f1f5f9', animation: 'subViewSkeletonPulse 1.4s infinite ease-in-out' }} />
              </div>
            </div>
          ))}
        </div>
        <style>{`
          @keyframes subViewSkeletonPulse {
            0% { opacity: 0.6; }
            50% { opacity: 0.25; }
            100% { opacity: 0.6; }
          }
        `}</style>
      </div>
    );
  }

  // Error view
  if (error || !subscription) {
    return (
      <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
          <AlertCircle size={28} style={{ color: '#ef4444' }} />
        </div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem 0' }}>
          {error || 'Subscription Not Found'}
        </h2>
        <p style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: '420px', margin: '0 0 1.5rem 0' }}>
          The subscription you are trying to view does not exist or has been removed.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" onClick={handleBack} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ArrowLeft size={16} />
            <span>Back to Subscriptions</span>
          </Button>
          <Button variant="primary" onClick={fetchSubscription} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <RefreshCw size={16} />
            <span>Retry</span>
          </Button>
        </div>
      </div>
    );
  }

  const commonProps = {
    subscription,
    organisations,
    teams,
    staffList,
    onEdit: handleEdit,
    onRenew: () => setIsRenewModalOpen(true),
    onAssign: () => setIsAssignModalOpen(true),
    onCancel: () => setIsCancelModalOpen(true),
    onDelete: () => setIsDeleteModalOpen(true),
    onBack: handleBack,
  };

  return (
    <>
      {isDesktop ? (
        <SubscriptionViewPageDesktop {...commonProps} />
      ) : (
        <SubscriptionViewPageMobile {...commonProps} />
      )}

      {/* Renew Modal */}
      {isRenewModalOpen && (
        <RenewSubscriptionModal
          isOpen={isRenewModalOpen}
          onClose={() => setIsRenewModalOpen(false)}
          subscription={subscription}
          onSuccess={() => {
            setIsRenewModalOpen(false);
            fetchSubscription();
          }}
        />
      )}

      {/* Assign Modal */}
      {isAssignModalOpen && (
        <AssignSubscriptionModal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          subscription={subscription}
          teams={teams}
          staffList={staffList}
          onSuccess={() => {
            setIsAssignModalOpen(false);
            fetchSubscription();
          }}
        />
      )}

      {/* Cancel Confirmation Modal */}
      <ConfirmModal
        isOpen={isCancelModalOpen}
        title="Cancel Subscription License"
        message={`Are you sure you want to cancel subscription "${subscription.subscription_name}" (License: ${subscription.license_number})? All associated add-on sub-licenses will also be cancelled.`}
        confirmText="Confirm Cancel"
        variant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setIsCancelModalOpen(false)}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Subscription"
        message={`Are you sure you want to delete subscription "${subscription.subscription_name}" (License: ${subscription.license_number})? This action will soft-delete the subscription and remove it from all searches and listings.`}
        confirmText="Confirm Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
};
