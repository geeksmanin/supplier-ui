import React from 'react';
import { Button } from '@geeksman/core-ui';
import { X, Search } from 'lucide-react';
import { DeskSk } from './ProductDetail.desktop.styles';
import { MobSk } from './ProductDetail.mobile.styles';

interface AddonDrawerProps {
  variant: 'desktop' | 'mobile';
  open: boolean;
  onClose: () => void;
  addonSearchQuery: string;
  setAddonSearchQuery: (q: string) => void;
  searchingAddons: boolean;
  addonSearchResults: any[];
  selectedAddonIDs: string[];
  setSelectedAddonIDs: React.Dispatch<React.SetStateAction<string[]>>;
  handleLinkAddons: () => void;
}

export const ProductDetailAddonDrawer: React.FC<AddonDrawerProps> = ({
  variant,
  open,
  onClose,
  addonSearchQuery,
  setAddonSearchQuery,
  searchingAddons,
  addonSearchResults,
  selectedAddonIDs,
  setSelectedAddonIDs,
  handleLinkAddons,
}) => {
  if (!open) return null;
  const p = variant === 'desktop' ? 'pd-desk' : 'pd-mob';
  const SkComp = variant === 'desktop' ? DeskSk : MobSk;

  return (
    <div className={variant === 'desktop' ? 'pd-desk-drawer' : 'pd-mob-sheet'}>
      <div className={variant === 'desktop' ? 'pd-desk-drawer-header' : 'pd-mob-sheet-header'}>
        <h3 className={variant === 'desktop' ? 'pd-desk-drawer-title' : 'pd-mob-sheet-title'}>Link Addon Products</h3>
        <button onClick={onClose} className={variant === 'desktop' ? 'pd-desk-drawer-close' : 'pd-mob-sheet-close'}>
          <X size={20} />
        </button>
      </div>
      <div className={variant === 'desktop' ? 'pd-desk-drawer-body' : 'pd-mob-sheet-body'}>
        <div className={variant === 'desktop' ? 'pd-desk-search-box' : 'pd-mob-sheet-search'}>
          <Search size={16} color="#64748b" />
          <input
            type="text"
            placeholder="Search addon products..."
            value={addonSearchQuery}
            onChange={(e) => setAddonSearchQuery(e.target.value)}
            className={variant === 'desktop' ? 'pd-desk-search-input' : 'pd-mob-sheet-search-input'}
          />
        </div>
        <div className={variant === 'desktop' ? 'pd-desk-drawer-list' : 'pd-mob-sheet-list'}>
          {searchingAddons ? (
            <div className={`${p}-col`} style={{ gap: '0.5rem' }}>
              {[...Array(4)].map((_, i) => (
                <SkComp key={i} w="100%" h={variant === 'desktop' ? '3rem' : '2.8rem'} />
              ))}
            </div>
          ) : addonSearchResults.length > 0 ? (
            addonSearchResults.map((addon) => (
              <label key={addon.id} className={variant === 'desktop' ? 'pd-desk-addon-row' : 'pd-mob-sheet-item'}>
                <input
                  type="checkbox"
                  checked={selectedAddonIDs.includes(addon.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedAddonIDs((prev) => [...prev, addon.id]);
                    } else {
                      setSelectedAddonIDs((prev) => prev.filter((x) => x !== addon.id));
                    }
                  }}
                />
                <div className={`${p}-col`} style={{ textAlign: 'left', gap: '0.1rem' }}>
                  <span className={`${p}-addon-name`}>{addon.name}</span>
                  <span
                    className={variant === 'desktop' ? 'pd-desk-td-muted' : 'pd-mob-header-sub'}
                    style={variant === 'desktop' ? { fontSize: '0.75rem' } : undefined}
                  >
                    {addon.sku_code || 'No SKU'}
                  </span>
                </div>
              </label>
            ))
          ) : (
            <div className={`${p}-no-media`}>No unlinked addons found.</div>
          )}
        </div>
      </div>
      <div className={variant === 'desktop' ? 'pd-desk-drawer-footer' : 'pd-mob-sheet-footer'}>
        <Button variant="secondary" onClick={onClose} style={{ flex: 1 }}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleLinkAddons} disabled={selectedAddonIDs.length === 0} style={{ flex: 1 }}>
          {variant === 'desktop' ? `Link Selected (${selectedAddonIDs.length})` : `Link (${selectedAddonIDs.length})`}
        </Button>
      </div>
    </div>
  );
};
