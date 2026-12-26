import React, { useState, useEffect } from 'react';
import { apiClient, useMediaQuery, Button, Input, Select, useRefreshOnVisible, useToast } from '@geeksman/core-ui';
import { PricelistListDesktop } from './PricelistList.desktop';
import { PricelistListMobile } from './PricelistList.mobile';
import { PricelistDetail } from './PricelistDetail';

interface Pricelist {
  id: number;
  pricelist_code: string;
  name: string;
  type: string;
  company_id: number;
  currency_id: number;
  is_default: boolean;
  is_active: boolean;
  priority: number;
  valid_from: { Time: string; Valid: boolean } | string | null;
  valid_to: { Time: string; Valid: boolean } | string | null;
}

export const PricelistList: React.FC = () => {
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  
  const [data, setData] = useState<Pricelist[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchVal, setSearchVal] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedPricelistId, setSelectedPricelistId] = useState<number | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    pricelist_code: '',
    name: '',
    type: 'SALES',
    company_id: 1,
    currency_id: 1,
    is_default: false,
    is_active: true,
    priority: 0,
    valid_from: '',
    valid_to: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/pricing/pricelists', {
        params: {
          page: currentPage,
          limit: pageSize,
          search: debouncedSearch
        }
      });
      if (res.data?.data) {
        const result = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setData(result);
        setTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || result.length);
      }
    } catch (err) {
      console.error('Failed to fetch pricelists:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchVal);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, debouncedSearch]);

  // Refresh data and dropdowns when the browser tab regains visibility.
  // User-entered filters and form state are never touched here.
  useRefreshOnVisible(() => {
    fetchData();
  });
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/pricing/pricelists', {
        pricelist_code: formData.pricelist_code,
        name: formData.name,
        type: formData.type,
        company_id: Number(formData.company_id),
        currency_id: Number(formData.currency_id),
        is_default: formData.is_default,
        is_active: formData.is_active,
        priority: Number(formData.priority),
        valid_from: formData.valid_from ? { Time: new Date(formData.valid_from).toISOString(), Valid: true } : null,
        valid_to: formData.valid_to ? { Time: new Date(formData.valid_to).toISOString(), Valid: true } : null
      });
      setShowModal(false);
      setFormData({
        pricelist_code: '',
        name: '',
        type: 'SALES',
        company_id: 1,
        currency_id: 1,
        is_default: false,
        is_active: true,
        priority: 0,
        valid_from: '',
        valid_to: ''
      });
      fetchData();
    } catch (err) {
      console.error('Failed to create pricelist:', err);
      showToast({
        title: 'Error',
        message: 'Failed to create pricelist. Check console for details.',
        variant: 'danger'
      });
    }
  };

  if (selectedPricelistId !== null) {
    return <PricelistDetail pricelistId={selectedPricelistId} onBack={() => setSelectedPricelistId(null)} />;
  }

  const props = {
    data,
    total,
    loading,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    searchVal,
    setSearchVal,
    onOpenCreateModal: () => setShowModal(true),
    onRowClick: (row: Pricelist) => setSelectedPricelistId(row.id)
  };

  return (
    <>
      {isDesktop ? <PricelistListDesktop {...props} /> : <PricelistListMobile {...props} />}

      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: isDesktop ? 'rgba(15, 23, 42, 0.3)' : 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: isDesktop ? 'flex-end' : 'center',
          alignItems: isDesktop ? 'stretch' : 'center',
          zIndex: 1000,
          padding: isDesktop ? 0 : '1rem'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            padding: isDesktop ? '2.5rem 2rem' : '2rem',
            borderRadius: isDesktop ? '0' : '16px',
            width: isDesktop ? '480px' : '100%',
            height: isDesktop ? '100vh' : 'auto',
            maxHeight: isDesktop ? '100vh' : '90vh',
            overflowY: 'auto',
            boxShadow: isDesktop ? '-8px 0 24px -4px rgba(15, 23, 42, 0.1)' : '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            borderLeft: isDesktop ? '1px solid #e2e8f0' : 'none',
            border: isDesktop ? 'none' : '1px solid #e2e8f0',
            fontFamily: 'Inter, sans-serif',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>Create New Pricelist</h3>
              <button 
                onClick={() => setShowModal(false)}
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  fontSize: '1.5rem', 
                  cursor: 'pointer', 
                  color: '#64748b',
                  lineHeight: 1
                }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Pricelist Code</label>
                <Input
                  required
                  value={formData.pricelist_code}
                  onChange={(e) => setFormData({ ...formData, pricelist_code: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Name</label>
                <Input
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Type</label>
                <Select
                  value={formData.type}
                  onChange={(val) => setFormData({ ...formData, type: val as string })}
                  options={[
                    { value: 'SALES', label: 'Sales' },
                    { value: 'PURCHASE', label: 'Purchase' },
                    { value: 'TRANSFER', label: 'Transfer' }
                  ]}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Company ID</label>
                  <Input
                    type="number"
                    value={formData.company_id}
                    onChange={(e) => setFormData({ ...formData, company_id: Number(e.target.value) })}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Currency ID</label>
                  <Input
                    type="number"
                    value={formData.currency_id}
                    onChange={(e) => setFormData({ ...formData, currency_id: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Priority</label>
                <Input
                  type="number"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Valid From</label>
                  <Input
                    type="date"
                    value={formData.valid_from}
                    onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.375rem' }}>Valid To</label>
                  <Input
                    type="date"
                    value={formData.valid_to}
                    onChange={(e) => setFormData({ ...formData, valid_to: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.is_default}
                    onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                  />
                  Default Pricelist
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  />
                  Active
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: 'auto', paddingTop: '1.5rem' }}>
                <Button type="button" onClick={() => setShowModal(false)} variant="secondary">
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
