import React, { useState, useEffect } from 'react';
import { useToast, useMediaQuery } from '@geeksman/core-ui';
import { useOrganisations } from '../../hooks/useOrganisations';
import { EnterpriseProfileDesktop } from './EnterpriseProfile.desktop';
import { EnterpriseProfileMobile } from './EnterpriseProfile.mobile';

export interface ProfileAddress {
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface ProfileDocument {
  id?: string;
  name: string;
  document_type: string;
  file_id: string;
  number: string;
  file_url?: string;
}

export interface EnterpriseProfileData {
  id: string;
  name: string;
  registration_number: string;
  tax_number: string;
  remark: string;
  logo: string;
  pan: string;
  gst: string;
  tan: string;
  billing_address: ProfileAddress;
  shipping_address: ProfileAddress;
  documents: ProfileDocument[];
}

export const EnterpriseProfile: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<EnterpriseProfileData>({
    id: '',
    name: '',
    registration_number: '',
    tax_number: '',
    remark: '',
    logo: '',
    pan: '',
    gst: '',
    tan: '',
    billing_address: {
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'India',
    },
    shipping_address: {
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'India',
    },
    documents: [],
  });

  const { fetchTenantProfile, fetchStatutory, updateTenantProfile } = useOrganisations();

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await fetchTenantProfile();
      if (data) {
        // Fetch statutory details separately (if mapped)
        let panVal = '';
        let gstVal = '';
        let tanVal = '';
        try {
          const stat = await fetchStatutory(data.id);
          if (stat) {
            panVal = stat.pan || '';
            gstVal = stat.gst || '';
            tanVal = stat.tan || '';
          }
        } catch (e) {
          console.warn('Failed to load statutory details:', e);
        }

        // Map billing and shipping addresses from preloaded list
        const addressesList = data.addresses || [];
        const billing = addressesList.find((a: any) => a.type === 'BILLING') || {
          address_line1: '',
          address_line2: '',
          city: '',
          state: '',
          postal_code: '',
          country: 'India',
        };
        const shipping = addressesList.find((a: any) => a.type === 'SHIPPING') || {
          address_line1: '',
          address_line2: '',
          city: '',
          state: '',
          postal_code: '',
          country: 'India',
        };

        setProfile({
          id: data.id,
          name: data.name || '',
          registration_number: data.registration_number?.String || data.registration_number || '',
          tax_number: data.tax_number?.String || data.tax_number || '',
          remark: data.remark?.String || data.remark || '',
          logo: data.logo?.String || data.logo || '',
          pan: panVal,
          gst: gstVal,
          tan: tanVal,
          billing_address: {
            address_line1: billing.address_line1 || '',
            address_line2: billing.address_line2 || '',
            city: billing.city || '',
            state: billing.state || '',
            postal_code: billing.postal_code || '',
            country: billing.country || 'India',
          },
          shipping_address: {
            address_line1: shipping.address_line1 || '',
            address_line2: shipping.address_line2 || '',
            city: shipping.city || '',
            state: shipping.state || '',
            postal_code: shipping.postal_code || '',
            country: shipping.country || 'India',
          },
          documents: data.documents || [],
        });
      }
    } catch (err) {
      console.error('Failed to fetch primary enterprise profile:', err);
      showToast('Failed to load profile details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSaveProfile = async (updatedData: EnterpriseProfileData) => {
    setSaving(true);
    try {
      // Send core fields, statutory fields, addresses, and documents together
      await updateTenantProfile({
        name: updatedData.name,
        registration_number: updatedData.registration_number,
        tax_number: updatedData.tax_number,
        remark: updatedData.remark,
        logo: updatedData.logo,
        gst: updatedData.gst,
        pan: updatedData.pan,
        tan: updatedData.tan,
        billing_address: updatedData.billing_address,
        shipping_address: updatedData.shipping_address,
        documents: updatedData.documents.map(d => ({
          name: d.name,
          document_type: d.document_type,
          file_id: d.file_id,
          number: d.number,
        })),
      });

      showToast('Enterprise Profile updated successfully', 'success');
      fetchProfile();
    } catch (err: any) {
      console.error('Failed to update enterprise profile:', err);
      showToast(err.response?.data?.message || 'Failed to update profile details', 'error');
    } finally {
      setSaving(false);
    }
  };

  const childProps = {
    loading,
    saving,
    profile,
    setProfile,
    handleSaveProfile,
    refreshProfile: fetchProfile,
  };

  return isDesktop ? (
    <EnterpriseProfileDesktop {...childProps} />
  ) : (
    <EnterpriseProfileMobile {...childProps} />
  );
};
