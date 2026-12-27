import { useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient, useTenantUsers, useToast } from '@geeksman/core-ui';

export interface SalespersonPerformanceRow {
  sales_person_id: string;
  sales_person_name: string;
  total_invoices: number;
  gross_sales: number;
  total_discount: number;
  total_tax: number;
  net_sales: number;
  cost_of_goods_sold: number;
  gross_profit: number;
  profit_margin: number;
  damage_count: number;
  damage_quantity: number;
  damage_loss: number;
  net_contribution: number;
}

export function useSalespersonPerformance() {
  const { showToast } = useToast();
  const { users: tenantUsers, fetchUsers: fetchTenantUsers } = useTenantUsers();

  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [salesPersonFilter, setSalesPersonFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);
  const [rows, setRows] = useState<SalespersonPerformanceRow[]>([]);
  const [totals, setTotals] = useState<SalespersonPerformanceRow | null>(null);

  useEffect(() => {
    fetchTenantUsers();
  }, [fetchTenantUsers]);

  const salespersonOptions = useMemo(
    () => [
      { value: '', label: 'All Salespeople' },
      ...tenantUsers
        .map((u) => ({
          value: String(u.id || u.user_id || ''),
          label: u.name || u.full_name || u.email || `Staff #${u.id}`,
        }))
        .filter((o) => Boolean(o.value)),
    ],
    [tenantUsers]
  );

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      if (salesPersonFilter) params.sales_person_id = salesPersonFilter;
      if (searchTerm) params.search = searchTerm;

      const perfRes = await apiClient.get('/sales/salesinvoices/reports/salesperson-performance', { params });
      const perfData = perfRes?.data?.data || {};
      setRows(Array.isArray(perfData.items) ? perfData.items : []);
      setTotals(perfData.totals || null);
    } catch (err: any) {
      showToast(err?.response?.data?.error?.message || err?.message || 'Failed to load salesperson performance', 'error');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, salesPersonFilter, searchTerm, showToast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    salesPersonFilter,
    setSalesPersonFilter,
    searchTerm,
    setSearchTerm,
    loading,
    rows,
    totals,
    salespersonOptions,
    fetchAll,
  };
}
