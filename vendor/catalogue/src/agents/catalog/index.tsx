import { registerAgent, AgentConfig } from '@geeksman/core-ui';
import { CatalogProductsTab, isCustomerGoToCartEnabled } from './tabs/CatalogProductsTab';

export const customerCatalogAgentConfig: AgentConfig = {
  id: 'agent-catalog',
  slug: 'catalog',
  name: 'Product Catalogue',
  description: 'Explore verified product range, real-time specifications, pricing, and availability.',
  subtitle: 'Official Product Catalogue',
  isVerified: true,
  isPinned: true,
  avatarBg: '#fef3c7',
  avatarIcon: '🏷️',
  searchPlaceholder: 'Search products by title, SKU, or category...',
  applications: ['customer'],
  tags: ['customer', 'catalogue', 'products'],
  tabs: [
    {
      id: 'products',
      label: 'PRODUCTS',
      component: CatalogProductsTab,
    },
  ],
  quickPrompts: [
    { id: 'all', label: '🏷️ All Products', prompt: 'Show all available products' },
    {
      id: 'cart',
      label: '🛒 View Cart & Checkout',
      prompt: 'Go to shopping cart',
      isVisible: () => isCustomerGoToCartEnabled(),
    },
  ],
  headerActions: [
    {
      id: 'open_cart',
      label: '🛒 Cart',
      isVisible: () => isCustomerGoToCartEnabled(),
      action: (ctx) => {
        if (ctx.navigate) {
          ctx.navigate('/agent/sales/cart');
        } else {
          window.location.hash = '#/agent/sales/cart';
        }
      },
    },
  ],
};

// Auto-register catalogue agent with Agent Registry
registerAgent(customerCatalogAgentConfig);
