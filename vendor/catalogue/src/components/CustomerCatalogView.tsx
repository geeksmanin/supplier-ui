import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Loader2, Package, ShoppingCart } from 'lucide-react';
import { useCatalogue, CatalogueItem } from '../hooks/useCatalogue';
import { styles } from './CustomerCatalogView.styles';
import { ProductCard } from './CustomerCatalogView.ProductCard';
import { ProductChatRow } from './ProductChatRow';
import { ProductDetailBottomSheet } from './ProductDetailBottomSheet';
import { VariantModal } from './CustomerCatalogView.VariantModal';

export interface CustomerCatalogViewProps {
  context?: any;
  onNavigateToTab?: (tabId: string) => void;
  onAddToCart?: (product: CatalogueItem, quantity: number, variant?: any) => void;
  onUpdateCartQty?: (productId: string, quantity: number) => void;
  onNavigateToCart?: () => void;
  cartCount?: number;
  cartQtyMap?: Record<string, number>;
}

export type CatalogueProduct = CatalogueItem;

export const CustomerCatalogView: React.FC<CustomerCatalogViewProps> = ({
  context,
  onNavigateToTab,
  onAddToCart,
  onUpdateCartQty,
  onNavigateToCart,
  cartCount: propCartCount = 0,
  cartQtyMap = {},
}) => {
  const { items, loading, loadingMore, hasMore, loadMore, search } = useCatalogue({ autoFetch: true, limit: 30 });

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [activeModalProduct, setActiveModalProduct] = useState<CatalogueItem | null>(null);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 768);
  const sentinelRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !loadingMore) {
          loadMore();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, loadMore]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const effectiveCartCount = propCartCount !== undefined ? propCartCount : 0;

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((p) => {
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesSearch =
        !searchTerm ||
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [items, selectedCategory, searchTerm]);

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    search(val);
  };

  const handleQtyDelta = (productId: string | number, delta: number) => {
    const key = String(productId);
    setQuantities((prev) => ({
      ...prev,
      [key]: Math.max(1, (prev[key] || 1) + delta),
    }));
  };

  const handleSetQty = (productId: string | number, qty: number) => {
    setQuantities((prev) => ({
      ...prev,
      [String(productId)]: Math.max(1, qty),
    }));
  };

  const handleAddToCart = (product: CatalogueItem, qty: number, variant?: any) => {
    if (onAddToCart) {
      onAddToCart(product, qty, variant);
    }
  };


  return (
    <div style={styles.container}>
      {/* Search and Category Filter Toolbar */}
      <div style={styles.toolbar}>
        <div style={styles.searchContainer}>
          <Search size={18} color="#64748b" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search products, packaging, items..."
            style={styles.searchInput}
          />
        </div>

        {/* Category Filter Pills */}
        <div style={styles.categoriesRow}>
          {categories.map((cat) => (
            <button
              key={cat as string}
              onClick={() => setSelectedCategory(cat as string)}
              style={styles.categoryBtn(selectedCategory === cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid / Mobile List */}
      <div
        style={styles.gridContainer(isMobile)}
        onScroll={(e) => {
          const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
          if (scrollHeight - scrollTop - clientHeight < 250) {
            if (hasMore && !loading && !loadingMore) {
              loadMore();
            }
          }
        }}
      >
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px', gridColumn: '1 / -1' }}>
            <Loader2 size={32} className="animate-spin" color="#008069" />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b', gridColumn: '1 / -1' }}>
            <Package size={40} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
            <div style={{ fontSize: '16px', fontWeight: 600 }}>No products found</div>
            <div style={{ fontSize: '13px' }}>Try searching with a different keyword</div>
          </div>
        ) : (
          filtered.map((prod) => (
            <ProductChatRow
              key={prod.id}
              product={prod}
              quantity={quantities[String(prod.id)] || 1}
              onQtyChange={(delta) => handleQtyDelta(prod.id, delta)}
              onSetQty={(qty) => handleSetQty(prod.id, qty)}
              onAddToCart={(variant) => handleAddToCart(prod, quantities[String(prod.id)] || 1, variant)}
              onUpdateCartQty={(qty) => onUpdateCartQty?.(String(prod.id), qty)}
              onOpenDetails={() => setActiveModalProduct(prod)}
              inCartQty={cartQtyMap[String(prod.id)] || 0}
            />
          ))

        )}

        {loadingMore && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', gap: '8px', color: '#008069', fontSize: '13px', backgroundColor: '#ffffff' }}>
            <Loader2 size={18} className="animate-spin" />
            <div style={{ width: '120px', height: '12px', backgroundColor: '#e2e8f0', borderRadius: '4px' }} />
          </div>
        )}

        {/* Intersection Sentinel for Infinite Scroll */}
        <div ref={sentinelRef} style={{ height: '20px', width: '100%', flexShrink: 0 }} />
      </div>

      {/* Product Details & Variant Bottom Sheet */}
      <ProductDetailBottomSheet
        key={activeModalProduct?.id || 'catalog-sheet'}
        product={activeModalProduct}
        onClose={() => setActiveModalProduct(null)}
        onAddToCart={(prod, qty, variant) => {
          handleAddToCart(prod, qty, variant);
        }}
      />

      {/* Cart Summary Bottom Bar (if items in cart) */}
      {effectiveCartCount > 0 && (
        <div
          onClick={() => {
            if (onNavigateToCart) {
              onNavigateToCart();
            } else if (onNavigateToTab) {
              onNavigateToTab('cart');
            } else if (context?.navigate) {
              context.navigate('/agent/sales/cart');
            } else {
              window.location.hash = '#/agent/sales/cart';
            }
          }}
          style={styles.bottomCartBar}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingCart size={20} />
            <span style={{ fontWeight: 600, fontSize: '14px' }}>
              {effectiveCartCount} items in Cart
            </span>
          </div>
          <span style={{ fontWeight: 700, fontSize: '14px' }}>
            View Cart & Checkout →
          </span>
        </div>
      )}
    </div>
  );
};
