import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DataTable, Button, Input, Select, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import { useStockList, StockLevel, AdjustStockPayload } from '../hooks/useStockList';
import { fetchStocksList } from '../hooks/useInventoryStock';

export const StockList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialPage = Math.max(1, Number(searchParams.get('page')) || 1);
  const initialLimit = Math.max(1, Number(searchParams.get('limit')) || 10);
  const initialSearch = searchParams.get('search') || '';
  const initialLocation = searchParams.get('location_id') || '';

  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialLimit);
  const [searchVal, setSearchVal] = useState(initialSearch);
  const [selectedLoc, setSelectedLoc] = useState<string>(initialLocation);

  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustForm, setAdjustForm] = useState<AdjustStockPayload>({
    inventory_item_id: 0,
    batch_id: 0,
    location_id: '',
    quantity: 0,
    transaction_type: 'ADJUSTMENT',
    remarks: '',
  });

  const {
    data,
    total,
    loading,
    locations,
    fetchLocations,
    fetchData,
    submitAdjustment,
  } = useStockList();

  const loadPage = useCallback(() => {
    return fetchData({
      page: currentPage,
      limit: pageSize,
      location_id: selectedLoc,
      search: searchVal,
    });
  }, [fetchData, currentPage, pageSize, selectedLoc, searchVal]);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (currentPage > 1) next.set('page', String(currentPage));
    if (pageSize !== 10) next.set('limit', String(pageSize));
    if (searchVal) next.set('search', searchVal);
    if (selectedLoc) next.set('location_id', selectedLoc);
    setSearchParams(next, { replace: true });
    loadPage();
  }, [currentPage, pageSize, searchVal, selectedLoc, loadPage, setSearchParams]);

  // Refresh data and dropdowns when the browser tab regains visibility.
  // User-entered filters and form state are never touched here.
  useRefreshOnVisible(() => {
    loadPage();
    fetchLocations();
  });

  const handleOpenAdjust = (row: StockLevel) => {
    setAdjustForm({
      inventory_item_id: row.inventory_item_id,
      batch_id: row.batch_id,
      location_id: row.location_id,
      quantity: 0,
      transaction_type: 'ADJUSTMENT',
      remarks: '',
    });
    setShowAdjustModal(true);
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitAdjustment(adjustForm);
      setShowAdjustModal(false);
      loadPage();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { key: 'inventory_item_id', label: 'Item ID', sortable: true },
    { key: 'batch_id', label: 'Batch ID', sortable: true },
    {
      key: 'location_id',
      label: 'Location',
      render: (val: string) => {
        const found = locations.find((l) => l.value === val);
        return found ? found.label : val;
      },
    },
    { key: 'on_hand_quantity', label: 'On Hand', align: 'right' as const, sortable: true },
    { key: 'reserved_quantity', label: 'Reserved', align: 'right' as const },
    { key: 'available_quantity', label: 'Available', align: 'right' as const, sortable: true },
    { key: 'damaged_quantity', label: 'Damaged', align: 'right' as const },
    {
      key: 'action',
      label: 'Actions',
      align: 'center' as const,
      render: (_: any, row: StockLevel) => (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          <Button
            variant="secondary"
            onClick={(ev?: React.MouseEvent) => {
              ev?.stopPropagation?.();
              handleOpenAdjust(row);
            }}
          >
            Adjust Stock
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>
            Stock Levels
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
            Real-time tracking of item quantities, reservations, and condition across locations.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', width: '300px' }}>
        <Select
          value={selectedLoc}
          onChange={(val) => {
            setCurrentPage(1);
            setSelectedLoc(val as string);
          }}
          options={[{ value: '', label: 'All Locations' }, ...locations]}
          placeholder="Filter by Location"
        />
      </div>

      <div
        style={{
          backgroundColor: 'var(--color-bg-primary)',
          borderRadius: '12px',
          border: '1px solid var(--color-border)',
          padding: '1.5rem',
        }}
      >
        <DataTable
          columns={columns}
          data={data}
          searchVal={searchVal}
          setSearchVal={(val: string) => {
            setCurrentPage(1);
            setSearchVal(val);
          }}
          pageSize={pageSize}
          setPageSize={(size: number) => {
            setCurrentPage(1);
            setPageSize(size);
          }}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          onExportAll={async () => fetchAllPaginated(async (page, limit) => {
            const res = await fetchStocksList({
              page,
              limit,
              location_id: selectedLoc,
              search: searchVal,
            });
            const items = res?.data?.data || [];
            const totalCount = res?.data?.pagination_data?.total_results ?? res?.data?.pagination?.total_results;
            return { items, total: totalCount };
          })}
          loading={loading}
          onRefresh={loadPage}
          onRowClick={(row: StockLevel) => handleOpenAdjust(row)}
        />
      </div>

      {showAdjustModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'var(--color-overlay, rgba(0, 0, 0, 0.4))',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
          }}
        >
          <div
            style={{
              backgroundColor: 'var(--color-bg-primary)',
              borderRadius: '16px',
              width: '450px',
              padding: '1.5rem',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              border: '1px solid var(--color-border)',
            }}
          >
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-text-primary)', margin: '0 0 1rem 0' }}>
              Adjust Stock
            </h3>
            <form onSubmit={handleAdjustSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    color: 'var(--color-text-primary)',
                    marginBottom: '0.375rem',
                  }}
                >
                  Adjustment Quantity
                </label>
                <Input
                  type="number"
                  value={String(adjustForm.quantity)}
                  onChange={(e) => setAdjustForm({ ...adjustForm, quantity: parseFloat(e.target.value) || 0 })}
                  placeholder="e.g. 10 or -5"
                  required
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    color: 'var(--color-text-primary)',
                    marginBottom: '0.375rem',
                  }}
                >
                  Transaction Type
                </label>
                <Select
                  value={adjustForm.transaction_type}
                  onChange={(val) => setAdjustForm({ ...adjustForm, transaction_type: val as string })}
                  options={[
                    { value: 'ADJUSTMENT', label: 'ADJUSTMENT' },
                    { value: 'COUNT_CORRECTION', label: 'COUNT CORRECTION' },
                    { value: 'DAMAGE', label: 'DAMAGE' },
                  ]}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    color: 'var(--color-text-primary)',
                    marginBottom: '0.375rem',
                  }}
                >
                  Remarks
                </label>
                <Input
                  value={adjustForm.remarks}
                  onChange={(e) => setAdjustForm({ ...adjustForm, remarks: e.target.value })}
                  placeholder="Reason for adjustment..."
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.75rem',
                  marginTop: '1rem',
                  borderTop: '1px solid var(--color-border)',
                  paddingTop: '1rem',
                }}
              >
                <Button variant="secondary" onClick={() => setShowAdjustModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Submit
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
