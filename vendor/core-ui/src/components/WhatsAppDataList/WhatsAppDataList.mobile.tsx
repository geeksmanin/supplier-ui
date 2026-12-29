import React from 'react';
import { Search, X, RefreshCw, MessageSquare } from 'lucide-react';
import { WhatsAppDataListProps, WhatsAppListItemData } from './WhatsAppDataList.types';
import { WhatsAppListItem } from './WhatsAppListItem';

export function WhatsAppDataListMobile<T = any>({
  items,
  renderItem,
  onItemClick,
  selectedId,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  totalCount,
  searchPlaceholder = 'Search...',
  searchQuery,
  onSearchChange,
  filterPills,
  activeFilter,
  onFilterChange,
  headerTitle,
  headerActions,
  emptyIcon,
  emptyTitle = 'No conversations',
  emptySubtitle = 'No matching items found.',
  style,
  className,
}: WhatsAppDataListProps<T>) {
  const [internalSearch, setInternalSearch] = React.useState('');
  const currentSearch = searchQuery !== undefined ? searchQuery : internalSearch;

  // Viewport windowing virtualization with dynamic row height measurement
  const DEFAULT_ITEM_HEIGHT = 84;
  const OVERSCAN = 5;
  const containerRef = React.useRef<HTMLDivElement>(null);
  const itemHeightsRef = React.useRef<Record<string, number>>({});
  const itemRefCallbacksRef = React.useRef<Map<string, (el: HTMLDivElement | null) => void>>(new Map());
  const [scrollTop, setScrollTop] = React.useState(0);
  const [viewportHeight, setViewportHeight] = React.useState(600);
  const [, setMeasureTick] = React.useState(0);

  const getItemRef = React.useCallback((id: string) => {
    let cb = itemRefCallbacksRef.current.get(id);
    if (!cb) {
      cb = (el: HTMLDivElement | null) => {
        if (!el) return;
        const measured = Math.ceil(el.getBoundingClientRect().height);
        if (measured > 0 && itemHeightsRef.current[id] !== measured) {
          itemHeightsRef.current[id] = measured;
          setMeasureTick((t) => t + 1);
        }
      };
      itemRefCallbacksRef.current.set(id, cb);
    }
    return cb;
  }, []);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setViewportHeight(el.clientHeight || 600);
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setViewportHeight(entry.contentRect.height);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    setScrollTop(target.scrollTop);
    if (hasMore && !isLoadingMore && onLoadMore) {
      const distanceFromBottom = target.scrollHeight - (target.scrollTop + target.clientHeight);
      if (distanceFromBottom < 120) {
        onLoadMore();
      }
    }
  };

  const handleSearchChange = (val: string) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setInternalSearch(val);
    }
  };

  const displayItems: WhatsAppListItemData[] = React.useMemo(() => {
    return items.map((item, index) => {
      if (renderItem) {
        return renderItem(item, index);
      }
      const anyItem = item as any;
      return {
        id: anyItem.id || String(index),
        title: anyItem.title || anyItem.name || 'Untitled',
        subtitle: anyItem.subtitle || anyItem.description || '',
        timestamp: anyItem.timestamp || anyItem.time,
        avatarText: anyItem.avatarText,
        avatarIcon: anyItem.avatarIcon,
        avatarBg: anyItem.avatarBg,
        isVerified: anyItem.isVerified,
        isAgent: anyItem.isAgent,
        badgePill: anyItem.badgePill,
        unreadCount: anyItem.unreadCount,
        isRead: anyItem.isRead,
        statusBadge: anyItem.statusBadge,
        priorityBadge: anyItem.priorityBadge,
        metadataLine: anyItem.metadataLine,
        raw: item,
      };
    });
  }, [items, renderItem]);

  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#FFFFFF',
        overflow: 'hidden',
        position: 'relative',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {/* 1. Mobile Search & Filter Header */}
      <div
        style={{
          padding: '8px 12px 6px 12px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #F0F2F5',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          flexShrink: 0,
        }}
      >
        {headerTitle && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 2px',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: '17px',
                fontWeight: 700,
                color: '#111B21',
              }}
            >
              {headerTitle}
            </h2>
            {headerActions && <div>{headerActions}</div>}
          </div>
        )}

        {/* WhatsApp Mobile Rounded Search Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#F0F2F5',
              borderRadius: '24px',
              padding: '6px 12px',
              gap: '8px',
            }}
          >
            <Search size={16} color="#667781" style={{ flexShrink: 0 }} />
            <input
              type="text"
              value={currentSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              style={{
                flex: 1,
                border: 'none',
                background: 'none',
                outline: 'none',
                fontSize: '14px',
                color: '#111B21',
              }}
            />
            {currentSearch && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                style={{
                  border: 'none',
                  background: 'none',
                  padding: '2px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#667781',
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              title="Refresh"
              style={{
                border: 'none',
                backgroundColor: '#F0F2F5',
                borderRadius: '50%',
                width: '34px',
                height: '34px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#008069',
                flexShrink: 0,
              }}
            >
              <RefreshCw
                size={16}
                style={{
                  animation: isRefreshing ? 'spin 0.8s linear infinite' : 'none',
                }}
              />
            </button>
          )}

          {!headerTitle && headerActions && (
            <div style={{ display: 'flex', alignItems: 'center' }}>{headerActions}</div>
          )}
        </div>

        {/* Wrapping Filter Pills matching Desktop */}
        {filterPills && filterPills.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '6px',
              paddingBottom: '2px',
            }}
          >
            {filterPills.map((pill) => {
              const isActive = activeFilter === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => onFilterChange && onFilterChange(pill.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 12px',
                    borderRadius: '16px',
                    border: 'none',
                    fontSize: '12.5px',
                    fontWeight: isActive ? 700 : 500,
                    backgroundColor: isActive ? '#E7FCE3' : '#F0F2F5',
                    color: isActive ? '#008069' : '#54656F',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  {pill.icon}
                  <span>{pill.label}</span>
                  {typeof pill.count === 'number' && (
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: isActive ? '#008069' : '#D1D5DB',
                        color: isActive ? '#FFFFFF' : '#374151',
                        borderRadius: '10px',
                        padding: '1px 5px',
                        lineHeight: 1.1,
                      }}
                    >
                      {pill.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Loading Bar */}
      {isLoading && (
        <div
          style={{
            height: '2px',
            width: '100%',
            backgroundColor: '#E2E8F0',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <div
            style={{
              height: '100%',
              backgroundColor: '#008069',
              width: '40%',
              position: 'absolute',
              animation: 'indeterminate-bar 1.2s infinite ease-in-out',
            }}
          />
        </div>
      )}

      {/* 3. Items Feed with Dynamic-Height Viewport Virtualization */}
      {(() => {
        const totalItems = displayItems.length;
        const offsets = new Array<number>(totalItems + 1);
        offsets[0] = 0;
        for (let i = 0; i < totalItems; i += 1) {
          const h = itemHeightsRef.current[displayItems[i].id] ?? DEFAULT_ITEM_HEIGHT;
          offsets[i + 1] = offsets[i] + h;
        }
        const totalHeight = offsets[totalItems];

        let rawStart = 0;
        while (rawStart < totalItems && offsets[rawStart + 1] < scrollTop) {
          rawStart += 1;
        }
        let rawEnd = rawStart;
        const bottomEdge = scrollTop + viewportHeight;
        while (rawEnd < totalItems && offsets[rawEnd] < bottomEdge) {
          rawEnd += 1;
        }

        const startIndex = Math.max(0, rawStart - OVERSCAN);
        const endIndex = Math.min(totalItems, rawEnd + OVERSCAN);
        const topSpacerHeight = offsets[startIndex];
        const bottomSpacerHeight = Math.max(0, totalHeight - offsets[endIndex]);
        const visibleItems = displayItems.slice(startIndex, endIndex);

        return (
          <div
            ref={containerRef}
            onScroll={handleScroll}
            style={{
              flex: 1,
              overflowY: 'auto',
              WebkitOverflowScrolling: 'touch',
              backgroundColor: '#FFFFFF',
              position: 'relative',
            }}
          >
            {totalItems === 0 && !isLoading ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '60%',
                  padding: '32px 16px',
                  textAlign: 'center',
                  color: '#667781',
                }}
              >
                {emptyIcon || <MessageSquare size={44} color="#94A3B8" style={{ marginBottom: '12px' }} />}
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#334155', margin: '0 0 6px 0' }}>
                  {emptyTitle}
                </h3>
                <p style={{ fontSize: '13px', color: '#64748B', margin: 0, maxWidth: '280px' }}>
                  {emptySubtitle}
                </p>
              </div>
            ) : (
              <div style={{ width: '100%', position: 'relative' }}>
                {topSpacerHeight > 0 && <div style={{ height: `${topSpacerHeight}px`, width: '100%' }} />}
                {visibleItems.map((item, visibleIdx) => {
                  const actualIndex = startIndex + visibleIdx;
                  const rawItem = items[actualIndex];
                  const isSelected = selectedId !== undefined ? selectedId === item.id : false;
                  return (
                    <div key={item.id} ref={getItemRef(item.id)}>
                      <WhatsAppListItem
                        data={item}
                        isSelected={isSelected}
                        isMobile={true}
                        onClick={() => onItemClick(rawItem)}
                      />
                    </div>
                  );
                })}
                {bottomSpacerHeight > 0 && <div style={{ height: `${bottomSpacerHeight}px`, width: '100%' }} />}
                {hasMore && (
                  <div
                    style={{
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderTop: '1px solid #F0F2F5',
                      backgroundColor: '#FAFAFA',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onLoadMore?.()}
                      disabled={isLoadingMore}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: '18px',
                        padding: '6px 16px',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#008069',
                        cursor: isLoadingMore ? 'default' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                      }}
                    >
                      {isLoadingMore ? (
                        <>
                          <RefreshCw size={13} style={{ animation: 'spin 0.8s linear infinite' }} />
                          <span>Loading more...</span>
                        </>
                      ) : (
                        <span>
                          Load More {totalCount ? `(${items.length} of ${totalCount.toLocaleString()})` : ''}
                        </span>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
