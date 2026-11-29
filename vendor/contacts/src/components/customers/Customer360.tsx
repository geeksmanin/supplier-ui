import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useMediaQuery, Loader } from '@geeksman/core-ui';
import { useCustomer360 } from '../../hooks/useCustomer360';
import { Customer360Desktop } from './Customer360.desktop';
import { Customer360Mobile } from './Customer360.mobile';

export interface CustomerProfileData {
  profile: {
    id: string;
    code: string;
    display_name: string;
    legal_name: string | null;
    email: string | null;
    phone: string | null;
    mobile: string | null;
    website: string | null;
    notes: string | null;
    status: string;
    is_active: boolean;
    customer_type: string | null;
    photo: string | null;
    customer_profile?: {
      credit_limit: number;
      payment_terms: string;
      tax_exempt: boolean;
      customer_since: string | null;
    } | null;
    documents?: any[];
    document_attachments?: any[];
    linked_organisations?: any[];
    organisations?: any[];
    organisation?: {
      id: string;
      name: string;
      code: string;
    } | null;
  };
  contact_persons: any[];
  addresses: Array<{
    id: string;
    type: string;
    label: string | null;
    attention: string | null;
    address_line1: string | null;
    address_line2: string | null;
    city: string | null;
    state: string | null;
    postal_code: string | null;
    country: string | null;
    is_default: boolean;
  }>;
  linked_organisations: any[];
}

export const Customer360: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { fetchCustomer360 } = useCustomer360();
  const [data, setData] = useState<CustomerProfileData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const resData = await fetchCustomer360(id);
      setData(resData);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to load customer profile');
    } finally {
      setLoading(false);
    }
  }, [id, fetchCustomer360]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Loader message="Loading customer 360 profile..." size="sm" variant="spinner" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'Inter, sans-serif' }}>
        <div style={{ textAlign: 'center', maxWidth: '400px', padding: '2rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '12px' }}>
          <span style={{ fontSize: '2.5rem' }}>⚠️</span>
          <h3 style={{ margin: '1rem 0 0.5rem', color: '#991b1b', fontWeight: 700 }}>Error Loading Profile</h3>
          <p style={{ color: '#ef4444', fontSize: '0.875rem', margin: '0 0 1.5rem' }}>{error || 'Customer profile not found'}</p>
          <button
            onClick={() => window.history.back()}
            style={{ padding: '0.5rem 1rem', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: '#334155' }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const handleRefresh = () => {
    loadData();
  };

  return isDesktop ? (
    <Customer360Desktop data={data} onRefresh={handleRefresh} />
  ) : (
    <Customer360Mobile data={data} onRefresh={handleRefresh} />
  );
};
