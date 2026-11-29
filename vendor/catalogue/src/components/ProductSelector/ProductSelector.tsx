import React, { useState, useCallback } from 'react';
import { QrCode, Package, Layers } from 'lucide-react';
import {
  SearchableEntitySelect,
  BarcodeQRScannerModal,
  normalizeSearchToken,
  useToast,
  Button,
  resolveMediaUrl,
} from '@geeksman/core-ui';
import { useCatalogue, CatalogueItem } from '../../hooks/useCatalogue';
import {
  ProductSelectorProps,
  ProductSelectorItem,
} from './ProductSelector.types';

export const ProductSelector: React.FC<ProductSelectorProps> = ({
  value,
  onChange,
  selectionMode = 'both',
  productTypes,
  placeholder = 'Search by Name, SKU, or Barcode...',
  disabled = false,
  required = false,
  clearable = true,
  showScanner = true,
  showPreview = true,
  scannerProps,
  style,
  className,
  selectedItem,
  onScanSuccess,
  showPrice = true,
}) => {
  const { showToast } = useToast();
  const { fetchProducts, getByBarcode, getBySKU } = useCatalogue({ debounceMs: 200, limit: 40 });
  const [scannerOpen, setScannerOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<ProductSelectorItem | null>(selectedItem || null);

  // Sync selectedItem prop if provided externally
  React.useEffect(() => {
    if (selectedItem !== undefined) {
      setActiveItem(selectedItem);
    }
  }, [selectedItem]);

  // Convert raw CatalogueItem to flat ProductSelectorItems
  const expandCatalogueItems = useCallback(
    (rawItems: CatalogueItem[]): ProductSelectorItem[] => {
      const results: ProductSelectorItem[] = [];

      for (const item of rawItems) {
        // Filter by productTypes if specified
        if (productTypes && productTypes.length > 0) {
          const type = (item as any).product_type || (item as any).type || 'goods';
          if (!productTypes.includes(type)) {
            continue;
          }
        }

        const variantsList = Array.isArray(item.variants) ? item.variants : [];
        const hasVariants = variantsList.length > 0;
        const isSingleVariant = variantsList.length === 1;

        // Item 2: When single variant, collapse directly to the variant
        if (isSingleVariant) {
          const v = variantsList[0];
          results.push({
            ...item,
            id: String(v.id || item.variant_id || item.id),
            variant_id: String(v.id || item.variant_id || item.id),
            product_id: item.id,
            product_name: item.name,
            name: `${item.name}${v.name && v.name !== 'Default' && v.name !== 'Regular' ? ` - ${v.name}` : ''}`,
            variant_name: v.name || v.title || '',
            sku: v.sku || v.sku_code || item.sku || '',
            barcode: v.barcode || item.barcode || '',
            selling_price: Number(v.selling_price || v.price || item.selling_price || 0),
            mrp: Number(v.mrp || item.mrp || 0),
            uom: v.uom || item.uom || 'PCS',
            image_url: v.image_url || item.image_url || '',
            is_variant: true,
          });
          continue;
        }

        // If mode is 'product' or 'both', include parent product
        if (selectionMode === 'product' || selectionMode === 'both' || !hasVariants) {
          results.push({ ...item, variant_id: item.variant_id || String(item.id), product_id: item.id, product_name: item.name, variant_name: '', is_variant: false });
        }

        // If mode is 'variant' or 'both' and multi-variants exist, expand variants
        if ((selectionMode === 'variant' || selectionMode === 'both') && hasVariants) {
          for (const v of variantsList) {
            results.push({
              ...item,
              id: `${item.id}-${v.id}`,
              variant_id: String(v.id),
              product_id: item.id,
              product_name: item.name,
              name: `${item.name} - ${v.name || v.title || 'Variant'}`,
              variant_name: v.name || v.title || '',
              sku: v.sku || v.sku_code || item.sku || '',
              barcode: v.barcode || item.barcode || '',
              selling_price: Number(v.selling_price || v.price || item.selling_price || 0),
              mrp: Number(v.mrp || item.mrp || 0),
              uom: v.uom || item.uom || 'PCS',
              image_url: v.image_url || item.image_url || '',
              is_variant: true,
            });
          }
        }
      }

      return results;
    },
    [selectionMode, productTypes]
  );

  // Async search fetcher
  const handleFetchEntities = useCallback(
    async (searchTerm: string): Promise<ProductSelectorItem[]> => {
      const raw = await fetchProducts(searchTerm, 1, false);
      return expandCatalogueItems(raw);
    },
    [fetchProducts, expandCatalogueItems]
  );

  // Scanner resolution handler
  const handleScanSuccess = useCallback(
    async (scannedData: any) => {
      const scannedCode = typeof scannedData === 'string' ? scannedData : scannedData?.barcode || scannedData?.sku;
      if (!scannedCode) return;

      setScannerOpen(false);

      // 1. First attempt exact barcode cache resolution
      let item = await getByBarcode(scannedCode);
      // 2. Fallback to SKU lookup
      if (!item) {
        item = await getBySKU(scannedCode);
      }

      if (item) {
        const expanded = expandCatalogueItems([item]);
        const target = expanded[0] || item;
        const targetId = String(target.variant_id || target.id);
        setActiveItem(target);
        onChange(targetId, target);
        if (onScanSuccess) onScanSuccess(target);
        showToast(`Matched: ${target.name}`, 'success');
      } else if (typeof scannedData === 'object' && scannedData?.id) {
        // Scanned data already contains resolved item
        const mapped = expandCatalogueItems([scannedData])[0] || scannedData;
        const targetId = String(mapped.variant_id || mapped.id);
        setActiveItem(mapped);
        onChange(targetId, mapped);
        if (onScanSuccess) onScanSuccess(mapped);
        showToast(`Matched: ${mapped.name}`, 'success');
      } else {
        showToast(`No item found for barcode: ${scannedCode}`, 'error');
      }
    },
    [getByBarcode, getBySKU, expandCatalogueItems, onChange, onScanSuccess, showToast]
  );

  const getEntityTokens = useCallback((item: ProductSelectorItem): string[] => {
    const tokens: string[] = [];
    if (item.name) tokens.push(item.name, normalizeSearchToken(item.name));
    if (item.variant_name) tokens.push(item.variant_name, normalizeSearchToken(item.variant_name));
    if (item.sku) tokens.push(item.sku, normalizeSearchToken(item.sku));
    if (item.barcode) tokens.push(item.barcode, normalizeSearchToken(item.barcode));
    return tokens;
  }, []);

  // Dropdown option row renderer
  const renderOption = useCallback((entity: ProductSelectorItem, isSelected: boolean) => {
    return (
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', width: '100%', boxSizing: 'border-box',
          backgroundColor: isSelected ? '#F0FDF4' : 'transparent',
          borderLeft: isSelected ? '3px solid #008069' : '3px solid transparent',
        }}
      >
        {/* Thumbnail or Fallback Icon */}
        <div
          style={{
            width: 36, height: 36, borderRadius: 8,
            backgroundColor: entity.is_variant ? '#EFF6FF' : '#F1F5F9',
            border: entity.is_variant ? '1px solid #BFDBFE' : '1px solid #E2E8F0',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden',
          }}
        >
          {entity.image_url ? (
            <img
              src={resolveMediaUrl(entity.image_url)}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
            />
          ) : entity.is_variant ? (
            <Layers size={18} color="#2563EB" />
          ) : (
            <Package size={18} color="#64748B" />
          )}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '0.86rem', fontWeight: 700, color: '#0F172A',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}
            >
              {entity.name}
            </span>
            <span
              style={{
                fontSize: '0.62rem', fontWeight: 700,
                color: entity.is_variant ? '#1D4ED8' : '#059669',
                backgroundColor: entity.is_variant ? '#EFF6FF' : '#ECFDF5',
                padding: '1px 6px', borderRadius: 4,
                border: entity.is_variant ? '1px solid #DBEAFE' : '1px solid #A7F3D0',
                textTransform: 'uppercase',
              }}
            >
              {entity.is_variant ? 'Variant' : 'Product'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 2, fontSize: '0.74rem', color: '#64748B' }}>
            {entity.sku && <span>SKU: <strong style={{ color: '#334155' }}>{entity.sku}</strong></span>}
            {entity.barcode && <span>Bar: <strong style={{ color: '#334155' }}>{entity.barcode}</strong></span>}
            {entity.uom && <span>Unit: {entity.uom}</span>}
            {showPrice && Number(entity.selling_price || 0) > 0 && (
              <span style={{ color: '#008069', fontWeight: 700 }}>
                ₹{Number(entity.selling_price).toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }, [showPrice]);

  // Rule 13 "Small Box" preview card renderer
  const renderPreview = useCallback(
    (entity: ProductSelectorItem, onClear: () => void) => {
      if (!showPreview) return null;
      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '10px 14px',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            marginTop: 8,
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 8,
                backgroundColor: entity.is_variant ? '#EFF6FF' : '#FFFFFF',
                border: '1px solid #CBD5E1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                overflow: 'hidden',
              }}
            >
              {entity.image_url ? (
                <img
                  src={resolveMediaUrl(entity.image_url)}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : entity.is_variant ? (
                <Layers size={20} color="#2563EB" />
              ) : (
                <Package size={20} color="#008069" />
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: '#0F172A',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {entity.name}
                </span>
                <span
                  style={{
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    color: entity.is_variant ? '#2563EB' : '#008069',
                    backgroundColor: entity.is_variant ? '#EFF6FF' : '#E6F4EA',
                    padding: '1px 5px',
                    borderRadius: 4,
                  }}
                >
                  {entity.is_variant ? 'Variant' : 'Product'}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: '0.74rem',
                  color: '#64748B',
                  marginTop: 2,
                }}
              >
                {entity.sku && <span>SKU: <strong style={{ color: '#334155' }}>{entity.sku}</strong></span>}
                {entity.barcode && <span>Code: <strong style={{ color: '#334155' }}>{entity.barcode}</strong></span>}
                {entity.uom && <span>Unit: {entity.uom}</span>}
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            onClick={onClear}
            style={{
              padding: '4px 10px',
              fontSize: '0.74rem',
              fontWeight: 600,
              borderRadius: 6,
              flexShrink: 0,
            }}
          >
            Change
          </Button>
        </div>
      );
    },
    [showPreview]
  );

  return (
    <div className={`product-selector-wrapper ${className || ''}`} style={{ width: '100%', ...style }}>
      <SearchableEntitySelect<ProductSelectorItem>
        value={value ? String(value) : ''}
        onChange={(val, entity) => {
          const selected = Array.isArray(entity) ? entity[0] : entity || null;
          setActiveItem(selected);
          onChange(String(val || ''), selected);
        }}
        fetchEntities={handleFetchEntities}
        selectedEntity={activeItem}
        getEntityId={(e) => String(e.variant_id || e.id)}
        getEntityLabel={(e) => e.name}
        getEntitySearchTokens={getEntityTokens}
        renderOption={renderOption}
        renderPreview={renderPreview}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        clearable={clearable}
        variant="form"
        leftIcon={<Package size={17} color="#64748B" />}
        rightElement={
          showScanner ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setScannerOpen(true);
              }}
              title="Scan Barcode or QR Code"
              aria-label="Scan Barcode or QR Code"
              style={{
                border: 'none',
                background: 'none',
                padding: '4px 6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#008069',
                borderRadius: 6,
                transition: 'background-color 0.15s ease',
              }}
            >
              <QrCode size={18} />
            </button>
          ) : undefined
        }
      />

      {/* Embedded Barcode & QR Scanner Modal */}
      {showScanner && (
        <BarcodeQRScannerModal
          isOpen={scannerOpen}
          onClose={() => setScannerOpen(false)}
          onScanSuccess={handleScanSuccess}
          lookupUrl="/catalogue/variants"
          title="Scan Product Barcode or QR"
          subtitle="Point camera at code or hold to scan"
          showTextInput={scannerProps?.showTextInput ?? false}
          fullscreen={true}
          {...scannerProps}
        />
      )}
    </div>
  );
};

// Also export as ProductSelect alias
export const ProductSelect = ProductSelector;
