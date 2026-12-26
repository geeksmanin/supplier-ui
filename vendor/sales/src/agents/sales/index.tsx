import React, { Suspense } from 'react';
import { registerAgent, AgentConfig } from '@geeksman/core-ui';
import { SalesChatTab } from './tabs/SalesChatTab';
import {
  CustomerOrderCart,
  CustomerOrders,
  CustomerQuotations,
  CustomerInvoices,
  CustomerEnquiries,
  CustomerSubscriptions,
  useCustomerCart,
} from '../../customer';
import { SalesAgentView } from './SalesAgentView';

const CustomerCatalogView = React.lazy(() =>
  import('@geeksman/catalogue').then((m) => ({ default: m.CustomerCatalogView }))
);

const SalesCustomerCatalogTab: React.FC<{ context?: any; onNavigateToTab?: (tabId: string) => void }> = ({
  context,
  onNavigateToTab,
}) => {
  const { totalCount, cartQtyMap, addItem, updateQty } = useCustomerCart();

  const handleAddToCart = React.useCallback(
    async (product: any, qty: number, variant?: any) => {
      const price = Number(
        variant?.sale_price ||
        variant?.price ||
        product.selling_price ||
        (product as any).price ||
        0
      );

      const itemImg =
        variant?.image_url ||
        variant?.image_paths?.[0] ||
        variant?.media_paths?.[0] ||
        product.image_url ||
        (Array.isArray((product as any).image_paths) && (product as any).image_paths[0]) ||
        (Array.isArray((product as any).media_paths) && (product as any).media_paths[0]) ||
        '';

      await addItem(
        {
          id: variant?.id ? String(variant.id) : String(product.id),
          product_id: String(product.id),
          variant_id: variant?.id ? String(variant.id) : undefined,
          name: product.name,
          sku: variant?.sku_code || product.sku || '',
          price,
          uom: product.uom || 'PCS',
          image_url: itemImg,
        },
        qty
      );
    },
    [addItem]
  );

  return (
    <Suspense fallback={null}>
      <CustomerCatalogView
        context={context}
        onNavigateToTab={onNavigateToTab}
        cartCount={totalCount}
        cartQtyMap={cartQtyMap}
        onAddToCart={handleAddToCart}
        onUpdateCartQty={(productId, qty) => updateQty(productId, qty)}
        onNavigateToCart={() => {
          if (onNavigateToTab) {
            onNavigateToTab('cart');
          } else if (context?.navigate) {
            context.navigate('/agent/sales/cart');
          } else {
            window.location.hash = '#/agent/sales/cart';
          }
        }}
      />
    </Suspense>
  );
};

export { SalesAgentView };

export const customerSalesAgentConfig: AgentConfig = {
  id: 'agent-sales',
  slug: 'sales',
  name: 'Sales & Orders Agent',
  description: 'Place orders, browse catalog, instant checkout, view quotations and invoices, and track dispatches.',
  subtitle: 'Your 24/7 Ordering & Account Assistant',
  isVerified: true,
  isPinned: true,
  avatarBg: '#dcfce7',
  avatarIcon: '🛍️',
  searchPlaceholder: 'Search items or ask Sales Agent...',
  applications: ['customer'],
  tags: ['customer', 'sales', 'orders'],
  tabs: [
    { id: 'chat', label: 'Chat', component: SalesChatTab },
    { id: 'catalog', label: 'Catalog', component: SalesCustomerCatalogTab },
    { id: 'cart', label: 'Cart', component: CustomerOrderCart },
    { id: 'orders', label: 'Orders', component: CustomerOrders },
    { id: 'quotes', label: 'Quotations', component: CustomerQuotations },
    { id: 'invoices', label: 'Invoices', component: CustomerInvoices },
    { id: 'enquiries', label: 'Enquiries', component: CustomerEnquiries },
    { id: 'subscriptions', label: 'Subscriptions', component: CustomerSubscriptions },
  ],
  quickPrompts: [
    { id: 'catalog', label: '🏷️ Browse Catalog', prompt: 'Show me the product catalogue' },
    { id: 'cart', label: '🛒 View Cart', prompt: 'View my shopping cart' },
    { id: 'subscriptions', label: '📜 Subscriptions', prompt: 'Show my active software subscriptions and license keys' },
    { id: 'track', label: '🚚 Track Orders', prompt: 'Track my recent orders' },
  ],
  headerActions: [
    {
      id: 'view_cart',
      label: '🛒 Cart',
      action: (ctx) => {
        if (ctx.navigate) {
          ctx.navigate('/agent/sales/cart');
        } else {
          window.location.hash = '#/agent/sales/cart';
        }
      },
    },
    {
      id: 'view_orders',
      label: '📦 Orders',
      action: (ctx) => {
        if (ctx.navigate) {
          ctx.navigate('/agent/sales/orders');
        } else {
          window.location.hash = '#/agent/sales/orders';
        }
      },
    },
  ],
};

registerAgent(customerSalesAgentConfig);
