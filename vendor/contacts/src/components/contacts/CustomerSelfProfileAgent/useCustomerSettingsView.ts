import { useState, useEffect, useCallback } from 'react';
import { getCurrentUser, useToast } from '@geeksman/core-ui';
import { useCustomerContacts } from '../../../hooks/useCustomerContacts';
import { useCustomerOrganisations } from '../../organisations/hooks/useCustomerOrganisations';
import { logoutCustomer } from '../../../hooks/useContactsAuth';

export function useCustomerSettingsView(navigate: (path: string) => void) {
  const { showToast } = useToast();
  const currentUser = getCurrentUser();
  const { fetchOrganisationProfile, fetchCustomerProfile } = useCustomerContacts();
  const { activeOrganisation } = useCustomerOrganisations();

  const [selfProfile, setSelfProfile] = useState({
    display_name: currentUser?.userName || 'Customer Account',
    email: currentUser?.userEmail || '',
    phone: '',
    photo: '',
  });

  const [orgData, setOrgData] = useState({
    legal_name: '',
    trade_name: '',
    gstin: '',
    pan: '',
    billing_address: '',
  });

  useEffect(() => {
    if (activeOrganisation) {
      setOrgData((prev) => ({
        ...prev,
        legal_name: activeOrganisation.name || prev.legal_name,
        trade_name: activeOrganisation.trade_name || prev.trade_name,
        gstin: activeOrganisation.gstin || prev.gstin,
        pan: activeOrganisation.pan || prev.pan,
      }));
    }
  }, [activeOrganisation]);

  useEffect(() => {
    let isMounted = true;

    const loadSelfProfile = async () => {
      try {
        const prof = await fetchCustomerProfile();
        if (isMounted && prof) {
          setSelfProfile({
            display_name: prof.display_name || currentUser?.userName || 'Customer Account',
            email: prof.email || currentUser?.userEmail || '',
            phone: prof.mobile || prof.phone || '',
            photo: prof.photo || '',
          });
        }
      } catch (err) {
        console.warn('Error fetching self profile:', err);
      }
    };

    const loadOrg = async () => {
      try {
        const custId = localStorage.getItem('active_customer_id');
        if (!custId) return;
        const data = await fetchOrganisationProfile(custId);
        if (isMounted && data) {
          setOrgData({
            legal_name: data.legal_name || data.name || '',
            trade_name: data.trade_name || '',
            gstin: data.gstin || data.tax_id || '',
            pan: data.pan || '',
            billing_address: data.billing_address || data.address || '',
          });
        }
      } catch (err) {
        console.warn('Error fetching organisation details:', err);
      }
    };

    void loadSelfProfile();
    void loadOrg();
    return () => {
      isMounted = false;
    };
  }, [fetchOrganisationProfile, fetchCustomerProfile]);

  const handleLogout = useCallback(() => {
    logoutCustomer();
    localStorage.removeItem('active_customer_id');
    localStorage.removeItem('active_customer_name');
    showToast('Logged out successfully', 'info');
    navigate('/login');
  }, [navigate, showToast]);

  return {
    currentUser,
    selfProfile,
    orgData,
    showToast,
    handleLogout,
  };
}
