import React from 'react';
import { Button, Column, DataTable, DecimalInput, Input, Select, SeriesSelectorPill, UseDocumentSeriesResult } from '@geeksman/core-ui';
import { Plus, Trash2, Edit2, Package, Receipt } from 'lucide-react';
import { SalesInvoiceFormData, SalesInvoiceLineItem } from '../SalesInvoiceFormPage.types';

interface SalesInvoiceLinesCanvasDesktopProps {
  isView: boolean;
  formData: SalesInvoiceFormData;
  updateField: <K extends keyof SalesInvoiceFormData>(field: K, value: SalesInvoiceFormData[K]) => void;
  variants: any[];
  setVariants?: React.Dispatch<React.SetStateAction<any[]>>;
  salesOrders: any[];
  handleAddLine: () => void;
  handleOpenAddModal?: () => void;
  handleOpenEditModal?: (index: number) => void;
  handleRemoveLine: (index: number) => void;
  handleLineChange: (index: number, field: keyof SalesInvoiceLineItem, value: any, extraMeta?: any) => void;
  handleSelectSalesOrder: (orderId: string) => Promise<void>;
  documentSeries?: UseDocumentSeriesResult;
}

export const SalesInvoiceLinesCanvasDesktop: React.FC<SalesInvoiceLinesCanvasDesktopProps> = ({
  isView,
  formData,
  updateField,
  variants,
  setVariants,
  salesOrders,
  handleAddLine,
  handleOpenAddModal,
  handleOpenEditModal,
  handleRemoveLine,
  handleLineChange,
  handleSelectSalesOrder,
  documentSeries,
}) => {
  const getVariantOptions = (currentVariantId?: string) => {
    const list = [...variants];
    if (currentVariantId && !list.some((v) => String(v.id) === String(currentVariantId))) {
      list.unshift({ id: currentVariantId, name: `Variant #${currentVariantId}` });
    }
    return list.map((v: any) => {
      const pName = v.product?.name || v.product_name || v.name || 'Product';
      const sku = v.sku_code || v.sku || '';
      const priceVal = v.sale_price ?? v.price ?? v.selling_price;
      const priceStr = priceVal ? ` • ₹${Number(priceVal).toFixed(2)}` : '';
      return {
        value: String(v.id),
        label: `${pName} - ${v.name || 'Default'}${sku ? ` (${sku})` : ''}${priceStr}`,
        meta: v,
      };
    });
  };

  const orderOptions = [
    { label: '-- None (Direct Invoice) --', value: '' },
    ...salesOrders.map((so: any) => ({
      label: `${so.order_number || `Order #${so.id}`}${so.customer_name_snapshot ? ` (${so.customer_name_snapshot})` : ''}`,
      value: String(so.id),
    })),
  ];

  const handleQuickAddVariant = (val: any, opt: any) => {
    const found = opt?.meta || variants.find((v: any) => String(v.id) === String(val));
    if (!found) return;
    if (setVariants) {
      setVariants((prev) => (prev.some((x) => String(x.id) === String(found.id)) ? prev : [...prev, found]));
    }
    const currentLines = [...formData.lines];
    let targetIndex = 0;
    if (
      currentLines.length === 1 &&
      !currentLines[0].variant_id &&
      !currentLines[0].product_name_snapshot &&
      currentLines[0].unit_price === 0
    ) {
      handleLineChange(0, 'variant_id', String(found.id), found);
    } else {
      targetIndex = currentLines.length;
      handleAddLine();
      setTimeout(() => {
        handleLineChange(targetIndex, 'variant_id', String(found.id), found);
      }, 30);
    }
    setTimeout(() => {
      if (handleOpenEditModal) handleOpenEditModal(targetIndex);
    }, 100);
  };

  return (
    <div className="si-col">
      {/* 1. Invoice & Order Details Header Strip */}
      <div className="si-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #f1f5f9',
            paddingBottom: '0.35rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Receipt size={16} color="#2563eb" />
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>Invoice Details</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            {!isView && documentSeries && documentSeries.seriesList.length > 0 && (
              <SeriesSelectorPill
                compact
                seriesList={documentSeries.seriesList}
                selectedSeriesCode={documentSeries.selectedSeriesCode}
                onSelectSeries={(s) => {
                  documentSeries.selectSeriesById(s.id);
                  updateField('series_id', s.id);
                  updateField('series_code', s.series_code);
                }}
              />
            )}
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b' }}>Status:</span>
            <Select
              value={formData.status || 'UNPAID'}
              disabled={isView}
              onChange={(val) => updateField('status', String(val))}
              options={[
                { value: 'UNPAID', label: 'Unpaid' },
                { value: 'PARTIALLY_PAID', label: 'Partially Paid' },
                { value: 'PAID', label: 'Paid' },
                { value: 'DRAFT', label: 'Draft' },
                { value: 'OVERDUE', label: 'Overdue' },
                { value: 'CANCELLED', label: 'Cancelled' },
              ]}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1.2fr', gap: '0.6rem', alignItems: 'end' }}>
          <div>
            <label className="si-m-label">Invoice #</label>
            <Input
              containerStyle={{ marginBottom: 0 }}
              type="text"
              placeholder={
                formData.auto_generate_invoice_number
                  ? documentSeries?.nextPreview
                    ? `Auto (${documentSeries.nextPreview})`
                    : 'Auto #'
                  : 'INV-001'
              }
              value={formData.invoice_number}
              disabled={isView || formData.auto_generate_invoice_number}
              onChange={(e) => updateField('invoice_number', e.target.value)}
            />
          </div>

          <div>
            <label className="si-m-label">Invoice Date</label>
            <Input
              containerStyle={{ marginBottom: 0 }}
              type="date"
              value={formData.invoice_date}
              disabled={isView}
              onChange={(e) => updateField('invoice_date', e.target.value)}
            />
          </div>

          <div>
            <label className="si-m-label">Due Date</label>
            <Input
              containerStyle={{ marginBottom: 0 }}
              type="date"
              value={formData.due_date || ''}
              disabled={isView}
              onChange={(e) => updateField('due_date', e.target.value)}
            />
          </div>

          <div>
            <label className="si-m-label">Link Sales Order</label>
            <Select
              options={orderOptions}
              value={formData.sales_order_id ? String(formData.sales_order_id) : ''}
              disabled={isView}
              onChange={(val) => handleSelectSalesOrder(String(val))}
              placeholder="Convert order..."
            />
          </div>
        </div>
      </div>

      {/* 2. Quick Catalogue Search & Add Line Toolbar */}
      <div className="si-card" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Select
            dropdownStyle={{ zIndex: 99999, minWidth: '460px' }}
            options={[]}
            value=""
            disabled={isView}
            onChange={handleQuickAddVariant}
            placeholder="⚡ Search catalog for products (type product name, SKU, or scan barcode)..."
            async={{
              url: '/catalogue/variants',
              searchParam: 'search',
              params: { limit: 50 },
              debounceMs: 250,
              minSearchLength: 0,
              transform: (res: any) => {
                const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
                if (setVariants) {
                  setVariants((prev) => {
                    const next = [...prev];
                    list.forEach((v: any) => {
                      if (!next.some((x) => String(x.id) === String(v.id))) next.push(v);
                    });
                    return next;
                  });
                }
                return list.map((v: any) => {
                  const pName = v.product?.name || v.product_name || v.name || 'Product';
                  const sku = v.sku_code || v.sku || '';
                  const price =
                    v.sale_price ?? v.salePrice ?? v.price ?? v.selling_price ?? v.mrp ?? v.subscription_rule?.base_renewal_price;
                  const priceStr = price !== undefined && price !== null ? ` • ₹${Number(price).toFixed(2)}` : '';
                  return {
                    value: String(v.id),
                    label: `${pName} - ${v.name || 'Default'}${sku ? ` (${sku})` : ''}${priceStr}`,
                    meta: v,
                  };
                });
              },
            }}
          />
        </div>

        {!isView && (
          <Button variant="primary" onClick={handleOpenAddModal || handleAddLine}>
            <Plus size={14} />
            <span>Add Item Modal</span>
          </Button>
        )}
      </div>

      {/* 3. Invoiced Products Table */}
      <div className="si-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Package size={16} color="#2563eb" />
          <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
            Invoiced Products & Services ({formData.lines.length})
          </span>
        </div>

        <DataTable
          hideSearch
          data={formData.lines}
          onRowClick={(row) => {
            const idx = formData.lines.indexOf(row);
            if (idx >= 0 && !isView && handleOpenEditModal) {
              handleOpenEditModal(idx);
            }
          }}
          columns={[
            {
              key: 'index',
              label: '#',
              width: '36px',
              align: 'center',
              render: (_val, _line, idx) => (
                <span style={{ fontWeight: 600, color: '#64748b' }}>{idx + 1}</span>
              ),
            },
            {
              key: 'product_name_snapshot',
              label: 'Product / Variant *',
              width: '220px',
              render: (_val, line, idx) => {
                const selectedVariant = variants.find(
                  (v) =>
                    String(v.id) === String(line.variant_id) ||
                    (line.sku && String(v.sku_code || v.sku) === String(line.sku))
                );
                const pName =
                  line.product_name_snapshot && line.product_name_snapshot !== 'Product'
                    ? line.product_name_snapshot
                    : selectedVariant?.product?.name ||
                      selectedVariant?.product_name ||
                      selectedVariant?.name ||
                      (line.sku ? `Item (${line.sku})` : line.variant_id ? `Variant #${line.variant_id}` : '');
                const skuCode = line.sku || selectedVariant?.sku || selectedVariant?.sku_code || '';
                return pName ? (
                  <div>
                    <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.78rem' }}>{pName}</div>
                    {skuCode && <div style={{ fontSize: '0.68rem', color: '#64748b' }}>SKU: {skuCode}</div>}
                  </div>
                ) : (
                  <Select
                    options={getVariantOptions(line.variant_id)}
                    value={line.variant_id || ''}
                    disabled={isView}
                    onChange={(val, opt: any) => handleLineChange(idx, 'variant_id', String(val), opt?.meta)}
                    placeholder="Select product or variant..."
                  />
                );
              },
            },
            {
              key: 'hsn_code_snapshot',
              label: 'HSN / SAC',
              width: '100px',
              render: (_val, line, idx) => (
                <Input
                  containerStyle={{ marginBottom: 0 }}
                  value={line.hsn_code_snapshot || ''}
                  disabled={isView}
                  onChange={(e) => handleLineChange(idx, 'hsn_code_snapshot', e.target.value)}
                  placeholder="HSN"
                />
              ),
            },
            {
              key: 'quantity',
              label: 'Qty *',
              width: '80px',
              render: (_val, line, idx) => (
                <Input
                  containerStyle={{ marginBottom: 0 }}
                  type="number"
                  min="1"
                  value={line.quantity}
                  disabled={isView}
                  onChange={(e) => handleLineChange(idx, 'quantity', Math.max(1, Number(e.target.value) || 1))}
                />
              ),
            },
            {
              key: 'free_qty',
              label: 'Free Qty',
              width: '80px',
              render: (_val, line, idx) => <DecimalInput aria-label="Free Qty" min={0} placeholder="0" value={line.free_qty ?? 0} disabled={isView} onClick={(e) => e.stopPropagation()} onValueChange={(val) => handleLineChange(idx, 'free_qty', val)} />,
            },
            {
              key: 'mrp',
              label: 'MRP (₹)',
              width: '95px',
              render: (_val, line, idx) => (
                <Input
                  containerStyle={{ marginBottom: 0 }}
                  type="number"
                  min="0"
                  step="0.01"
                  value={line.mrp ?? 0}
                  disabled={isView}
                  onChange={(e) => handleLineChange(idx, 'mrp', Math.max(0, Number(e.target.value) || 0))}
                />
              ),
            },
            {
              key: 'unit_price',
              label: 'Unit Price (₹)',
              width: '110px',
              render: (_val, line, idx) => (
                <Input
                  containerStyle={{ marginBottom: 0 }}
                  type="number"
                  min="0"
                  step="0.01"
                  value={line.unit_price}
                  disabled={isView}
                  onChange={(e) => handleLineChange(idx, 'unit_price', Math.max(0, Number(e.target.value) || 0))}
                />
              ),
            },
            {
              key: 'discount_amount',
              label: 'Disc (₹)',
              width: '95px',
              render: (_val, line, idx) => (
                <Input
                  containerStyle={{ marginBottom: 0 }}
                  type="number"
                  min="0"
                  step="0.01"
                  value={line.discount_amount ?? 0}
                  disabled={isView}
                  onChange={(e) => handleLineChange(idx, 'discount_amount', Math.max(0, Number(e.target.value) || 0))}
                />
              ),
            },
            {
              key: 'tax_amount',
              label: 'Tax (₹)',
              width: '90px',
              render: (_val, line) => (
                <div style={{ fontSize: '0.74rem', color: '#475569' }}>
                  <div style={{ fontWeight: 600 }}>₹{Number(line.tax_amount || 0).toFixed(2)}</div>
                  <div style={{ fontSize: '0.66rem', color: '#94a3b8' }}>({line.tax_percent || 0}%)</div>
                </div>
              ),
            },
            {
              key: 'line_total',
              label: 'Line Total (₹)',
              width: '110px',
              align: 'right',
              render: (_val, line) => (
                <span style={{ fontWeight: 700, color: '#0f172a' }}>
                  ₹{Number(line.line_total || 0).toFixed(2)}
                </span>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              width: '60px',
              align: 'center',
              render: (_val, _line, idx) =>
                !isView ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                    {handleOpenEditModal && (
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(idx)}
                        title="Edit Item Details"
                        style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', padding: '2px' }}
                      >
                        <Edit2 size={13} />
                      </button>
                    )}
                    {formData.lines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLine(idx)}
                        title="Remove Line Item"
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ) : null,
            },
          ] as Column<SalesInvoiceLineItem>[]}
        />
      </div>
    </div>
  );
};
