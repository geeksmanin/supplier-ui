import React, { useState, useEffect, useMemo } from 'react';
import { apiClient, useToast, useMediaQuery } from '@geeksman/core-ui';
import { ConvertQuotationModalProps, ConvertLineItem } from './ConvertQuotationModal.types';
import { ConvertQuotationModalDesktop } from './ConvertQuotationModal.desktop';
import { ConvertQuotationModalMobile } from './ConvertQuotationModal.mobile';

export const ConvertQuotationModal: React.FC<ConvertQuotationModalProps> = ({
  isOpen,
  onClose,
  quotation,
  onConverted,
  onRefresh,
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lines, setLines] = useState<ConvertLineItem[]>([]);
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('');
  const [notes, setNotes] = useState('');

  // Fetch quotation lines on open
  useEffect(() => {
    if (isOpen && quotation?.id) {
      setNotes(`Converted from Quotation ${quotation.quotation_number}`);
      setExpectedDeliveryDate('');
      setLoading(true);

      apiClient
        .get(`/sales/quotations/${quotation.id}`)
        .then((res) => {
          const data = res.data?.data;
          const rawLines = data?.lines || [];
          const initialLines: ConvertLineItem[] = rawLines.map((l: any) => {
            const qty = Number(l.quantity || 0);
            const converted = Number(l.converted_quantity || 0);
            const remaining = Math.max(0, qty - converted);

            return {
              id: l.id,
              product_id: l.product_id,
              variant_id: l.variant_id,
              product_name_snapshot: l.product_name_snapshot,
              sku: l.sku?.String || l.sku || '',
              quantity: qty,
              converted_quantity: converted,
              unit_price: Number(l.unit_price || 0),
              line_total: Number(l.line_total || 0),
              selected: remaining > 0,
              convertQuantity: remaining,
            };
          });
          setLines(initialLines);
        })
        .catch((err) => {
          console.error('Failed to fetch quotation lines:', err);
          showToast(err?.response?.data?.message || err?.message || 'Could not load quotation lines', 'error');
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLines([]);
    }
  }, [isOpen, quotation?.id]);

  const handleToggleLine = (id: number) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id === id) {
          const remaining = Math.max(0, l.quantity - l.converted_quantity);
          const nextSelected = !l.selected;
          return {
            ...l,
            selected: nextSelected,
            convertQuantity: nextSelected && l.convertQuantity <= 0 ? remaining : l.convertQuantity,
          };
        }
        return l;
      })
    );
  };

  const handleChangeConvertQty = (id: number, qty: number) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id === id) {
          const remaining = Math.max(0, l.quantity - l.converted_quantity);
          const clamped = Math.max(0, Math.min(qty, remaining));
          return {
            ...l,
            convertQuantity: clamped,
            selected: clamped > 0,
          };
        }
        return l;
      })
    );
  };

  const handleQuickFillMax = (id: number) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id === id) {
          const remaining = Math.max(0, l.quantity - l.converted_quantity);
          return {
            ...l,
            convertQuantity: remaining,
            selected: remaining > 0,
          };
        }
        return l;
      })
    );
  };

  const totalSelectedItems = useMemo(() => {
    return lines.filter((l) => l.selected && l.convertQuantity > 0).length;
  }, [lines]);

  const totalConvertAmount = useMemo(() => {
    return lines
      .filter((l) => l.selected && l.convertQuantity > 0)
      .reduce((sum, l) => sum + l.convertQuantity * l.unit_price, 0);
  }, [lines]);

  const handleConvert = async () => {
    if (!quotation) return;

    const selectedLines = lines.filter((l) => l.selected && l.convertQuantity > 0);
    if (selectedLines.length === 0) {
      showToast('Please select at least one item with a quantity greater than 0 to convert.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payload: any = {
        lines: selectedLines.map((l) => ({
          quotation_line_id: l.id,
          quantity: l.convertQuantity,
        })),
        notes: notes.trim() || undefined,
      };

      if (expectedDeliveryDate) {
        payload.expected_delivery_date = new Date(expectedDeliveryDate).toISOString();
      }

      const res = await apiClient.post(`/sales/quotations/${quotation.id}/convert-to-order`, payload);
      const resData = res.data?.data;
      const salesOrder = resData?.sales_order;

      showToast(
        salesOrder?.order_number
          ? `Sales Order ${salesOrder.order_number} created successfully!`
          : 'Sales Order created successfully!',
        'success'
      );

      onClose();
      if (onConverted && salesOrder) {
        onConverted(salesOrder);
      }
      if (onRefresh) {
        onRefresh();
      }
    } catch (err: any) {
      console.error('Failed to convert quotation:', err);
      showToast(err?.response?.data?.message || err?.message || 'Could not convert quotation to sales order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || !quotation) return null;

  const subProps = {
    isOpen,
    onClose,
    quotation,
    loading,
    submitting,
    lines,
    expectedDeliveryDate,
    setExpectedDeliveryDate,
    notes,
    setNotes,
    onToggleLine: handleToggleLine,
    onChangeConvertQty: handleChangeConvertQty,
    onQuickFillMax: handleQuickFillMax,
    onConvert: handleConvert,
    totalSelectedItems,
    totalConvertAmount,
  };

  return isDesktop ? (
    <ConvertQuotationModalDesktop {...subProps} />
  ) : (
    <ConvertQuotationModalMobile {...subProps} />
  );
};
