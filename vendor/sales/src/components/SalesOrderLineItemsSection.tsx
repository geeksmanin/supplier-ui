import React from 'react';
import {
  SpreadsheetGrid,
  SpreadsheetColumn,
  ImageThumbnailWithZoom,
} from '@geeksman/core-ui';
import { ExternalLink, Plus } from 'lucide-react';
import { getCurrencySymbol } from '../utils/currency';
import { MaxxStockBadge } from './MaxxStockBadge';
import type { SalesOrderLine } from '../hooks/useSalesOrderForm';

export interface SalesOrderLineItemsSectionProps {
  isView: boolean;
  lines: SalesOrderLine[];
  variants: any[];
  currencyCode: string;
  handleAddRow: () => void;
  handleRemoveRow: (index: number) => void;
  handleSpreadsheetChange: (newData: any[]) => void;
  handleSearchVariants: (term: string) => void;
  navigateToVariant: (variantId: string) => void;
}

export const SalesOrderLineItemsSection: React.FC<SalesOrderLineItemsSectionProps> = ({
  isView,
  lines,
  variants,
  currencyCode,
  handleAddRow,
  handleRemoveRow,
  handleSpreadsheetChange,
  handleSearchVariants,
  navigateToVariant,
}) => {
  const spreadsheetColumns: SpreadsheetColumn[] = [
    {
      key: 'variant_id',
      label: 'Product / Variant',
      type: 'async-select',
      options: [
        { value: 'CREATE_NEW_PRODUCT', label: '+ Create Product...' },
        ...variants.map((v) => ({
          value: String(v.id),
          label: `${v.name} (${v.sku_code || 'No SKU'})`,
          external_id: v.external_id,
          sale_price: v.sale_price,
          hsn: v.hsn || v.hsn_code,
        })),
      ],
      placeholder: 'Search product or variant...',
      width: '42%',
      render: (val: any, row: any) => {
        if (val === 'CREATE_NEW_PRODUCT') return '+ Create Product...';
        const v = variants.find((x) => String(x.id) === String(row.variant_id || val));
        const displayName = row.product_name_snapshot || (v ? v.name : val) || '-';
        const sku = row.sku || v?.sku_code;
        const extId = v?.external_id || row.product_snapshot_json?.external_id;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.85rem' }}>
              {displayName} {sku ? `(${sku})` : ''}
            </div>
            {extId && (
              <div style={{ marginTop: '2px' }}>
                <MaxxStockBadge productId={extId} orderQty={Number(row.quantity) || 1} />
              </div>
            )}
          </div>
        );
      },
      renderOption: (option: any) => {
        if (option.value === 'CREATE_NEW_PRODUCT') {
          return <span style={{ color: '#2563eb', fontWeight: 600 }}>{option.label}</span>;
        }
        return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', width: '100%' }}>
            <span style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.85rem' }}>{option.label}</span>
            {option.external_id && <MaxxStockBadge productId={option.external_id} showRate={true} />}
          </div>
        );
      },
      async: {
        onSearch: (term: string) => handleSearchVariants(term),
      } as any,
    },
    { key: 'quantity', label: 'Quantity', type: 'number', width: '14%' },
    { key: 'unit_price', label: `Unit Price (${getCurrencySymbol(currencyCode)})`, type: 'number', width: '18%' },
    { key: 'tax_amount', label: `Tax Amount (${getCurrencySymbol(currencyCode)})`, type: 'number', width: '14%' },
    {
      key: 'line_total',
      label: `Line Total (${getCurrencySymbol(currencyCode)})`,
      type: 'readonly',
      width: '12%',
      render: (_val: any, row: any) => {
        const total = (Number(row.quantity) || 0) * (Number(row.unit_price) || 0) + (Number(row.tax_amount) || 0);
        return `${getCurrencySymbol(currencyCode)} ${total.toFixed(2)}`;
      },
    },
  ];

  return (
    <div className="so-card">
      <div className="so-card-header">
        <div>
          <h3 className="so-card-title">
            <span>📦</span>
            <span>Line Items & Live Inventory Pricing</span>
          </h3>
          <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
            Live rates, GST calculation, and real-time MaxxERP stock badges update automatically upon selection.
          </p>
        </div>
        {!isView && (
          <button type="button" onClick={handleAddRow} className="so-add-row-btn">
            <Plus size={14} />
            <span>Add Line Item</span>
          </button>
        )}
      </div>

      {isView ? (
        <div className="so-table-scroll">
          <table className="so-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>#</th>
                <th>Product / Variant</th>
                <th style={{ width: '100px', textAlign: 'right' }}>Qty</th>
                <th style={{ width: '120px', textAlign: 'right' }}>Unit Price ({getCurrencySymbol(currencyCode)})</th>
                <th style={{ width: '110px', textAlign: 'right' }}>Tax ({getCurrencySymbol(currencyCode)})</th>
                <th style={{ width: '130px', textAlign: 'right' }}>Total ({getCurrencySymbol(currencyCode)})</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((item, idx) => {
                const snap =
                  item.product_snapshot_json && typeof item.product_snapshot_json === 'object'
                    ? item.product_snapshot_json
                    : typeof item.product_snapshot_json === 'string'
                      ? (() => { try { return JSON.parse(item.product_snapshot_json); } catch { return {}; } })()
                      : {};
                const imageUrl = snap.image_path || (Array.isArray(snap.image_paths) && snap.image_paths[0]) || '';
                const variantId = item.variant_id || snap.variant_id || '';
                const skuCode = item.sku || snap.sku_code || '';
                const displayName = item.product_name_snapshot || snap.name || snap.product_name || `Line #${idx + 1}`;
                const variantObj = variants.find((v) => String(v.id) === String(variantId));
                const rawHsn = item.hsn_code_snapshot || snap.hsn_code || variantObj?.hsn || variantObj?.hsn_code || '';
                const isCorruptedHsn = typeof rawHsn === 'string' && (rawHsn.includes('+') || rawHsn.includes('/') || rawHsn.toLowerCase().includes('powder') || rawHsn.toLowerCase().includes('hdpe') || rawHsn === snap.sku_code || rawHsn === item.sku);
                const hsn = !isCorruptedHsn ? rawHsn || variantObj?.hsn || variantObj?.hsn_code || '' : variantObj?.hsn || variantObj?.hsn_code || '';

                return (
                  <tr key={item.id || `${variantId}-${idx}`} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ color: '#94a3b8', fontWeight: 600 }}>{idx + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div onClick={() => variantId && navigateToVariant(String(variantId))} style={{ cursor: variantId ? 'pointer' : 'default' }}>
                          <ImageThumbnailWithZoom src={imageUrl} alt={displayName} size={38} zoomSize={220} rounded={8} />
                        </div>
                        <div>
                          <div
                            onClick={() => variantId && navigateToVariant(String(variantId))}
                            style={{ fontWeight: 600, color: variantId ? '#2563eb' : '#1e293b', cursor: variantId ? 'pointer' : 'default', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                          >
                            <span>{displayName}</span>
                            {variantId && <ExternalLink size={12} />}
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '2px', fontSize: '0.75rem', color: '#64748b' }}>
                            {skuCode && <span style={{ fontFamily: 'monospace' }}>SKU: {skuCode}</span>}
                            {hsn && <span>{skuCode ? '• ' : ''}HSN: <strong>{hsn}</strong></span>}
                            {(variantObj?.external_id || snap.external_id) && <MaxxStockBadge productId={variantObj?.external_id || snap.external_id} />}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600, color: '#0f172a' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right', color: '#334155' }}>{Number(item.unit_price || 0).toFixed(2)}</td>
                    <td style={{ textAlign: 'right', color: '#64748b' }}>{Number(item.tax_amount || 0).toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                      {Number(item.line_total || item.quantity * item.unit_price + item.tax_amount || 0).toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <SpreadsheetGrid
            columns={spreadsheetColumns}
            data={lines}
            onChange={handleSpreadsheetChange}
            onRemoveRow={handleRemoveRow}
          />
        </div>
      )}
    </div>
  );
};
