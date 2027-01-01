import React, { useState, useEffect } from 'react';
import { getCurrentUser, AgentContext } from '@geeksman/core-ui';
import { CustomerCatalogView, CatalogueProduct } from '../../../components/CustomerCatalogView';

/** Reads show_go_to_cart flag from stored customer portal settings, defaulting to true. */
export function isCustomerGoToCartEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const user = getCurrentUser();
  const rawTenantCode = String(user?.tenantCode || 'platform').trim();
  if (!rawTenantCode) return true;
  const lowerKey = `portal_configs_${rawTenantCode.toLowerCase()}`;
  const raw =
    localStorage.getItem(`portal_configs_${rawTenantCode}`) ||
    localStorage.getItem(lowerKey);
  if (!raw) return true;
  try {
    const parsed = JSON.parse(raw) as { customer?: { settings?: Record<string, unknown> } };
    const setting = parsed?.customer?.settings?.show_go_to_cart;
    return setting !== undefined ? Boolean(setting) : true;
  } catch {
    return true;
  }
}

export interface CatalogProductsTabProps {
  context?: AgentContext;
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
  const [showGoToCart, setShowGoToCart] = useState<boolean>(isCustomerGoToCartEnabled);

  useEffect(() => {
    const handleUpdate = () => {
      setCartCount(getCartCount());
    };
    const syncPolicy = () => {
      setShowGoToCart(isCustomerGoToCartEnabled());
    };

    window.addEventListener('customer-cart-update', handleUpdate);
    window.addEventListener('tenant_portal_config_updated', syncPolicy);
    window.addEventListener('app_login_event', syncPolicy);
    window.addEventListener('storage', syncPolicy);
    return () => {
      window.removeEventListener('customer-cart-update', handleUpdate);
      window.removeEventListener('tenant_portal_config_updated', syncPolicy);
      window.removeEventListener('app_login_event', syncPolicy);
      window.removeEventListener('storage', syncPolicy);
    };
  }, []);

  const handleAddToCart = (product: CatalogueProduct, qty: number) => {
    const current = getCart();
    const existingIdx = current.findIndex((i: { id?: unknown }) => String(i.id) === String(product.id));
    const prodRecord = product as unknown as {
      image_url?: string;
      image_paths?: string[];
      media_paths?: string[];
      selling_price?: number;
      sale_price?: number;
      price?: number;
      sku?: string;
      uom?: string;
    };
    const itemImg =
      prodRecord.image_url ||
      (Array.isArray(prodRecord.image_paths) && prodRecord.image_paths[0]) ||
      (Array.isArray(prodRecord.media_paths) && prodRecord.media_paths[0]) ||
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
        price: Number(prodRecord.price || prodRecord.selling_price || prodRecord.sale_price || 0),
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
        showGoToCart={showGoToCart}
        cartCount={cartCount}
      />
    </div>
  );
};
