import React from 'react';
import { Package, AlertCircle, Zap, WifiOff, RefreshCw } from 'lucide-react';
import { resolveMediaUrl, VerifiedBlueTick } from '@geeksman/core-ui';
import type { AgentProductItem } from '../../hooks/useInventoryAgent';
import { tabStyles } from './StockTabContent.styles';

interface StockTabProductListProps {
  variant: 'desktop' | 'mobile';
  products: AgentProductItem[];
  loadingProducts: boolean;
  loadingMore: boolean;
  productsError: string | null;
  isOnline?: boolean;
  searchTerm: string;
  totalResults: number;
  hasMore: boolean;
  selectedProduct: AgentProductItem | null;
  brokenImages: Record<string, boolean>;
  onMarkImageBroken: (id: string) => void;
  onSelectPinned: () => void;
  onOpenProductDetails: (item: AgentProductItem) => void;
  onLoadMore: () => void;
  onRetry?: () => void;
}

export const StockTabProductList: React.FC<StockTabProductListProps> = ({
  variant,
  products,
  loadingProducts,
  loadingMore,
  productsError,
  isOnline = true,
  searchTerm,
  totalResults,
  hasMore,
  selectedProduct,
  brokenImages,
  onMarkImageBroken,
  onSelectPinned,
  onOpenProductDetails,
  onLoadMore,
  onRetry,
}) => {
  const isDesktop = variant === 'desktop';
  const skeletonCount = isDesktop ? 6 : 8;
  const effectiveError = productsError || (!isOnline ? 'Waiting for network connection...' : null);

  return (
    <div className="stock-items-scroll" style={isDesktop ? tabStyles.flex1Scroll : undefined}>
      <div
        className="stock-item-row stock-pinned-row"
        onClick={onSelectPinned}
        role="button"
        tabIndex={0}
        style={
          isDesktop
            ? {
                borderLeft: selectedProduct === null ? '4px solid #008069' : '4px solid transparent',
                backgroundColor: selectedProduct === null ? '#f0fdf4' : '#ffffff',
                cursor: 'pointer',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '2px solid #e2e8f0',
                transition: 'background-color 0.15s ease',
                boxShadow: selectedProduct === null ? '0 1px 3px rgba(0, 128, 105, 0.12)' : 'none',
                position: 'sticky',
                top: 0,
                zIndex: 2,
              }
            : tabStyles.stockPinnedRowMobile
        }
      >
        <div className="stock-item-left" style={tabStyles.minWidth0Flex1}>
          <div style={tabStyles.zapContainer}>
            <Zap size={22} />
          </div>
          <div className="stock-item-meta" style={tabStyles.minWidth0}>
            <div style={tabStyles.flexRowGap6}>
              <span style={tabStyles.ellipsis14Bold}>Agent Stock</span>
              <VerifiedBlueTick size={15} />
              <span style={tabStyles.stockPinnedAi}>AI</span>
            </div>
            <div style={tabStyles.ellipsis11Muted}>Stock Operations &amp; Common Activity Chat</div>
          </div>
        </div>
        <div className="stock-item-right" style={tabStyles.flexColEnd}>
          <span className="stock-badge stock-badge-in" style={tabStyles.stockPinnedBadge}>
            📌 PINNED
          </span>
        </div>
      </div>

      {loadingProducts && products.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {Array.from({ length: skeletonCount }).map((_, idx) => (
            <div key={`stock-skel-${idx}`} className="stock-skeleton-card">
              <div className="stock-skeleton-thumb stock-skeleton-shimmer" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="stock-skeleton-line-title stock-skeleton-shimmer" />
                <div className="stock-skeleton-line-sub stock-skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
      ) : effectiveError && products.length === 0 ? (
        <div
          data-testid="stock-network-error"
          style={{
            textAlign: 'center',
            padding: '32px 16px',
            color: !isOnline ? '#B45309' : '#C62828',
            fontSize: 13,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {!isOnline ? (
            <WifiOff size={28} color="#D97706" />
          ) : (
            <AlertCircle size={28} color="#DC2626" />
          )}
          <div style={{ fontWeight: 600 }}>{effectiveError}</div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 14px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#0F172A',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={13} />
              <span>Retry</span>
            </button>
          )}
        </div>
      ) : products.length === 0 ? (
        <div style={tabStyles.emptyBox}>
          <Package size={32} style={tabStyles.iconCenterMargin} />
          <div>
            {isDesktop
              ? `No catalogue products found matching "${searchTerm}"`
              : `No inventory products found matching "${searchTerm}"`}
          </div>
        </div>
      ) : (
        <>
          {effectiveError && (
            <div
              data-testid="stock-network-error"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                padding: '8px 14px',
                backgroundColor: !isOnline ? '#FFFBEB' : '#FEF2F2',
                borderBottom: `1px solid ${!isOnline ? '#FDE68A' : '#FECACA'}`,
                color: !isOnline ? '#92400E' : '#991B1B',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                {!isOnline ? <WifiOff size={14} /> : <AlertCircle size={14} />}
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {effectiveError}
                </span>
              </div>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  style={{
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: '#008069',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  Retry
                </button>
              )}
            </div>
          )}
          {products.map((item) => {
            const isSelected = selectedProduct?.variant_id === item.variant_id;
            const hasValidImg = Boolean(item.image_path && !brokenImages[String(item.id)]);
            const badgeClass =
              item.status === 'IN_STOCK' ? 'stock-badge-in' : item.status === 'LOW_STOCK' ? 'stock-badge-low' : 'stock-badge-out';
            const badgeText = item.status === 'IN_STOCK' ? 'In Stock' : item.status === 'LOW_STOCK' ? 'Low Stock' : 'Out of Stock';

            return (
              <div
                key={item.id}
                className="stock-item-row"
                onClick={() => onOpenProductDetails(item)}
                role="button"
                tabIndex={0}
                onKeyDown={
                  !isDesktop
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') onOpenProductDetails(item);
                      }
                    : undefined
                }
                style={
                  isDesktop
                    ? {
                        borderLeft: isSelected ? '4px solid #008069' : '4px solid transparent',
                        backgroundColor: isSelected ? '#f0fdf4' : '#ffffff',
                        cursor: 'pointer',
                        padding: '12px 16px',
                        borderBottom: '1px solid #f1f5f9',
                        transition: 'background-color 0.15s ease',
                      }
                    : undefined
                }
              >
                <div className="stock-item-left" style={tabStyles.stockItemLeftFull}>
                  {hasValidImg ? (
                    <img
                      src={resolveMediaUrl(item.image_path)}
                      alt={item.variant_name}
                      onError={() => onMarkImageBroken(String(item.id))}
                      style={tabStyles.avatarImg}
                    />
                  ) : (
                    <div className="stock-item-avatar" style={tabStyles.avatarBox}>
                      {item.variant_name ? item.variant_name.substring(0, 2).toUpperCase() : 'SK'}
                    </div>
                  )}
                  <div className="stock-item-meta" style={tabStyles.stockItemMetaFlex}>
                    <div className="stock-item-name" style={tabStyles.stockItemName} title={item.variant_name}>
                      {item.variant_name}
                    </div>
                    <div className="stock-item-subline" style={tabStyles.stockItemSubline}>
                      <span className="stock-item-sku">SKU: {item.sku_code || 'N/A'}</span>
                      <span style={tabStyles.stockDot}>•</span>
                      <span style={tabStyles.stockQtyBold}>
                        {item.available_quantity} {item.unit_name}
                      </span>
                      <span className={`stock-badge ${badgeClass}`} style={tabStyles.stockBadgeBase}>
                        {badgeText}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div style={tabStyles.loadMoreContainer}>
            <div style={tabStyles.showingCount}>
              Showing {products.length} of {totalResults || products.length} products
            </div>
            {hasMore && (
              <button
                type="button"
                disabled={loadingMore}
                onClick={onLoadMore}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #d1d7db',
                  borderRadius: 20,
                  padding: isDesktop ? '6px 20px' : '8px 24px',
                  fontSize: isDesktop ? 12 : 13,
                  fontWeight: 600,
                  color: '#008069',
                  cursor: loadingMore ? 'not-allowed' : 'pointer',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                }}
              >
                {loadingMore ? 'Loading next 50 items...' : `Load More (${Math.max(0, totalResults - products.length)} remaining)`}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
