import { useState, useEffect, useRef } from 'react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { AgentProductItem } from './useInventoryAgent';
import { subscribeStockUpdate } from '../utils/inventorySSEClient';
import type { LiveStockProductSelectModalProps } from '../components/agent/LiveStockProductSelectModal.types';

export function useLiveStockProductSelectModal({
  isOpen,
  onClose,
  onSearchProducts,
  initialItems = [],
}: Pick<LiveStockProductSelectModalProps, 'isOpen' | 'onClose' | 'onSearchProducts' | 'initialItems'>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<AgentProductItem[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setItems(initialItems.slice(0, 20));
    }
  }, [isOpen, initialItems]);

  useEffect(() => {
    if (!isOpen) return;
    const unsubscribe = subscribeStockUpdate((delta) => {
      setItems((prev) =>
        prev.map((it) =>
          String(it.variant_id) === String(delta.variant_id)
            ? { ...it, available_stock: delta.passed_quantity, total_stock: delta.passed_quantity + delta.failed_quantity }
            : it
        )
      );
    });
    return () => {
      unsubscribe();
    };
  }, [isOpen]);

  useShortcutScope('modal:livestock-select', isOpen);
  useShortcutAction('modal.livestock_select.close', () => onCloseRef.current(), {
    scope: 'modal:livestock-select',
    defaultShortcut: 'escape',
    label: 'Close Product Select',
    allowInInput: true,
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen) return;
    pushedRef.current = false;
    const handlePopState = () => {
      pushedRef.current = false;
      onCloseRef.current();
    };
    if (typeof window !== 'undefined') {
      window.history.pushState({ modal: 'livestock-select-modal' }, '');
      pushedRef.current = true;
      window.addEventListener('popstate', handlePopState);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('popstate', handlePopState);
        if (pushedRef.current && window.history.state && window.history.state.modal === 'livestock-select-modal') {
          pushedRef.current = false;
          window.history.back();
        }
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (!searchQuery.trim()) {
      setItems(initialItems.slice(0, 20));
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      if (onSearchProducts) {
        setLoading(true);
        try {
          const results = await onSearchProducts(searchQuery);
          setItems(results);
        } catch (err) {
          console.warn('Product search error:', err);
        } finally {
          setLoading(false);
        }
      } else {
        const q = searchQuery.toLowerCase();
        setItems(
          initialItems.filter(
            (it) =>
              (it.variant_name || (it as any).item_name || '').toLowerCase().includes(q) ||
              (it.sku_code || '').toLowerCase().includes(q)
          )
        );
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchQuery, isOpen, onSearchProducts, initialItems]);

  return { searchQuery, setSearchQuery, items, loading };
}
