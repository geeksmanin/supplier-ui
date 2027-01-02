import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, DataTable, DataListMobile, useMediaQuery, Input, Select } from '@geeksman/core-ui';
import {
  useSalespersonPerformance,
  SalespersonPerformanceRow,
} from '../hooks/useSalespersonPerformance';

const formatINR = (val: number) => `₹${(Number(val) || 0).toFixed(2)}`;

export const SalespersonPerformancePage: React.FC = () => {
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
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
  } = useSalespersonPerformance();

  const performanceColumns = [
    { key: 'sales_person_name', label: 'Salesperson', render: (_: unknown, r: SalespersonPerformanceRow) => r.sales_person_name || r.sales_person_id },
    { key: 'total_invoices', label: 'Invoices', render: (_: unknown, r: SalespersonPerformanceRow) => r.total_invoices },
    { key: 'net_sales', label: 'Net Sales', render: (_: unknown, r: SalespersonPerformanceRow) => formatINR(r.net_sales) },
    { key: 'cost_of_goods_sold', label: 'COGS', render: (_: unknown, r: SalespersonPerformanceRow) => formatINR(r.cost_of_goods_sold) },
    { key: 'gross_profit', label: 'Gross Profit', render: (_: unknown, r: SalespersonPerformanceRow) => formatINR(r.gross_profit) },
    { key: 'profit_margin', label: 'Margin %', render: (_: unknown, r: SalespersonPerformanceRow) => `${(r.profit_margin || 0).toFixed(1)}%` },
    { key: 'damage_loss', label: 'Damage Loss', render: (_: unknown, r: SalespersonPerformanceRow) => formatINR(r.damage_loss) },
    { key: 'net_contribution', label: 'Net Contribution', render: (_: unknown, r: SalespersonPerformanceRow) => formatINR(r.net_contribution) },
  ];

  if (!isDesktop) {
    return (
      <div style={{ width: '100%', padding: 0 }}>
        <DataListMobile<SalespersonPerformanceRow>
          items={rows}
          loading={loading}
          searchPlaceholder="Search salesperson..."
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          filterOptions={salespersonOptions.map((o) => ({ value: String(o.value), label: String(o.label) }))}
          selectedFilter={salesPersonFilter}
          onFilterChange={setSalesPersonFilter}
          onCreate={() => navigate('/hr/salesperson-damages')}
          createButtonLabel="Damages (HR)"
          keyExtractor={(r) => r.sales_person_id}
          cardProps={(r) => ({
            title: r.sales_person_name || r.sales_person_id,
            subtitle: `${r.total_invoices} invoices • Margin ${(r.profit_margin || 0).toFixed(1)}%`,
            footerRight: formatINR(r.net_contribution),
            footerLeft: `Sales ${formatINR(r.net_sales)}`,
          })}
          detailConfig={(r) => ({
            title: r.sales_person_name || r.sales_person_id,
            subtitle: 'Salesperson Profitability',
            sections: [
              {
                title: 'Performance Breakdown',
                properties: [
                  { label: 'Total Invoices', value: String(r.total_invoices) },
                  { label: 'Net Sales', value: formatINR(r.net_sales) },
                  { label: 'COGS', value: formatINR(r.cost_of_goods_sold) },
                  { label: 'Gross Profit', value: formatINR(r.gross_profit) },
                  { label: 'Margin %', value: `${(r.profit_margin || 0).toFixed(1)}%` },
                  { label: 'Damage Loss', value: formatINR(r.damage_loss) },
                  { label: 'Net Contribution', value: formatINR(r.net_contribution) },
                ],
              },
            ],
            actions: [
              {
                label: 'View Damages (HR)',
                onClick: () => navigate(`/hr/salesperson-damages?sales_person_id=${encodeURIComponent(r.sales_person_id)}`),
                variant: 'primary',
              },
            ],
          })}
        />
      </div>
    );
  }

  return (
    <div style={{ width: '100%', padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
          Salesperson Performance & Profitability
        </h2>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button type="button" variant="secondary" onClick={fetchAll}>
            Refresh
          </Button>
          <Button type="button" variant="primary" onClick={() => navigate('/hr/salesperson-damages')}>
            Manage Damages (HR)
          </Button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      {totals && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
          <div style={{ padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Total Net Sales</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{formatINR(totals.net_sales)}</div>
          </div>
          <div style={{ padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Total Gross Profit</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{formatINR(totals.gross_profit)}</div>
          </div>
          <div style={{ padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Total Damage Loss</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{formatINR(totals.damage_loss)}</div>
          </div>
          <div style={{ padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Net Contribution</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{formatINR(totals.net_contribution)}</div>
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
        <div>
          <Select
            value={salesPersonFilter}
            onChange={(val) => setSalesPersonFilter(String(val || ''))}
            options={salespersonOptions}
            placeholder="All Salespeople"
          />
        </div>
        <div>
          <Input type="date" value={startDate} onChange={(e: any) => setStartDate(e.target.value)} placeholder="Start Date" />
        </div>
        <div>
          <Input type="date" value={endDate} onChange={(e: any) => setEndDate(e.target.value)} placeholder="End Date" />
        </div>
        <div>
          <Input value={searchTerm} onChange={(e: any) => setSearchTerm(e.target.value)} placeholder="Search salesperson..." />
        </div>
      </div>

      <DataTable
        columns={performanceColumns}
        data={rows}
        loading={loading}
        onRowClick={(r: SalespersonPerformanceRow) => {
          navigate(`/hr/salesperson-damages?sales_person_id=${encodeURIComponent(r.sales_person_id)}`);
        }}
      />
    </div>
  );
};
