import React from 'react';
import { DataListMobile } from '@geeksman/core-ui';
import type { CurrencyItem } from '../../hooks/useCurrencyList';

interface CurrencyListMobileProps {
  currencies: CurrencyItem[];
  loading: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  currentPage: number;
  pageSize: number;
  setPageSize: (s: number) => void;
  totalItems: number;
  handleOpenCreate: () => void;
  handleOpenEdit: (c: CurrencyItem) => void;
  handleSetBase: (id: number) => void;
  handleDelete: (id: number) => void;
}

export const CurrencyListMobile: React.FC<CurrencyListMobileProps> = ({
  currencies,
  loading,
  searchQuery,
  setSearchQuery,
  currentPage,
  pageSize,
  setPageSize,
  totalItems,
  handleOpenCreate,
  handleOpenEdit,
  handleSetBase,
  handleDelete,
}) => {
  return (
    <DataListMobile<CurrencyItem>
      items={currencies}
      loading={loading}
      searchPlaceholder="Search currencies..."
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      onCreate={handleOpenCreate}
      createButtonLabel="+ Currency"
      keyExtractor={(c) => String(c.id)}
      cardProps={(c) => ({
        title: `${c.code} (${c.symbol})`,
        subtitle: c.name || '-',
        badge: c.is_base ? { label: 'Base', color: 'var(--color-primary)', bg: 'var(--color-primary-bg)' } : undefined,
        footerRight: Number(c.exchange_rate).toFixed(4),
      })}
      detailConfig={(c) => ({
        title: `${c.code} — ${c.name || c.symbol}`,
        subtitle: c.is_base ? 'Base Currency' : 'Secondary Currency',
        sections: [
          {
            title: 'Currency Details',
            properties: [
              { label: 'Code', value: c.code },
              { label: 'Symbol', value: c.symbol },
              { label: 'Name', value: c.name || '-' },
              { label: 'Exchange Rate', value: Number(c.exchange_rate).toFixed(4) },
              { label: 'Role', value: c.is_base ? 'Base Currency' : 'Secondary' },
            ],
          },
        ],
        actions: [
          { label: 'Edit', onClick: () => handleOpenEdit(c), variant: 'primary' },
          ...(!c.is_base
            ? [
                { label: 'Set Base', onClick: () => handleSetBase(c.id), variant: 'secondary' as const },
                { label: 'Delete', onClick: () => handleDelete(c.id), variant: 'danger' as const },
              ]
            : []),
        ],
      })}
      pagination={{
        currentPage,
        totalPages: Math.max(1, Math.ceil(totalItems / (pageSize || 20))),
        totalCount: totalItems,
        onLoadMore: () => setPageSize(pageSize + 20),
      }}
    />
  );
};
