import { useState, useRef, useEffect } from 'react';
import { AgentContext } from '@geeksman/core-ui';
import { useCart } from './cartStore';
import { useSalesAgent, SalesProductItem } from './hooks/useSalesAgent';

export interface ChatMessage {
  id: string;
  sender_type: 'user' | 'agent';
  sender_name: string;
  body: string;
  created_at: string;
  card_type?: 'catalog_carousel' | 'cart_summary' | 'order_receipt';
  card_data?: any;
}

export function useSalesAgentView(context: AgentContext) {
  const { items, addItem, totalCount, subtotal, clear } = useCart();
  const {
    catalogItems,
    catalogLoading,
    fetchCatalog,
    placeOrder,
    trackOrder,
    submittingOrder,
  } = useSalesAgent(context?.customerId);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-sales',
      sender_type: 'agent',
      sender_name: 'Orders',
      body: `Hello ${context?.userName || 'there'}! I am your 24/7 Ordering Assistant. You can browse our product catalogue, configure quantities, and checkout directly here in this chat.`,
      created_at: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleQtyChange = (prodId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[prodId] || 1;
      return { ...prev, [prodId]: Math.max(1, current + delta) };
    });
  };

  const handleAddToCart = (product: SalesProductItem) => {
    const qty = quantities[product.id] || 1;
    addItem({ id: product.id, name: product.name, price: product.price, uom: product.uom }, qty);
    if (context?.showToast) {
      context.showToast(`Added ${qty} × ${product.name} to cart`, 'success');
    }
    setMessages((prev) => [
      ...prev,
      {
        id: `cart-alert-${Date.now()}`,
        sender_type: 'agent',
        sender_name: 'Orders',
        body: `Added ${qty} × ${product.name} to your cart. Total items: ${totalCount + qty} (₹${(subtotal + product.price * qty).toLocaleString('en-IN')}).`,
        created_at: new Date().toISOString(),
        card_type: 'cart_summary',
      },
    ]);
  };

  const handleCheckout = async () => {
    if (items.length === 0 || submittingOrder) return;
    try {
      const estimatedTax = subtotal * 0.18;
      const totalAmount = subtotal + estimatedTax;
      const createdOrder = await placeOrder({
        customerId: context?.customerId,
        customerName: context?.userName,
        items: items.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          uom: i.uom,
        })),
        subtotal,
        taxAmount: estimatedTax,
        totalAmount,
        notes: 'Order placed via Customer Portal Sales Agent',
      });
      clear();
      setMessages((prev) => [
        ...prev,
        {
          id: `receipt-${Date.now()}`,
          sender_type: 'agent',
          sender_name: 'Orders',
          body: `🎉 Order Confirmed! We have created order #${createdOrder.order_number} for ₹${createdOrder.total_amount.toLocaleString('en-IN')}. Dispatch will initiate within 24 hours.`,
          created_at: new Date().toISOString(),
          card_type: 'order_receipt',
          card_data: {
            orderNumber: createdOrder.order_number,
            totalAmount: createdOrder.total_amount,
            status: createdOrder.status,
            deliveryEstimate: createdOrder.delivery_estimate || 'Expected within 24-48 hours',
          },
        },
      ]);
      if (context?.showToast) {
        context.showToast(`Order #${createdOrder.order_number} placed successfully!`, 'success');
      }
    } catch (err: any) {
      if (context?.showToast) {
        context.showToast(err?.message || 'Failed to place order. Please try again.', 'error');
      }
    }
  };

  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender_type: 'user',
      sender_name: context?.userName || 'You',
      body: textToSend,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputText('');
    setLoading(true);
    const lower = textToSend.toLowerCase();

    try {
      if (lower.includes('catalog') || lower.includes('product') || lower.includes('browse') || lower.includes('price') || lower.includes('shop')) {
        const fetched = await fetchCatalog();
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Orders',
            body: fetched.length > 0
              ? 'Here are our verified catalogue items available for direct ordering. Adjust quantities and tap Add to Cart:'
              : 'Our catalogue is currently updating with new items. Please check back shortly or type your required item name.',
            created_at: new Date().toISOString(),
            card_type: fetched.length > 0 ? 'catalog_carousel' : undefined,
          },
        ]);
      } else if (lower.includes('cart') || lower.includes('checkout') || lower.includes('pay')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Orders',
            body: items.length > 0
              ? `You have ${totalCount} items in your order cart:`
              : 'Your shopping cart is currently empty. Tap Browse Catalog below to select items.',
            created_at: new Date().toISOString(),
            card_type: items.length > 0 ? 'cart_summary' : undefined,
          },
        ]);
      } else if (lower.includes('track') || lower.includes('status') || lower.includes('dispatch') || lower.includes('order')) {
        const orderInfo = await trackOrder(textToSend);
        if (orderInfo) {
          setMessages((prev) => [
            ...prev,
            {
              id: `reply-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Orders',
              body: `Here is the current tracking status for order #${orderInfo.order_number}:`,
              created_at: new Date().toISOString(),
              card_type: 'order_receipt',
              card_data: {
                orderNumber: orderInfo.order_number,
                totalAmount: orderInfo.total_amount,
                status: orderInfo.status,
                deliveryEstimate: orderInfo.delivery_estimate,
              },
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: `reply-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Orders',
              body: 'You do not have any active or past orders on record. Tap Browse Catalog to place your first order!',
              created_at: new Date().toISOString(),
            },
          ]);
        }
      } else {
        const searchMatches = await fetchCatalog(textToSend);
        if (searchMatches.length > 0) {
          setMessages((prev) => [
            ...prev,
            {
              id: `reply-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Orders',
              body: `Found ${searchMatches.length} catalogue item(s) matching "${textToSend}":`,
              created_at: new Date().toISOString(),
              card_type: 'catalog_carousel',
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: `reply-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Orders',
              body: 'I can help you browse products, calculate tiered pricing, track shipments, and confirm orders directly. Try tapping one of the quick options below:',
              created_at: new Date().toISOString(),
            },
          ]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    items,
    totalCount,
    subtotal,
    catalogItems,
    catalogLoading,
    submittingOrder,
    messages,
    inputText,
    setInputText,
    loading,
    quantities,
    messagesEndRef,
    handleQtyChange,
    handleAddToCart,
    handleCheckout,
    handleSend,
  };
}
