import React, { useState } from 'react';
import { Package, AlertCircle, Pin } from 'lucide-react';
import { useCachedMediaUrl, VerifiedBlueTick } from '@geeksman/core-ui';
import { AgentStockAvatar } from './AgentStockAvatar';
import type { AgentProductItem } from '../../hooks/useInventoryAgent';
import { tabStyles } from './StockTabContent.styles';

interface StockTabProductListProps {
  variant: 'desktop' | 'mobile';
  products: AgentProductItem[];
  loadingProducts: boolean;
  loadingMore: boolean;
  productsError: string | null;
  searchTerm: string;
  totalResults: number;
  hasMore: boolean;
  selectedProduct: AgentProductItem | null;
  brokenImages: Record<string, boolean>;
  onMarkImageBroken: (id: string) => void;
  onSelectPinned: () => void;
  onOpenProductDetails: (item: AgentProductItem) => void;
  onLoadMore: () => void;
}

const ProductThumbImg: React.FC<{
  imagePath: string;
  alt: string;
  onError: () => void;
}> = ({ imagePath, alt, onError }) => {
  const src = useCachedMediaUrl(imagePath);
  const [hoverPos, setHoverPos] = useState<{ top: number; left: number } | null>(null);

  return (
    <div
      style={{ position: 'relative', flexShrink: 0, display: 'inline-flex' }}
      onMouseEnter={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const previewSize = 188;
        const top = Math.max(8, Math.min(window.innerHeight - previewSize - 8, rect.top - 24));
        const left = Math.min(window.innerWidth - previewSize - 8, rect.right + 10);
        setHoverPos({ top, left });
      }}
      onMouseLeave={() => setHoverPos(null)}
    >
      <img src={src} alt={alt} onError={onError} style={tabStyles.avatarImg} />
      {hoverPos && src && (
        <div
          style={{
            position: 'fixed',
            top: hoverPos.top,
            left: hoverPos.left,
            width: 188,
            height: 188,
            borderRadius: 10,
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            boxShadow: '0 10px 28px rgba(15, 23, 42, 0.22)',
            padding: 4,
            zIndex: 99999,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src={src}
            alt={alt}
            style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 7 }}
          />
        </div>
      )}
    </div>
  );
};

export const StockTabProductList: React.FC<StockTabProductListProps> = ({
  variant,
  products,
  loadingProducts,
  loadingMore,
  productsError,
  searchTerm,
  totalResults,
  hasMore,
  selectedProduct,
  brokenImages,
  onMarkImageBroken,
  onSelectPinned,
  onOpenProductDetails,
  onLoadMore,
}) => {
  const isDesktop = variant === 'desktop';
  const skeletonCount = isDesktop ? 6 : 8;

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
                padding: '9px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid #e2e8f0',
                transition: 'background-color 0.15s ease',
                position: 'sticky',
                top: 0,
                zIndex: 2,
              }
            : tabStyles.stockPinnedRowMobile
        }
      >
        <div className="stock-item-left" style={tabStyles.stockItemLeftFull}>
          <AgentStockAvatar size={38} />
          <div className="stock-item-meta" style={tabStyles.stockItemMetaFlex}>
            <div style={tabStyles.flexRowGap6}>
              <span style={tabStyles.ellipsis14Bold}>Agent Stock</span>
              <VerifiedBlueTick size={14} />
              <span style={tabStyles.stockPinnedAi}>AI</span>
            </div>
            <div style={tabStyles.ellipsis11Muted}>Stock Operations &amp; Common Activity Chat</div>
          </div>
        </div>
        <div className="stock-item-right" style={tabStyles.flexColEnd}>
          <span
            className="stock-badge stock-badge-in"
            title="Pinned"
            aria-label="Pinned"
            style={tabStyles.stockPinnedBadge}
          >
            <Pin size={12} />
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
      ) : productsError ? (
        <div style={{ textAlign: 'center', padding: '32px 16px', color: '#c62828', fontSize: 13 }}>
          <AlertCircle size={24} style={tabStyles.iconCenterMargin} />
          <div>{productsError}</div>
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
                        padding: '9px 14px',
                        borderBottom: '1px solid #f0f2f5',
                        transition: 'background-color 0.15s ease',
                      }
                    : undefined
                }
              >
                <div className="stock-item-left" style={tabStyles.stockItemLeftFull}>
                  {hasValidImg ? (
                    <ProductThumbImg
                      imagePath={item.image_path!}
                      alt={item.variant_name}
                      onError={() => onMarkImageBroken(String(item.id))}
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
