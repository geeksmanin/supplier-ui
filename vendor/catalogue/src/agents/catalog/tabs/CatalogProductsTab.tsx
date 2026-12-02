import React, { useState, useEffect } from 'react';
import { CustomerCatalogView } from '../../../components/CustomerCatalogView';

export interface CatalogProductsTabProps {
  context?: any;
  onNavigateToTab?: (tabId: string) => void;
}

const CART_STORAGE_KEY = 'customer_order_cart';

function getCart(): any[] {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function getCartCount(): number {
  const items = getCart();
  return items.reduce((sum: number, it: any) => sum + (Number(it.quantity) || 1), 0);
}

export const CatalogProductsTab: React.FC<CatalogProductsTabProps> = ({
  context,
}) => {
  const [cartCount, setCartCount] = useState<number>(getCartCount);

  useEffect(() => {
    const handleUpdate = () => {
      setCartCount(getCartCount());
    };

    window.addEventListener('customer-cart-update', handleUpdate);
    return () => window.removeEventListener('customer-cart-update', handleUpdate);
  }, []);

  const handleAddToCart = (product: any, qty: number) => {
    const current = getCart();
    const existingIdx = current.findIndex((i: any) => String(i.id) === String(product.id));
    const itemImg =
      product.image_url ||
      (Array.isArray((product as any).image_paths) && (product as any).image_paths[0]) ||
      (Array.isArray((product as any).media_paths) && (product as any).media_paths[0]) ||
      '';

    if (existingIdx >= 0) {
      current[existingIdx].quantity = (Number(current[existingIdx].quantity) || 1) + qty;
      if (!current[existingIdx].image_url && itemImg) {
        current[existingIdx].image_url = itemImg;
      }
    } else {
      current.push({
        id: String(product.id),
        name: product.name,
        price: Number(product.price || product.selling_price || product.sale_price || 0),
        sku: product.sku || '',
        uom: product.uom || 'PCS',
        image_url: itemImg,
        quantity: qty,
      });
    }

    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(current));
    } catch (e) {
      console.warn('Failed to save customer cart:', e);
    }

    window.dispatchEvent(
      new CustomEvent('customer-cart-update', {
        detail: current,
      })
    );
    setCartCount(getCartCount());

    if (context?.showToast) {
      context.showToast(`Added ${qty} × ${product.name} to cart`, 'success');
    }
  };

  const handleNavigateToCart = () => {
    if (context?.navigate) {
      context.navigate('/agent/sales/cart');
    } else {
      window.location.hash = '#/agent/sales/cart';
    }
  };

  return (
    <div style={{ flex: 1, minHeight: 0, height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <CustomerCatalogView
        onAddToCart={handleAddToCart}
        onNavigateToCart={handleNavigateToCart}
        cartCount={cartCount}
      />
    </div>
  );
};
