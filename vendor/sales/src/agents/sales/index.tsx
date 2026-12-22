import React, { Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { registerAgent, AgentConfig } from '@geeksman/core-ui';
import { SalesChatTab } from './tabs/SalesChatTab';
import {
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
          hsn_code: variant?.hsn || variant?.hsn_code || product.hsn_code || product.hsn || '',
          tax_rate: Number(variant?.tax_rate ?? product.tax_rate ?? 0),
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

const VIEW_LABELS: Record<string, string> = {
  catalog: 'Product Catalogue',
  orders: 'Orders',
  quotes: 'Quotations',
  invoices: 'Invoices',
  enquiries: 'Enquiries',
  subscriptions: 'Subscriptions & Licenses',
};

const resolveViewFromHash = (): string => {
  if (typeof window === 'undefined') return 'chat';
  const match = window.location.hash.match(/#\/agent\/sales\/([a-z0-9_-]+)/i);
  const sub = match?.[1]?.toLowerCase() || '';
  if (sub === 'cart') return 'chat';
  return sub && VIEW_LABELS[sub] ? sub : 'chat';
};

const isCartHash = (): boolean =>
  typeof window !== 'undefined' && /#\/agent\/sales\/cart/i.test(window.location.hash);

const SalesWorkspaceTab: React.FC<{ context?: any; onNavigateToTab?: (tabId: string) => void }> = ({
  context,
}) => {
  const location = useLocation();
  const [activeView, setActiveView] = useState<string>(() => resolveViewFromHash());
  const [openCartTrigger, setOpenCartTrigger] = useState<number>(() => (isCartHash() ? 1 : 0));

  useEffect(() => {
    const path = location.pathname.toLowerCase();
    if (path === '/agent/sales/cart' || isCartHash()) {
      setActiveView('chat');
      setOpenCartTrigger((c) => c + 1);
      return;
    }
    const match = path.match(/^\/agent\/sales\/([a-z0-9_-]+)/i);
    const sub = match?.[1]?.toLowerCase() || '';
    if (sub && VIEW_LABELS[sub]) {
      setActiveView(sub);
    }
  }, [location.pathname]);

  const handleNavigate = (tabId: string) => {
    const normalized = String(tabId || 'chat').toLowerCase();
    if (normalized === 'cart') {
      setActiveView('chat');
      setOpenCartTrigger((c) => c + 1);
      return;
    }
    if (normalized === 'chat' || !VIEW_LABELS[normalized]) {
      setActiveView('chat');
      if (typeof window !== 'undefined' && window.location.hash.startsWith('#/agent/sales/')) {
        window.location.hash = '#/agent/sales';
      }
      return;
    }
    setActiveView(normalized);
  };

  if (activeView === 'chat') {
    return (
      <SalesChatTab
        context={context}
        onNavigateToTab={handleNavigate}
        openCartTrigger={openCartTrigger}
      />
    );
  }

  let ViewComponent: React.ComponentType<any> = SalesCustomerCatalogTab;
  if (activeView === 'orders') ViewComponent = CustomerOrders;
  else if (activeView === 'quotes') ViewComponent = CustomerQuotations;
  else if (activeView === 'invoices') ViewComponent = CustomerInvoices;
  else if (activeView === 'enquiries') ViewComponent = CustomerEnquiries;
  else if (activeView === 'subscriptions') ViewComponent = CustomerSubscriptions;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 14px',
          backgroundColor: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          onClick={() => handleNavigate('chat')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 10px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            color: '#0f172a',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={14} />
          Back to Chat
        </button>
        <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
          {VIEW_LABELS[activeView]}
        </span>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <ViewComponent context={context} onNavigateToTab={handleNavigate} />
      </div>
    </div>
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
    { id: 'chat', label: 'Chat', component: SalesWorkspaceTab },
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
