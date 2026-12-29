import React from 'react';
import { Button, Input, Select, SelectOption } from '@geeksman/core-ui';
import { Plus, RefreshCw, Search } from 'lucide-react';
import { StockDimensionType } from './StockLedgerView.types';
import { ledgerDesktopStyles as dStyles } from './StockLedgerView.styles';

export interface StockLedgerDesktopToolbarProps {
  dimensionType: StockDimensionType;
  setDimensionType: (dim: StockDimensionType) => void;
  dimensionOptions: SelectOption[];
  selectedAccountCode: string;
  setSelectedAccountCode: (code: string) => void;
  ledgerOptions: SelectOption[];
  variantIdFilter: string;
  setVariantIdFilter: (id: string) => void;
  variantsList: SelectOption[];
  dateFrom: string;
  setDateFrom: (d: string) => void;
  dateTo: string;
  setDateTo: (d: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  loading: boolean;
  onRefresh: () => void;
  onOpenPostVoucher: () => void;
}

export const StockLedgerDesktopToolbar: React.FC<StockLedgerDesktopToolbarProps> = ({
  dimensionType,
  setDimensionType,
  dimensionOptions,
  selectedAccountCode,
  setSelectedAccountCode,
  ledgerOptions,
  variantIdFilter,
  setVariantIdFilter,
  variantsList,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  searchQuery,
  setSearchQuery,
  loading,
  onRefresh,
  onOpenPostVoucher,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
        backgroundColor: '#ffffff',
        borderRadius: '14px',
        padding: '1.1rem 1.25rem',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
      }}
    >
      <div style={dStyles.rowBetween}>
        <div style={dStyles.filterLeft}>
          <div style={{ width: '180px' }}>
            <Select
              options={dimensionOptions}
              value={dimensionType}
              onChange={(val) => setDimensionType(val as StockDimensionType)}
              placeholder="Dimension..."
            />
          </div>
          <div style={{ flex: 1, minWidth: '240px' }}>
            <Select
              options={ledgerOptions}
              value={selectedAccountCode}
              onChange={(val) => setSelectedAccountCode(String(val))}
              placeholder={`Select ${dimensionType.toLowerCase()} ledger...`}
            />
          </div>
        </div>

        <div style={dStyles.actionGroup}>
          <Button variant="secondary" onClick={onRefresh} disabled={loading} style={dStyles.actionBtn}>
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </Button>
          <Button variant="primary" onClick={onOpenPostVoucher} style={dStyles.actionBtnBold}>
            <Plus size={16} />
            Post Stock Voucher
          </Button>
        </div>
      </div>

      <div style={dStyles.filterRow2}>
        <div style={{ width: '220px' }}>
          <Select
            options={[{ value: '', label: 'All Items / SKUs' }, ...variantsList]}
            value={variantIdFilter}
            onChange={(val) => setVariantIdFilter(String(val))}
            placeholder="Filter by item..."
          />
        </div>

        <div style={dStyles.dateGroup}>
          <span style={dStyles.dateLabel}>From:</span>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={dStyles.dateInput} />
          <span style={dStyles.dateLabel}>To:</span>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={dStyles.dateInput} />
        </div>

        <div style={{ flex: 1, minWidth: '180px', position: 'relative' }}>
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search voucher number, item, or narration..."
            style={{ paddingLeft: '32px' }}
          />
          <Search size={15} style={{ position: 'absolute', left: '10px', top: '10px', color: '#94a3b8' }} />
        </div>
      </div>
    </div>
  );
};
