import React, { useState } from "react";
import { WhatsAppListItem } from "../WhatsAppDataList/WhatsAppListItem";
import { WhatsAppRecordChatView } from "./WhatsAppRecordChatView";
import { DataListFilterBanner } from "./DataListFilterBanner";
import { DataListSearchHeader } from "./DataListSearchHeader";
import { DataListPagination } from "./DataListPagination";
import type {
  DataListFilterOption,
  DataListCardProps,
  DataListDetailSection,
  DataListDetailLineItem,
  DataListDetailConfig,
  DataListDateFilterOption,
  DataListDateFilterConfig,
  DataListMobileProps,
} from "./DataListMobile.types";

export type {
  DataListFilterOption,
  DataListCardProps,
  DataListDetailSection,
  DataListDetailLineItem,
  DataListDetailConfig,
  DataListDateFilterOption,
  DataListDateFilterConfig,
  DataListMobileProps,
};

export function DataListMobile<T>({
  title,
  subtitle,
  createButtonLabel,
  onCreate,
  items,
  loading = false,
  searchPlaceholder = 'Search records...',
  searchValue = '',
  onSearchChange,
  filterOptions = [],
  selectedFilter,
  onFilterChange,
  dateFilter,
  customFiltersContent,
  keyExtractor,
  renderCard,
  cardProps,
  detailConfig,
  onItemClick,
  emptyState,
  pagination,
}: DataListMobileProps<T>) {
  const [selectedItem, setSelectedItem] = useState<T | null>(null);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [filterBannerOpen, setFilterBannerOpen] = useState(false);


  const handleCardClick = (item: T) => {
    if (onItemClick) {
      onItemClick(item);
    }
    if (detailConfig) {
      setSelectedItem(item);
      setBannerOpen(true);
    }
  };

  const currentDetail = selectedItem && detailConfig ? detailConfig(selectedItem) : null;
  const hasActiveStatusFilter = Boolean(selectedFilter && selectedFilter !== '' && selectedFilter !== 'all');
  const hasActiveDateFilter = Boolean(dateFilter?.selectedValue && dateFilter.selectedValue !== '');
  const hasActiveFilter = hasActiveStatusFilter || hasActiveDateFilter;
  const activeOption = filterOptions.find((opt) => opt.value === selectedFilter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 0, margin: 0, padding: 0, backgroundColor: '#FFFFFF' }}>
      {/* 1. Header with Title and Create Button (omitted if no title) */}
      {title && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', padding: '10px 12px 4px 12px', backgroundColor: '#FFFFFF' }}>
          <div>
            <h1 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#111B21', margin: 0, letterSpacing: '-0.01em' }}>
              {title}
            </h1>
            {subtitle && (
              <p style={{ fontSize: '0.72rem', color: '#667781', margin: '0.15rem 0 0 0' }}>
                {subtitle}
              </p>
            )}
          </div>

          {onCreate && (
            <button
              type="button"
              onClick={onCreate}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: '#008069',
                color: '#ffffff',
                border: 'none',
                borderRadius: '20px',
                padding: '0.45rem 0.9rem',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0, 128, 105, 0.25)',
                flexShrink: 0,
              }}
            >
              <span>{createButtonLabel || '+ Create'}</span>
            </button>
          )}
        </div>
      )}

      {/* 2. Sticky WhatsApp Search, Filter Tabs & Date Filter Bar */}
      {(onSearchChange || filterOptions.length > 0 || dateFilter) && (
        <DataListSearchHeader
          searchPlaceholder={searchPlaceholder}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          filterOptions={filterOptions}
          selectedFilter={selectedFilter}
          onFilterChange={onFilterChange}
          dateFilter={dateFilter}
          hasActiveFilter={hasActiveFilter}
          hasActiveStatusFilter={hasActiveStatusFilter}
          hasActiveDateFilter={hasActiveDateFilter}
          activeOption={activeOption}
          onOpenFilterBanner={() => setFilterBannerOpen(true)}
        />
      )}

      {/* 4. Edge-to-Edge WhatsApp List Items Container */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, margin: 0, padding: 0, backgroundColor: '#FFFFFF', width: '100%' }}>
        {loading && items.length === 0 ? (
          // Skeleton Loading
          Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: '#ffffff',
                borderBottom: '1px solid #f0f2f5',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
            >
              <div style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: '#f1f5f9', flexShrink: 0 }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ height: '16px', width: '48%', backgroundColor: '#f1f5f9', borderRadius: '4px' }} />
                <div style={{ height: '13px', width: '75%', backgroundColor: '#f8fafc', borderRadius: '4px' }} />
              </div>
            </div>
          ))
        ) : items.length === 0 ? (
          // Empty State
          <div style={{
            backgroundColor: '#ffffff',
            padding: '3rem 1.5rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.75rem',
          }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              backgroundColor: '#F0F2F5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#667781',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#111B21' }}>
                {emptyState?.title || 'No records found'}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#667781', marginTop: '0.2rem' }}>
                {emptyState?.description || 'Try changing search keywords or filters.'}
              </div>
            </div>
            {(emptyState?.onAction || onCreate) && (
              <button
                type="button"
                onClick={emptyState?.onAction || onCreate}
                style={{
                  marginTop: '0.25rem',
                  padding: '0.5rem 1.1rem',
                  borderRadius: '20px',
                  backgroundColor: '#E7FCE3',
                  border: 'none',
                  color: '#008069',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {emptyState?.actionLabel || createButtonLabel || '+ Create New'}
              </button>
            )}
          </div>
        ) : (
          // Edge-to-Edge WhatsApp List Items
          items.map((item, index) => {
            const key = keyExtractor(item);

            if (renderCard) {
              return (
                <div
                  key={key}
                  data-testid="whatsapp-list-item"
                  onClick={() => handleCardClick(item)}
                  style={{ width: '100%', borderBottom: '1px solid #F0F2F5' }}
                >
                  {renderCard(item, () => {
                    setSelectedItem(item);
                    setBannerOpen(true);
                  }, index)}
                </div>
              );
            }

            const c = cardProps ? cardProps(item, index) : { title: String(key) };
            const firstAttr = c.attributes?.[0];
            const remainingAttrs = c.attributes?.slice(1) || [];
            const subtitleText = c.subtitle || (firstAttr ? `${firstAttr.label ? `${firstAttr.label}: ` : ''}${firstAttr.value}` : '');
            const hasMetadata = Boolean(c.footerRight || remainingAttrs.length > 0 || (c.tags && c.tags.length > 0));

            return (
              <WhatsAppListItem
                key={key}
                isMobile={true}
                onClick={() => handleCardClick(item)}
                data={{
                  id: key,
                  title: c.title,
                  subtitle: subtitleText,
                  timestamp: typeof c.footerLeft === 'string' ? c.footerLeft : undefined,
                  avatarBg: '#E7FCE3',
                  statusBadge: c.badge,
                  metadataLine: hasMetadata ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {c.footerRight && <strong style={{ color: '#008069' }}>{c.footerRight}</strong>}
                      {remainingAttrs.map((attr, aIdx) => (
                        <span key={aIdx}>
                          {attr.label ? `${attr.label}: ` : ''}{attr.value}
                        </span>
                      ))}
                      {c.tags?.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          style={{
                            fontSize: '10px',
                            fontWeight: 600,
                            padding: '1px 6px',
                            borderRadius: '8px',
                            backgroundColor: tag.bg || '#F0F2F5',
                            color: tag.color || '#54656F',
                          }}
                        >
                          {tag.label}
                        </span>
                      ))}
                    </span>
                  ) : undefined,
                }}
              />
            );
          })
        )}
      </div>

      {/* 5. Explicit Load More Button & Status Indicator */}
      {pagination && (
        <DataListPagination
          itemsCount={items.length}
          loading={loading}
          hasMore={pagination.hasMore}
          totalCount={pagination.totalCount}
          onLoadMore={pagination.onLoadMore}
        />
      )}

      {/* 6. Full-Screen WhatsApp Chat-Style Detail View */}
      <WhatsAppRecordChatView
        isOpen={bannerOpen}
        onClose={() => setBannerOpen(false)}
        detail={currentDetail}
      />

      {/* 7. Slide-Up Filter Bottom Banner */}
      {(filterOptions.length > 0 || dateFilter || customFiltersContent) && (
        <DataListFilterBanner
          isOpen={filterBannerOpen}
          onClose={() => setFilterBannerOpen(false)}
          hasActiveFilter={hasActiveFilter}
          filterOptions={filterOptions}
          selectedFilter={selectedFilter}
          onFilterChange={onFilterChange}
          dateFilter={dateFilter}
          customFiltersContent={customFiltersContent}
        />
      )}

      {/* 8. Floating Action Button (FAB) for Create */}
      {onCreate && (
        <button
          type="button"
          aria-label={createButtonLabel || 'Create new'}
          onClick={onCreate}
          style={{
            position: 'fixed',
            bottom: '76px',
            right: '18px',
            zIndex: 10001,
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(37, 99, 235, 0.4)',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      )}
    </div>
  );
}
