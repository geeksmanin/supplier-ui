import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@geeksman/core-ui';
import { useCustomerContacts } from '@geeksman/contacts';
import { useCustomerSales } from '../../hooks/useCustomerSales';
import { useCatalogue } from '@geeksman/catalogue';
import type { OrderCartProps } from './OrderCart';
import {
  getCartItemsSync,
  initCartDB,
  updateCartQtyDB,
  removeFromCartDB,
  clearCartDB,
  subscribeToCart,
} from './cartDB';

export function useOrderCartPage(): OrderCartProps {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { fetchCustomerAddresses, createCustomerAddress } = useCustomerContacts();
  const { createCustomerOrder } = useCustomerSales();
  const { fetchCustomerProducts } = useCatalogue();

  const [draftCart, setDraftCart] = useState<any[]>([]);
  const [resolvedDraftLines, setResolvedDraftLines] = useState<any[]>([]);
  const [loadingDraft, setLoadingDraft] = useState(false);

  const [addresses, setAddresses] = useState<any[]>([]);
  const [billingAddress, setBillingAddress] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');

  // Shared UI & modal state
  const [remarks, setRemarks] = useState('');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddressType, setNewAddressType] = useState<'BILLING' | 'SHIPPING'>('BILLING');
  const [newAddressLine1, setNewAddressLine1] = useState('');
  const [newAddressLine2, setNewAddressLine2] = useState('');
  const [newAddressCity, setNewAddressCity] = useState('');
  const [newAddressState, setNewAddressState] = useState('');
  const [newAddressPostalCode, setNewAddressPostalCode] = useState('');
  const [newAddressCountry, setNewAddressCountry] = useState('India');
  const [newAddressIsDefault, setNewAddressIsDefault] = useState(true);
  const [isSubmittingAddress, setIsSubmittingAddress] = useState(false);

  const loadDraftCart = () => {
    try {
      const cart = getCartItemsSync();
      setDraftCart(cart);
    } catch (e) {
      console.error(e);
    }
  };

  const formatAddressString = (addr: any) => {
    if (!addr) return '';
    return [addr.address_line1, addr.address_line2, addr.city, addr.state, addr.postal_code, addr.country]
      .filter(Boolean)
      .join(', ');
  };

  const fetchAddresses = async () => {
    try {
      const addrList = await fetchCustomerAddresses();
      if (addrList && addrList.length > 0) {
        setAddresses(addrList);
        const defBilling = addrList.find((a: any) => a.type === 'BILLING' && a.is_default) || addrList.find((a: any) => a.type === 'BILLING');
        const defShipping = addrList.find((a: any) => a.type === 'SHIPPING' && a.is_default) || addrList.find((a: any) => a.type === 'SHIPPING');
        if (defBilling) setBillingAddress(`${defBilling.type}: ${formatAddressString(defBilling)}`);
        if (defShipping) setShippingAddress(`${defShipping.type}: ${formatAddressString(defShipping)}`);
      }
    } catch (e) {
      console.error('Failed to load addresses:', e);
    }
  };

  const createAddress = async (newAddr: any) => {
    try {
      const created = await createCustomerAddress(newAddr);
      if (created) {
        await fetchAddresses();
        const formatted = `${created.type}: ${formatAddressString(created)}`;
        if (newAddr.type === 'BILLING') {
          setBillingAddress(formatted);
        } else if (newAddr.type === 'SHIPPING') {
          setShippingAddress(formatted);
        }
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const fetchDraftLines = async (cartItems: any[]) => {
    setLoadingDraft(true);
    try {
      const productsList = await fetchCustomerProducts({ limit: 100 });
      const resolved: any[] = [];
      const validCartItems: any[] = [];

      for (const item of cartItems) {
        const product = productsList.find((p: any) => String(p.id) === String(item.product_id || item.id));
        if (product) {
          const pAny = product as any;
          const variants = pAny.variants || [];
          const variant = variants.find((v: any) => String(v.id) === String(item.variant_id || item.id)) || variants?.[0];
          const rawImg =
            variant?.image_url ||
            variant?.image_paths?.[0] ||
            variant?.media_paths?.[0] ||
            pAny?.image_url ||
            (Array.isArray(pAny?.image_paths) && pAny.image_paths[0]) ||
            (Array.isArray(pAny?.media_paths) && pAny.media_paths[0]) ||
            item.image_url ||
            '';

          resolved.push({
            id: item.id,
            product_id: item.product_id || item.id,
            variant_id: variant?.id || '',
            quantity: item.quantity,
            price: item.price,
            product_name: product.name,
            sku: variant?.sku_code || product.sku || '1 Pc',
            image_url: rawImg,
            media_paths: pAny?.media_paths || variant?.media_paths || (rawImg ? [rawImg] : []),
            packings: variant?.packings || pAny?.packings || [],
          });
          validCartItems.push(item);
        } else {
          resolved.push({
            id: item.id,
            product_id: item.product_id || item.id,
            variant_id: item.variant_id || '',
            quantity: item.quantity,
            price: item.price || 0,
            product_name: item.name || 'Product',
            sku: item.sku || '1 Pc',
            image_url: item.image_url || '',
            media_paths: item.image_url ? [item.image_url] : [],
            packings: [],
          });
          validCartItems.push(item);
        }
      }

      setResolvedDraftLines(resolved);

      if (validCartItems.length !== cartItems.length) {
        setDraftCart(validCartItems);
        localStorage.setItem('customer_order_cart', JSON.stringify(validCartItems));
        window.dispatchEvent(new Event('customer-cart-update'));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDraft(false);
    }
  };

  const updateDraftQty = async (productId: string, qty: number) => {
    const resolvedLine = resolvedDraftLines.find((l) => String(l.id) === String(productId));
    let step = 1;
    if (resolvedLine?.packings && resolvedLine.packings.length > 0) {
      const defaultPkg = resolvedLine.packings.find((p: any) => p.is_default) || resolvedLine.packings[0];
      step = defaultPkg && defaultPkg.size > 0 ? defaultPkg.size : 1;
    }

    const currentItem = draftCart.find((item) => String(item.id) === String(productId));
    const currentQty = currentItem?.quantity || step;
    let newQty = qty;
    if (qty > currentQty) {
      newQty = currentQty + step;
    } else if (qty < currentQty) {
      newQty = currentQty - step;
    } else {
      newQty = Math.round(qty / step) * step;
    }
    const finalQty = Math.max(step, newQty);
    await updateCartQtyDB(productId, finalQty);
  };

  const removeDraftItem = async (productId: string) => {
    await removeFromCartDB(productId);
  };

  const submitDraftOrder = async (orderRemarks?: string, billAddr?: string, shipAddr?: string) => {
    if (resolvedDraftLines.length === 0) return;
    try {
      const subtotal = resolvedDraftLines.reduce((sum, line) => sum + line.quantity * line.price, 0);
      const payload = {
        order: {
          order_number: `SO-${Math.floor(Date.now() / 1000)}`,
          company_id: '1',
          currency_code: 'INR',
          exchange_rate: 1.0,
          status: 'DRAFT',
          subtotal,
          total_amount: subtotal,
          notes: orderRemarks || 'Placed via Customer Portal',
          billing_address_snapshot_json: billAddr ? { address: billAddr } : undefined,
          shipping_address_snapshot_json: shipAddr ? { address: shipAddr } : undefined,
        },
        lines: resolvedDraftLines.map((line) => ({
          product_id: line.product_id ? String(line.product_id) : '',
          variant_id: line.variant_id ? String(line.variant_id) : '',
          sku: line.sku,
          product_name_snapshot: line.product_name,
          quantity: line.quantity,
          unit_price: line.price,
          line_total: line.quantity * line.price,
          company_id: '1',
        })),
      };

      await createCustomerOrder(payload);
      await clearCartDB();
      setDraftCart([]);
      setResolvedDraftLines([]);
      navigate('/orders');
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleEmptyCart = () => {
    localStorage.setItem('customer_order_cart', '[]');
    window.dispatchEvent(new Event('customer-cart-update'));
  };

  const handleQuickAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressLine1 || !newAddressCity || !newAddressCountry) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }
    setIsSubmittingAddress(true);
    try {
      const payload = {
        type: newAddressType,
        address_line1: newAddressLine1,
        address_line2: newAddressLine2,
        city: newAddressCity,
        state: newAddressState,
        postal_code: newAddressPostalCode,
        country: newAddressCountry,
        is_default: newAddressIsDefault,
      };
      const success = await createAddress(payload);
      if (success) {
        setShowAddressModal(false);
        showToast('Address saved successfully.', 'success');
        setNewAddressLine1('');
        setNewAddressLine2('');
        setNewAddressCity('');
        setNewAddressState('');
        setNewAddressPostalCode('');
      } else {
        showToast('Failed to save address. Please try again.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error creating address.', 'error');
    } finally {
      setIsSubmittingAddress(false);
    }
  };

  const resolvedKeysRef = useRef<string>('');

  useEffect(() => {
    loadDraftCart();
    initCartDB().then((items) => {
      setDraftCart(items);
    });
    fetchAddresses();
    const unsubscribe = subscribeToCart((updated) => {
      setDraftCart(updated);
    });
    const handleCartUpdate = () => loadDraftCart();
    const handleBusinessUpdate = () => fetchAddresses();
    window.addEventListener('customer-cart-update', handleCartUpdate);
    window.addEventListener('customer_active_business_changed', handleBusinessUpdate);
    return () => {
      unsubscribe();
      window.removeEventListener('customer-cart-update', handleCartUpdate);
      window.removeEventListener('customer_active_business_changed', handleBusinessUpdate);
    };
  }, []);

  useEffect(() => {
    const cartKeys = draftCart.map((item) => `${item.id}-${item.variant_id || ''}`).sort().join(',');
    if (draftCart.length > 0) {
      if (cartKeys !== resolvedKeysRef.current) {
        resolvedKeysRef.current = cartKeys;
        fetchDraftLines(draftCart);
      } else {
        setResolvedDraftLines((prev) =>
          prev.map((line) => {
            const match = draftCart.find((item) => String(item.id) === String(line.id));
            return match ? { ...line, quantity: match.quantity } : line;
          }),
        );
      }
    } else {
      resolvedKeysRef.current = '';
      setResolvedDraftLines([]);
    }
  }, [draftCart]);

  return {
    draftCart,
    resolvedDraftLines,
    loadingDraft,
    updateDraftQty,
    removeDraftItem,
    submitDraftOrder,
    addresses,
    billingAddress,
    setBillingAddress,
    shippingAddress,
    setShippingAddress,
    createAddress,
    refreshCart: loadDraftCart,
    remarks,
    setRemarks,
    showAddressModal,
    setShowAddressModal,
    newAddressType,
    setNewAddressType,
    newAddressLine1,
    setNewAddressLine1,
    newAddressLine2,
    setNewAddressLine2,
    newAddressCity,
    setNewAddressCity,
    newAddressState,
    setNewAddressState,
    newAddressPostalCode,
    setNewAddressPostalCode,
    newAddressCountry,
    setNewAddressCountry,
    newAddressIsDefault,
    setNewAddressIsDefault,
    isSubmittingAddress,
    onQuickAddAddress: handleQuickAddAddress,
    onEmptyCart: handleEmptyCart,
    onGoToCatalog: () => navigate('/catalog'),
  };
}
