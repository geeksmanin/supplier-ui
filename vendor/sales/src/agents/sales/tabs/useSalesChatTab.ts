import { useState, useEffect, useRef, useCallback } from 'react';
import { useCustomerCart } from '../../../customer/cart/useCustomerCart';
import { SalesMessage, SalesChatTabProps, SalesQuickAction } from './SalesChatTab.types';

export function useSalesChatTab({ context, onNavigateToTab, openCartTrigger = 0 }: SalesChatTabProps) {
  const { addItem, totalCount, subtotal } = useCustomerCart();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const [messages, setMessages] = useState<SalesMessage[]>([
    {
      id: 'welcome-msg',
      sender_type: 'agent',
      sender_name: 'Orders',
      body: 'Hello! I am your Geeksman Sales Assistant. Choose a quick action below or type your request:',
      created_at: new Date().toISOString(),
      card_data: { type: 'quick_actions' },
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastCartTriggerRef = useRef<number>(0);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const showQuickActionsInChat = useCallback(() => {
    setMessages((prev) => [
      ...prev,
      {
        id: `quick-actions-${Date.now()}`,
        sender_type: 'agent',
        sender_name: 'Orders',
        body: 'Here are your Orders quick actions:',
        created_at: new Date().toISOString(),
        card_data: { type: 'quick_actions' },
      },
    ]);
  }, []);

  const showCartCardInChat = useCallback(() => {
    setMessages((prev) => {
      const withoutOldCart = prev.filter((m) => m.card_data?.type !== 'cart_card');
      return [
        ...withoutOldCart,
        {
          id: `cart-card-${Date.now()}`,
          sender_type: 'agent',
          sender_name: 'Orders',
          body: 'Here is your shopping cart. Review quantities, select delivery address, and place your order:',
          created_at: new Date().toISOString(),
          card_data: { type: 'cart_card' },
        },
      ];
    });
  }, []);

  useEffect(() => {
    if (openCartTrigger > 0 && openCartTrigger !== lastCartTriggerRef.current) {
      lastCartTriggerRef.current = openCartTrigger;
      showCartCardInChat();
    }
  }, [openCartTrigger, showCartCardInChat]);

  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim()) return;

    const userMsg: SalesMessage = {
      id: `user-${Date.now()}`,
      sender_type: 'user',
      sender_name: context?.customerName || context?.userName || 'You',
      body: textToSend,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputText('');

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const lower = textToSend.toLowerCase();

      if (lower.includes('catalog') || lower.includes('product') || lower.includes('price')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Orders',
            body: 'You can explore our complete product range, live pricing, specifications, and stock in the Product Catalogue Agent.',
            created_at: new Date().toISOString(),
            card_data: {
              type: 'navigate_catalog',
              title: 'Open Product Catalogue Agent',
              buttonText: 'Browse Catalog →',
            },
          },
        ]);
      } else if (lower.includes('cart') || lower.includes('checkout')) {
        showCartCardInChat();
      } else if (lower.includes('reorder')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Orders',
            body: 'Here is your most frequently purchased item ready for 1-tap reorder:',
            created_at: new Date().toISOString(),
            card_data: {
              type: 'product_card',
              product: {
                id: 'prod-quick-reorder',
                name: 'Standard Packaging Units (Bundle of 100)',
                price: 1850,
                uom: 'BUNDLE',
              },
            },
          },
        ]);
      } else if (lower.includes('order')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Orders',
            body: `You currently have ${totalCount} items in your cart (₹${subtotal.toLocaleString('en-IN')}). Click below to review your cart card or track orders:`,
            created_at: new Date().toISOString(),
            card_data: { type: 'cart_card' },
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Orders',
            body: 'Thank you for your message. Your dedicated Account Manager has also been notified and will respond shortly.',
            created_at: new Date().toISOString(),
          },
        ]);
      }
    }, 450);
  };

  const handleAddProductCard = async (product: any) => {
    await addItem(
      {
        id: String(product.id),
        product_id: String(product.id),
        name: product.name,
        price: Number(product.price || 0),
        uom: product.uom || 'PCS',
      },
      1
    );
    context?.showToast?.('Item added to cart!', 'success');
    showCartCardInChat();
  };

  const handleOrderPlaced = (orderNumber: string, totalAmount: number) => {
    setMessages((prev) => [
      ...prev.filter((m) => m.card_data?.type !== 'cart_card'),
      {
        id: `order-placed-${Date.now()}`,
        sender_type: 'agent',
        sender_name: 'Orders',
        body: `✅ Order #${orderNumber} placed for ₹${totalAmount.toLocaleString('en-IN')}!`,
        created_at: new Date().toISOString(),
      },
    ]);
  };

  const quickActions: SalesQuickAction[] = [
    { id: 'catalog', label: '🏷️ Catalog', onClick: () => onNavigateToTab('catalog') },
    { id: 'cart', label: `🛒 Cart${totalCount > 0 ? ` (${totalCount})` : ''}`, onClick: showCartCardInChat },
    { id: 'orders', label: '📦 Orders', onClick: () => onNavigateToTab('orders') },
    { id: 'quotes', label: '📄 Quotations', onClick: () => onNavigateToTab('quotes') },
    { id: 'invoices', label: '🧾 Invoices', onClick: () => onNavigateToTab('invoices') },
    { id: 'enquiries', label: '💬 Enquiries', onClick: () => onNavigateToTab('enquiries') },
    { id: 'subscriptions', label: '🔑 Subscriptions', onClick: () => onNavigateToTab('subscriptions') },
    { id: 'reorder', label: '🔄 Reorder', onClick: () => handleSend('Reorder previous items') },
  ];

  return {
    isMobile,
    viewProps: {
      context,
      messages,
      inputText,
      onInputChange: setInputText,
      loading,
      onSend: handleSend,
      onNavigateToTab,
      onAddProductCard: handleAddProductCard,
      onOrderPlaced: handleOrderPlaced,
      quickActions,
      onShowQuickActions: showQuickActionsInChat,
      messagesEndRef,
    },
  };
}
