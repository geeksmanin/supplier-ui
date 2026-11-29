import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  CustomerCartItem,
  getCartItemsSync,
  addToCartDB,
  updateCartQtyDB,
  removeFromCartDB,
  clearCartDB,
  subscribeToCart,
  initCartDB,
} from './cartDB';

export function useCustomerCart() {
  const [items, setItems] = useState<CustomerCartItem[]>(getCartItemsSync);

  useEffect(() => {
    // Sync with IndexedDB on mount
    initCartDB().then((dbItems) => {
      setItems(dbItems);
    });

    // Subscribe to internal memory updates
    const unsubscribe = subscribeToCart((updated) => {
      setItems(updated);
    });

    // Also listen to window event for cross-module integration
    const handleWindowEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (Array.isArray(detail)) {
        setItems(detail);
      } else {
        setItems(getCartItemsSync());
      }
    };
    window.addEventListener('customer-cart-update', handleWindowEvent);

    return () => {
      unsubscribe();
      window.removeEventListener('customer-cart-update', handleWindowEvent);
    };
  }, []);

  const totalCount = useMemo(() => {
    return items.reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((sum, it) => sum + (Number(it.quantity) || 1) * (Number(it.price) || 0), 0);
  }, [items]);

  const cartQtyMap = useMemo(() => {
    const map: Record<string, number> = {};
    items.forEach((it) => {
      const qty = Number(it.quantity) || 1;
      if (it.product_id) map[String(it.product_id)] = (map[String(it.product_id)] || 0) + qty;
      if (it.variant_id) map[String(it.variant_id)] = (map[String(it.variant_id)] || 0) + qty;
      if (it.id) map[String(it.id)] = (map[String(it.id)] || 0) + qty;
    });
    return map;
  }, [items]);

  const addItem = useCallback(
    async (item: Omit<CustomerCartItem, 'quantity'>, qty = 1) => {
      return addToCartDB(item, qty);
    },
    []
  );

  const updateQty = useCallback(
    async (idOrProductId: string, qty: number) => {
      return updateCartQtyDB(idOrProductId, qty);
    },
    []
  );

  const removeItem = useCallback(
    async (idOrProductId: string) => {
      return removeFromCartDB(idOrProductId);
    },
    []
  );

  const clear = useCallback(async () => {
    return clearCartDB();
  }, []);

  return {
    items,
    totalCount,
    subtotal,
    cartQtyMap,
    addItem,
    updateQty,
    removeItem,
    clear,
  };
}
