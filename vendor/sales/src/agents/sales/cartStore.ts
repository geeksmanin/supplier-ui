import { useState, useEffect } from 'react';

export interface CartItem {
  id: string;
  name: string;
  sku?: string;
  price: number;
  quantity: number;
  image_url?: string;
  uom?: string;
}

const STORAGE_KEY = 'customer_order_cart';

export function getCartItems(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCartItems(items: CartItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('customer-cart-update', { detail: items }));
  } catch (err) {
    console.error('Failed to save cart:', err);
  }
}

export function addToCart(item: Omit<CartItem, 'quantity'>, qty = 1): void {
  const current = getCartItems();
  const existingIdx = current.findIndex((i) => i.id === item.id);
  if (existingIdx >= 0) {
    current[existingIdx].quantity += qty;
  } else {
    current.push({ ...item, quantity: qty });
  }
  saveCartItems(current);
}

export function updateCartQuantity(id: string, qty: number): void {
  let current = getCartItems();
  if (qty <= 0) {
    current = current.filter((i) => i.id !== id);
  } else {
    current = current.map((i) => (i.id === id ? { ...i, quantity: qty } : i));
  }
  saveCartItems(current);
}

export function clearCart(): void {
  saveCartItems([]);
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(getCartItems);

  useEffect(() => {
    const handleUpdate = () => {
      setItems(getCartItems());
    };
    window.addEventListener('customer-cart-update', handleUpdate);
    return () => window.removeEventListener('customer-cart-update', handleUpdate);
  }, []);

  const totalCount = items.reduce((sum, i) => sum + (i.quantity || 0), 0);
  const subtotal = items.reduce((sum, i) => sum + (i.quantity || 0) * (i.price || 0), 0);
  const estimatedTax = subtotal * 0.18; // 18% standard GST
  const grandTotal = subtotal + estimatedTax;

  return {
    items,
    totalCount,
    subtotal,
    estimatedTax,
    grandTotal,
    addItem: addToCart,
    updateQuantity: updateCartQuantity,
    clear: clearCart,
  };
}
