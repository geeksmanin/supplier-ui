import React from 'react';

export interface DataListFilterOption {
  label: string;
  value: string;
  count?: number;
}

export interface DataListCardProps {
  serialNumber?: number | string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  avatarIcon?: React.ReactNode;
  avatarBg?: string;
  avatarText?: string;
  badge?: {
    label: string;
    color?: string;
    bg?: string;
  };
  tags?: Array<{ label: string; color?: string; bg?: string }>;
  attributes?: Array<{ label?: string; value: React.ReactNode }>;
  footerLeft?: React.ReactNode;
  footerRight?: React.ReactNode;
  actions?: Array<{
    label: string;
    onClick: (e: React.MouseEvent) => void;
    icon?: React.ReactNode;
    variant?: 'primary' | 'secondary' | 'danger';
  }>;
}

export interface DataListDetailSection {
  title?: string;
  properties: Array<{
    label: string;
    value: React.ReactNode;
    fullWidth?: boolean;
  }>;
}

export interface DataListDetailLineItem {
  title: string;
  subtitle?: string;
  quantity?: number | string;
  rate?: number | string;
  tax?: number | string;
  amount?: number | string;
}

export interface DataListDetailConfig {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  sections: DataListDetailSection[];
  lineItems?: {
    title?: string;
    items: DataListDetailLineItem[];
  };
  summary?: {
    title?: string;
    rows: Array<{
      label: string;
      value: React.ReactNode;
      isBold?: boolean;
      color?: string;
    }>;
  };
  actions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    icon?: React.ReactNode;
  }>;
}

export interface DataListDateFilterOption {
  label: string;
  value: string;
}

export interface DataListDateFilterConfig {
  options?: DataListDateFilterOption[];
  selectedValue?: string;
  onChange?: (val: string) => void;
  customStartDate?: string;
  onCustomStartDateChange?: (val: string) => void;
  customEndDate?: string;
  onCustomEndDateChange?: (val: string) => void;
}

export interface DataListMobileProps<T> {
  title?: string;
  subtitle?: string;
  createButtonLabel?: string;
  onCreate?: () => void;
  items: T[];
  loading?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (query: string) => void;
  filterOptions?: DataListFilterOption[];
  selectedFilter?: string;
  onFilterChange?: (value: string) => void;
  dateFilter?: DataListDateFilterConfig;
  customFiltersContent?: React.ReactNode;
  keyExtractor: (item: T) => string;
  renderCard?: (item: T, openDetail: () => void, index: number) => React.ReactNode;
  cardProps?: (item: T, index: number) => DataListCardProps;
  detailConfig?: (item: T) => DataListDetailConfig;
  onItemClick?: (item: T) => void;
  emptyState?: {
    title?: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
  };
  pagination?: {
    currentPage?: number;
    totalPages?: number;
    totalCount?: number;
    hasMore?: boolean;
    onLoadMore?: () => void;
  };
}
