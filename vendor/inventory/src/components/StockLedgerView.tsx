import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiClient, SelectOption, useToast, useMediaQuery, useRefreshOnVisible } from '@geeksman/core-ui';
import { StockLedgerDesktop } from './StockLedgerView.desktop';
import { StockLedgerMobile } from './StockLedgerView.mobile';
import { QuickStockVoucherModal } from './QuickStockVoucherModal';
import { 
  StockDimensionType, 
  StockLedgerSubView, 
  LedgerSummaryRow, 
  LedgerJournalEntry, 
  StockSummaryKPIs 
} from './StockLedgerView.types';

export const StockLedgerView: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read URL query params (Rule 4 & 6)
  const urlCategory = (searchParams.get('category') || 'LOCATIONS').toUpperCase();
  const urlAccount = searchParams.get('account_code') || searchParams.get('location_id') || '';
  const urlVariant = searchParams.get('variant_id') || '';
  const urlDateFrom = searchParams.get('from_date') || '';
  const urlDateTo = searchParams.get('to_date') || '';
  const urlSubView = (searchParams.get('subview') || 'summary') as StockLedgerSubView;

  // Active state
  const [dimensionType, setDimensionTypeState] = useState<StockDimensionType>(
    urlCategory === 'SUPPLIERS' || urlCategory === 'CUSTOMERS' || urlCategory === 'PO_INCOMING'
      ? (urlCategory as StockDimensionType)
      : 'LOCATIONS'
  );
  const [selectedAccountCode, setSelectedAccountCodeState] = useState<string>(urlAccount);
  const [variantIdFilter, setVariantIdFilterState] = useState<string>(urlVariant);
  const [dateFrom, setDateFromState] = useState<string>(urlDateFrom);
  const [dateTo, setDateToState] = useState<string>(urlDateTo);
  const [subView, setSubViewState] = useState<StockLedgerSubView>(urlSubView);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Data state
  const [summaries, setSummaries] = useState<LedgerSummaryRow[]>([]);
  const [journalEntries, setJournalEntries] = useState<LedgerJournalEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isQuickVoucherOpen, setIsQuickVoucherOpen] = useState<boolean>(false);
  const [selectedSerialRow, setSelectedSerialRow] = useState<LedgerSummaryRow | null>(null);

  // Picklist master data
  const [locationsList, setLocationsList] = useState<SelectOption[]>([]);
  const [suppliersList, setSuppliersList] = useState<SelectOption[]>([]);
  const [customersList, setCustomersList] = useState<SelectOption[]>([]);
  const [variantsList, setVariantsList] = useState<SelectOption[]>([]);

  // Sync state to URL params (Rule 4 & 6)
  const syncToUrl = useCallback((updates: Record<string, string>) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) => {
        if (v) next.set(k, v);
        else next.delete(k);
      });
      return next;
    });
  }, [setSearchParams]);

  const setDimensionType = (dim: StockDimensionType) => {
    setDimensionTypeState(dim);
    setSelectedAccountCodeState('');
    syncToUrl({ category: dim, account_code: '' });
  };

  const setSelectedAccountCode = (code: string) => {
    setSelectedAccountCodeState(code);
    syncToUrl({ account_code: code });
  };

  const setVariantIdFilter = (vId: string) => {
    setVariantIdFilterState(vId);
    syncToUrl({ variant_id: vId });
  };

  const setDateFrom = (d: string) => {
    setDateFromState(d);
    syncToUrl({ from_date: d });
  };

  const setDateTo = (d: string) => {
    setDateToState(d);
    syncToUrl({ to_date: d });
  };

  const setSubView = (view: StockLedgerSubView) => {
    setSubViewState(view);
    syncToUrl({ subview: view });
  };

  // Load picklist master options
  useEffect(() => {
    // 1. Locations
    apiClient.get('/locations')
      .then((res) => {
        const raw = res.data?.data || res.data || [];
        const locs: SelectOption[] = Array.isArray(raw)
          ? raw.map((l: any) => ({
              value: l.id || l.code,
              label: l.name ? `${l.name} (${l.code || l.id})` : l.id,
            }))
          : [];
        setLocationsList(locs);
      })
      .catch((err) => console.error('Failed to load locations', err));

    // 2. Suppliers
    apiClient.get('/contacts/organisations', { params: { type: 'supplier', limit: 100 } })
      .then((res) => {
        const raw = res.data?.data || res.data || [];
        const supps: SelectOption[] = Array.isArray(raw)
          ? raw.map((o: any) => ({
              value: o.id || o.organisation_id,
              label: o.name || o.trade_name || o.id,
            }))
          : [];
        setSuppliersList(supps);
      })
      .catch((err) => console.error('Failed to load suppliers', err));

    // 3. Customers
    apiClient.get('/contacts/organisations', { params: { type: 'customer', limit: 100 } })
      .then((res) => {
        const raw = res.data?.data || res.data || [];
        const custs: SelectOption[] = Array.isArray(raw)
          ? raw.map((o: any) => ({
              value: o.id || o.organisation_id,
              label: o.name || o.trade_name || o.id,
            }))
          : [];
        setCustomersList(custs);
      })
      .catch((err) => console.error('Failed to load customers', err));

    // 4. Item Variants
    apiClient.get('/catalogue/variants', { params: { limit: 200 } })
      .then((res) => {
        const raw = res.data?.data || res.data || [];
        const vars: SelectOption[] = Array.isArray(raw)
          ? raw.map((v: any) => ({
              value: v.id,
              label: v.sku_code && v.name ? `${v.sku_code} — ${v.name}` : (v.name || v.sku_code || v.id),
            }))
          : [];
        setVariantsList(vars);
      })
      .catch((err) => console.error('Failed to load variants', err));
  }, []);

  // Tier 1 Options
  const dimensionOptions: SelectOption[] = useMemo(() => [
    { value: 'LOCATIONS', label: 'Locations (Physical & Staging)' },
    { value: 'SUPPLIERS', label: 'Vendors / Suppliers' },
    { value: 'PO_INCOMING', label: 'Incoming POs (Pipeline)' },
    { value: 'CUSTOMERS', label: 'Customers' },
  ], []);

  // Tier 2 Options (Grouped for Locations)
  const ledgerOptions: SelectOption[] = useMemo(() => {
    if (dimensionType === 'LOCATIONS') {
      return [
        { value: '', label: 'All Location Ledgers' },
        // System Staging Areas
        { value: 'GATE', label: '⚡ Gate Inward Staging (GATE)' },
        { value: 'QC', label: '⚡ QC Inspection Dock (QC)' },
        { value: 'DAMAGE', label: '⚡ Damaged Quarantine (DAMAGE)' },
        { value: 'TRANSIT', label: '⚡ In-Transit Hub (TRANSIT)' },
        // Physical Warehouse Bins & Locations
        ...locationsList.map((loc) => ({
          value: String(loc.value).startsWith('LOC-') ? String(loc.value) : `LOC-${loc.value}`,
          label: `🏢 ${loc.label}`,
        })),
      ];
    }
    if (dimensionType === 'SUPPLIERS') {
      return [
        { value: '', label: 'All Vendors / Suppliers' },
        ...suppliersList.map((s) => ({
          value: String(s.value).startsWith('SUPP-') ? String(s.value) : `SUPP-${s.value}`,
          label: `🚚 ${s.label}`,
        })),
      ];
    }
    if (dimensionType === 'PO_INCOMING') {
      return [
        { value: '', label: 'All Incoming POs' },
      ];
    }
    // CUSTOMERS
    return [
      { value: '', label: 'All Customers' },
      ...customersList.map((c) => ({
        value: String(c.value).startsWith('CUST-') ? String(c.value) : `CUST-${c.value}`,
        label: `🤝 ${c.label}`,
      })),
    ];
  }, [dimensionType, locationsList, suppliersList, customersList]);

  // Fetch Ledger Summaries & Journal Entries
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const commonParams: any = {
        category: dimensionType,
      };
      if (selectedAccountCode) commonParams.account_code = selectedAccountCode;
      if (variantIdFilter) commonParams.variant_id = variantIdFilter;

      // 1. Fetch Summary
      const summaryRes = await apiClient.get('/inventory/stock-ledgers/summary', { params: commonParams });
      const rawSummaries = summaryRes.data?.data || summaryRes.data || [];
      const formattedSummaries: LedgerSummaryRow[] = Array.isArray(rawSummaries)
        ? rawSummaries.map((s: any) => ({
            variant_id: s.item_id || s.variant_id || '',
            variant_name: s.item_name || s.variant_name || s.item_id || '',
            sku_code: s.sku_code || '',
            batch_code: s.batch_code || 'DEFAULT',
            batch_id: s.batch_id || 0,
            debit_qty: s.total_debit || s.debit_qty || 0,
            credit_qty: s.total_credit || s.credit_qty || 0,
            net_balance: s.net_balance !== undefined ? s.net_balance : ((s.total_debit || 0) - (s.total_credit || 0)),
            serials_count: s.serials_count || 0,
            serials: s.serials || [],
          }))
        : [];
      setSummaries(formattedSummaries);

      // 2. Fetch Detailed Journal
      const journalParams = {
        ...commonParams,
        date_from: dateFrom,
        date_to: dateTo,
        limit: 1000,
      };
      const journalRes = await apiClient.get('/inventory/stock-ledgers', { params: journalParams });
      const rawEntries = journalRes.data?.data || journalRes.data || [];
      let runningBal = 0;
      const formattedEntries: LedgerJournalEntry[] = Array.isArray(rawEntries)
        ? rawEntries.map((e: any) => {
            const qty = e.quantity || e.amount || 0;
            const entryType = (e.entry_type || 'DEBIT').toUpperCase();
            if (entryType === 'DEBIT') runningBal += qty;
            else runningBal -= qty;

            return {
              id: e.id,
              voucher_id: e.voucher_id || '',
              voucher_number: e.voucher_number || '',
              voucher_type: e.voucher_type || '',
              transaction_date: e.transaction_date || e.created_at || '',
              entry_type: entryType as 'DEBIT' | 'CREDIT',
              account_code: e.account_code || '',
              variant_id: e.item_id || e.variant_id || '',
              variant_name: e.item_name || e.variant_name || '',
              batch_code: e.batch_code || '',
              quantity: qty,
              running_balance: runningBal,
              narration: e.narration || '',
              serial_numbers: e.serial_numbers || [],
            };
          })
        : [];
      setJournalEntries(formattedEntries);
    } catch (err: any) {
      console.error('Failed to fetch stock ledger data', err);
      showToast('Failed to load stock ledger statements', 'error');
    } finally {
      setLoading(false);
    }
  }, [dimensionType, selectedAccountCode, variantIdFilter, dateFrom, dateTo, showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useRefreshOnVisible(fetchData);

  // Compute KPI Stat Cards
  const kpis: StockSummaryKPIs = useMemo(() => {
    let totIn = 0;
    let totOut = 0;
    const batchSet = new Set<string>();

    summaries.forEach((s) => {
      totIn += s.debit_qty;
      totOut += s.credit_qty;
      if (s.batch_code && s.batch_code !== 'DEFAULT') {
        batchSet.add(s.batch_code);
      }
    });

    const net = totIn - totOut;
    return {
      totalStock: net,
      totalInward: totIn,
      totalOutward: totOut,
      activeBatches: batchSet.size,
    };
  }, [summaries]);

  // Filtered rows by free-text search query
  const filteredSummaries = useMemo(() => {
    if (!searchQuery.trim()) return summaries;
    const q = searchQuery.toLowerCase();
    return summaries.filter(
      (s) =>
        s.variant_id.toLowerCase().includes(q) ||
        (s.variant_name && s.variant_name.toLowerCase().includes(q)) ||
        (s.sku_code && s.sku_code.toLowerCase().includes(q)) ||
        s.batch_code.toLowerCase().includes(q)
    );
  }, [summaries, searchQuery]);

  const filteredJournalEntries = useMemo(() => {
    if (!searchQuery.trim()) return journalEntries;
    const q = searchQuery.toLowerCase();
    return journalEntries.filter(
      (e) =>
        e.voucher_number.toLowerCase().includes(q) ||
        String(e.voucher_id).toLowerCase().includes(q) ||
        e.variant_id.toLowerCase().includes(q) ||
        (e.variant_name && e.variant_name.toLowerCase().includes(q)) ||
        (e.narration && e.narration.toLowerCase().includes(q)) ||
        (e.batch_code && e.batch_code.toLowerCase().includes(q))
    );
  }, [journalEntries, searchQuery]);

  const handleNavigateToPassport = (serialNo: string) => {
    navigate(`/inventory-serial-passport?serial_no=${encodeURIComponent(serialNo)}`);
  };

  const sharedProps = {
    dimensionType,
    setDimensionType,
    selectedAccountCode,
    setSelectedAccountCode,
    dimensionOptions,
    ledgerOptions,
    subView,
    setSubView,
    summaries: filteredSummaries,
    journalEntries: filteredJournalEntries,
    kpis,
    loading,
    onRefresh: fetchData,
    onOpenPostVoucher: () => setIsQuickVoucherOpen(true),
    searchQuery,
    setSearchQuery,
    variantIdFilter,
    setVariantIdFilter,
    variantsList,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    selectedSerialRow,
    setSelectedSerialRow,
    onNavigateToPassport: handleNavigateToPassport,
  };

  return (
    <>
      {isDesktop ? (
        <StockLedgerDesktop {...sharedProps} />
      ) : (
        <StockLedgerMobile {...sharedProps} />
      )}

      {/* Quick Stock Voucher Posting Modal */}
      <QuickStockVoucherModal
        isOpen={isQuickVoucherOpen}
        onClose={() => setIsQuickVoucherOpen(false)}
        onSuccess={fetchData}
        dimensionType={dimensionType}
        activeAccountCode={selectedAccountCode}
        locationsList={locationsList}
        suppliersList={suppliersList}
        customersList={customersList}
        variantsList={variantsList}
      />
    </>
  );
};
