import React from 'react';
import { DataListMobile } from '@geeksman/core-ui';
import type { HubInventoryRow, NullableString } from './HubInventoryList.types';

interface HubInventoryListMobileProps {
  data: HubInventoryRow[];
  total: number;
  loading: boolean;
  pageSize: number;
  setPageSize: (val: number) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  searchFilter: string;
  setSearchFilter: (val: string) => void;
  fetchData: () => void;
}

export const HubInventoryListMobile: React.FC<HubInventoryListMobileProps> = ({
  data,
  total,
  loading,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  searchFilter,
  setSearchFilter,
}) => {
  const formatNullableString = (val: NullableString): string => {
    if (!val) return '-';
    if (typeof val === 'object' && 'Valid' in val) {
      if (!val.Valid) return '-';
      return val.String || '-';
    }
    return val;
  };

  return (
    <div style={{ width: '100%', padding: 0 }}>
      <DataListMobile<HubInventoryRow>
        items={data}
        loading={loading}
        searchPlaceholder="Filter by SKU or Product Name..."
        searchValue={searchFilter}
        onSearchChange={setSearchFilter}
        keyExtractor={(row) => String(row.id)}
        cardProps={(row) => ({
          title: row.variant_name || 'Unnamed Product',
          subtitle: `SKU: ${formatNullableString(row.sku_code)}`,
          footerRight: `${row.on_hand_quantity} On Hand`,
          footerLeft: `Avail: ${row.pass_available_quantity}`,
        })}
        detailConfig={(row) => ({
          title: row.variant_name || 'Unnamed Product',
          subtitle: `SKU: ${formatNullableString(row.sku_code)}`,
          sections: [
            {
              title: 'Stock Balances',
              properties: [
                { label: 'On Hand', value: String(row.on_hand_quantity) },
                { label: 'Reserved', value: String(row.reserved_quantity) },
                { label: 'Pass Available', value: String(row.pass_available_quantity) },
                { label: 'Fail Available', value: String(row.fail_available_quantity) },
                { label: 'Incoming', value: String(row.incoming_quantity) },
              ],
            },
          ],
        })}
        pagination={{
          currentPage,
          totalPages: Math.max(1, Math.ceil(total / (pageSize || 20))),
          totalCount: total,
          hasMore: data.length < total,
          onLoadMore: () => setPageSize(pageSize + 20),
        }}
      />
    </div>
  );
};
