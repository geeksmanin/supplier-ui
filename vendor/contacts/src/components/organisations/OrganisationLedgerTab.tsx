import React, { useState, useEffect } from 'react';
import { Button, Input, Select, useRefreshOnVisible } from '@geeksman/core-ui';
import { useAccountingParty } from '../../hooks/useAccountingParty';
import { ledgerStyles } from './OrganisationLedgerTab.styles';
import { partyLedgerStyles as pStyles } from '../ledger/partyLedger.styles';
import { OrganisationFinancialLedgerTab } from './OrganisationFinancialLedgerTab';

export interface OrganisationLedgerTabProps {
  organisationId: string;
  organisationName: string;
  ledgerDomain: 'STOCK' | 'FINANCIAL';
}

interface StockStatementEntry {
  id: number;
  transaction_date: string;
  voucher_type: string;
  voucher_id: string;
  voucher_number?: string;
  account_code: string;
  organisation_id?: string;
  location_id?: string;
  variant_id?: string;
  variant_name?: string;
  product_name?: string;
  metadata?: any;
  entry_type: 'DEBIT' | 'CREDIT';
  qty: number;
  unit: string;
  running_balance: number;
  narration?: string;
}

interface StockStatementData {
  opening_balance: number;
  total_debit: number;
  total_credit: number;
  closing_balance: number;
  entries: StockStatementEntry[];
}

export const OrganisationLedgerTab: React.FC<OrganisationLedgerTabProps> = ({
  organisationId,
  organisationName,
  ledgerDomain,
}) => {
  if (ledgerDomain === 'FINANCIAL') {
    return (
      <OrganisationFinancialLedgerTab
        organisationId={organisationId}
        organisationName={organisationName}
      />
    );
  }

  return (
    <OrganisationStockLedgerTab
      organisationId={organisationId}
      organisationName={organisationName}
    />
  );
};

const OrganisationStockLedgerTab: React.FC<{ organisationId: string; organisationName: string }> = ({
  organisationId,
  organisationName,
}) => {
  const [fromDate, setFromDate] = useState<string>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().split('T')[0];
  });
  const [toDate, setToDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [selectedVoucherType, setSelectedVoucherType] = useState<string>('');
  const [selectedVariantId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [stockStatement, setStockStatement] = useState<StockStatementData | null>(null);
  const [variantsList, setVariantsList] = useState<any[]>([]);
  const { fetchCatalogueVariants, fetchLedgerStatement } = useAccountingParty();

  useEffect(() => {
    fetchCatalogueVariants(100).then(setVariantsList);
  }, [fetchCatalogueVariants]);

  const fetchStatement = async () => {
    if (!organisationId) return;
    setLoading(true);
    try {
      const params: any = {
        ledger_domain: 'STOCK',
        organisation_id: organisationId,
        from_date: fromDate ? `${fromDate}T00:00:00Z` : undefined,
        to_date: toDate ? `${toDate}T23:59:59Z` : undefined,
      };
      if (selectedVariantId) params.variant_id = selectedVariantId;
      if (selectedVoucherType) params.voucher_type = selectedVoucherType;

      const data = await fetchLedgerStatement(params);
      setStockStatement(data || null);
    } catch (err) {
      console.error('Failed to fetch statement:', err);
      setStockStatement(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatement();
  }, [organisationId, fromDate, toDate, selectedVoucherType, selectedVariantId]);

  useRefreshOnVisible(() => {
    fetchStatement();
  });

  const getVariantName = (entry?: StockStatementEntry | string) => {
    if (!entry) return '-';
    if (typeof entry === 'object') {
      if (entry.variant_name) return entry.variant_name;
      if (entry.product_name) return entry.product_name;
      if (entry.metadata?.variant_name) return entry.metadata.variant_name;
      if (entry.metadata?.product_name) return entry.metadata.product_name;
      if (entry.narration) return entry.narration;
      return getVariantName(entry.variant_id);
    }
    const found = variantsList.find((v) => String(v.id) === entry || v.sku_code === entry);
    return found ? `${found.name} (${found.sku_code || found.id})` : entry;
  };

  const handleExportStockCSV = () => {
    if (!stockStatement?.entries?.length) return;
    const headers = ['Date', 'Voucher Type', 'Voucher Number', 'Item / Variant', 'Debit (In)', 'Credit (Out)', 'Balance', 'Narration'];
    const rows = stockStatement.entries.map((e) => [
      new Date(e.transaction_date).toLocaleString(),
      e.voucher_type,
      e.voucher_number || e.voucher_id,
      getVariantName(e.variant_id),
      e.entry_type === 'DEBIT' ? e.qty : '',
      e.entry_type === 'CREDIT' ? e.qty : '',
      e.running_balance,
      `"${(e.narration || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `${organisationName.replace(/\s+/g, '_')}_stock_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={ledgerStyles.container}>
      <div style={ledgerStyles.stockToolbar}>
        <div>
          <h3 style={ledgerStyles.title}>Returnable Container & Cylinder Balance</h3>
          <p style={ledgerStyles.subtitle}>
            Real-time physical cylinder holding and return history for {organisationName}
          </p>
        </div>
        <div style={ledgerStyles.flexGap8}>
          <Button variant="secondary" onClick={handleExportStockCSV} disabled={!stockStatement?.entries?.length}>
            Export CSV
          </Button>
          <Button variant="secondary" onClick={fetchStatement}>
            Refresh
          </Button>
        </div>
      </div>

      <div style={ledgerStyles.statsGrid}>
        <div style={ledgerStyles.statCardWhite}>
          <div style={ledgerStyles.statLabelMuted}>Opening Balance</div>
          <div style={ledgerStyles.stockStatValDark}>
            {loading ? <span style={pStyles.skeletonBarShort} /> : (stockStatement?.opening_balance ?? 0).toLocaleString()}
          </div>
        </div>
        <div style={ledgerStyles.statCardGreen}>
          <div style={ledgerStyles.statLabelGreen}>Dispatched Full (+)</div>
          <div style={ledgerStyles.stockStatValGreen}>
            {loading ? <span style={pStyles.skeletonBarShort} /> : `+${(stockStatement?.total_debit ?? 0).toLocaleString()}`}
          </div>
        </div>
        <div style={ledgerStyles.statCardRed}>
          <div style={ledgerStyles.statLabelRed}>Returned Empty (-)</div>
          <div style={ledgerStyles.stockStatValRed}>
            {loading ? <span style={pStyles.skeletonBarShort} /> : `-${(stockStatement?.total_credit ?? 0).toLocaleString()}`}
          </div>
        </div>
        <div style={ledgerStyles.statCardBlue}>
          <div style={ledgerStyles.statLabelBlue}>Current Cylinders Held</div>
          <div style={ledgerStyles.stockStatValBlue}>
            {loading ? <span style={pStyles.skeletonBarShort} /> : (stockStatement?.closing_balance ?? 0).toLocaleString()}
          </div>
        </div>
      </div>

      <div style={ledgerStyles.filterBar}>
        <div style={ledgerStyles.filterItem}>
          <span style={ledgerStyles.filterLabel}>From:</span>
          <Input type="date" value={fromDate} onChange={(e: any) => setFromDate(e.target.value)} style={ledgerStyles.stockDateInput} />
        </div>
        <div style={ledgerStyles.filterItem}>
          <span style={ledgerStyles.filterLabel}>To:</span>
          <Input type="date" value={toDate} onChange={(e: any) => setToDate(e.target.value)} style={ledgerStyles.stockDateInput} />
        </div>
        <div style={ledgerStyles.selectWrapper}>
          <Select
            options={[
              { label: 'All Vouchers', value: '' },
              { label: 'Sales Challan', value: 'SALES_CHALLAN' },
              { label: 'Return Note', value: 'SALES_RETURN' },
            ]}
            value={selectedVoucherType}
            onChange={(val: any) => setSelectedVoucherType(Array.isArray(val) ? val[0] : (val || ''))}
          />
        </div>
      </div>

      <div style={ledgerStyles.tableContainer}>
        <table style={ledgerStyles.table}>
          <thead>
            <tr style={ledgerStyles.thRow}>
              <th style={ledgerStyles.thPlain}>Date</th>
              <th style={ledgerStyles.thPlain}>Voucher No.</th>
              <th style={ledgerStyles.thPlain}>Type</th>
              <th style={ledgerStyles.thPlain}>Variant / Gas</th>
              <th style={ledgerStyles.thRight}>Dispatched (+)</th>
              <th style={ledgerStyles.thRight}>Returned (-)</th>
              <th style={ledgerStyles.thRight}>Held Balance</th>
            </tr>
          </thead>
          <tbody>
            {stockStatement?.entries?.map((e, idx) => (
              <tr key={idx} style={ledgerStyles.dataRow}>
                <td style={ledgerStyles.td}>{new Date(e.transaction_date).toLocaleDateString()}</td>
                <td style={ledgerStyles.tdBold}>{e.voucher_number || e.voucher_id}</td>
                <td style={ledgerStyles.td}>{e.voucher_type}</td>
                <td style={ledgerStyles.td}>{getVariantName(e.variant_id)}</td>
                <td style={ledgerStyles.tdStockDebit}>{e.entry_type === 'DEBIT' ? `+${e.qty}` : '-'}</td>
                <td style={ledgerStyles.tdStockCredit}>{e.entry_type === 'CREDIT' ? `-${e.qty}` : '-'}</td>
                <td style={ledgerStyles.tdRightBold}>{e.running_balance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
