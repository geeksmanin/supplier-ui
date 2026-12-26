import React, { useState, useEffect, useRef } from 'react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { Search, X, Package, Check } from 'lucide-react';
import { AgentProductItem } from '../../hooks/useInventoryAgent';
import { subscribeStockUpdate } from '../../utils/inventorySSEClient';
import { LiveStockProductSelectModalProps } from './LiveStockProductSelectModal.types';

export const LiveStockProductSelectModalMobile: React.FC<LiveStockProductSelectModalProps> = ({
  isOpen,
  onClose,
  onSelectProduct,
  onSearchProducts,
  initialItems = [],
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<AgentProductItem[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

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
        prev.map((it) => {
          if (String(it.variant_id) === String(delta.variant_id)) {
            return {
              ...it,
              available_stock: delta.passed_quantity,
              total_stock: delta.passed_quantity + delta.failed_quantity,
            };
          }
          return it;
        })
      );
    });

    return () => {
      unsubscribe();
    };
  }, [isOpen]);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = useRef(false);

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
        const filtered = initialItems.filter(
          (it) =>
            (it.variant_name || (it as any).item_name || '').toLowerCase().includes(q) ||
            (it.sku_code || '').toLowerCase().includes(q)
        );
        setItems(filtered);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchQuery, isOpen, onSearchProducts, initialItems]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(3px)',
        zIndex: 10006,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        boxSizing: 'border-box',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px 16px 0 0',
          boxShadow: '0 -10px 25px -5px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '85vh',
          overflow: 'hidden',
          animation: 'slideUpMobile 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grabber Handle */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 4px', backgroundColor: '#F9FAFB' }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1' }} />
        </div>

        {/* Mobile Header */}
        <div
          style={{
            padding: '10px 16px 14px',
            borderBottom: '1px solid #E5E7EB',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#F9FAFB',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: '#ECFDF5',
                color: '#008069',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Package size={17} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: '#111827' }}>
                Select Product
              </h3>
              <p style={{ margin: 0, fontSize: 11, color: '#6B7280' }}>
                Live 5-location stock breakdown
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#6B7280',
              padding: 6,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Input */}
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #F3F4F6' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#F3F4F6',
              padding: '8px 12px',
              borderRadius: 10,
              border: '1px solid #E5E7EB',
            }}
          >
            <Search size={16} color="#6B7280" />
            <input
              type="text"
              placeholder="Search by name, SKU, or barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: 13,
                color: '#111827',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', padding: 0 }}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Products List (44px tap targets) */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '8px 14px calc(14px + max(env(safe-area-inset-bottom, 0px), var(--sab, 0px)))',
            boxSizing: 'border-box',
          }}
        >
          {loading ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: '#6B7280', fontSize: 13 }}>
              Searching catalogue...
            </div>
          ) : items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', color: '#6B7280', fontSize: 13 }}>
              No products found matching &quot;{searchQuery}&quot;
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {items.map((prod) => {
                const name = prod.variant_name || (prod as any).item_name || `Item #${prod.variant_id}`;
                const sku = prod.sku_code || 'N/A';
                const unit = prod.unit || (prod as any).base_unit || prod.unit_name || 'Units';

                return (
                  <button
                    key={prod.variant_id || prod.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(prod);
                      onClose();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '11px 12px',
                      minHeight: 44,
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      borderRadius: 10,
                      cursor: 'pointer',
                      textAlign: 'left',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1, paddingRight: 8 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {name}
                      </div>
                      <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2, display: 'flex', gap: 6 }}>
                        <span>SKU: {sku}</span>
                        <span>•</span>
                        <span>Unit: {unit}</span>
                      </div>
                    </div>
                    <div
                      style={{
                        padding: '4px 8px',
                        backgroundColor: '#ECFDF5',
                        color: '#008069',
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3,
                        flexShrink: 0,
                      }}
                    >
                      <Check size={12} /> Select
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

