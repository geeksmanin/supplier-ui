import React, { useState } from 'react';
import styles from './MaxxPurchaseOrderImport.module.css';

export interface PurchaseOrderImportPreviewTableProps {
  parsedDataSummary: {
    orders: any[];
    items: any[];
  };
}

export const PurchaseOrderImportPreviewTable: React.FC<PurchaseOrderImportPreviewTableProps> = ({
  parsedDataSummary,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'items'>('orders');

  const orders = parsedDataSummary.orders || [];
  const items = parsedDataSummary.items || [];

  return (
    <div>
      <div className={styles.toolbar} style={{ justifyContent: 'flex-start' }}>
        <button
          type="button"
          onClick={() => setActiveSubTab('orders')}
          className={`${styles.pillBtn} ${activeSubTab === 'orders' ? styles.pillBtnActive : ''}`}
        >
          Purchase Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('items')}
          className={`${styles.pillBtn} ${activeSubTab === 'items' ? styles.pillBtnActive : ''}`}
        >
          Line Items ({items.length})
        </button>
      </div>

      <div className={styles.tableWrap}>
        {activeSubTab === 'orders' ? (
          <table className={styles.table}>
            <thead className={styles.thead}>
              <tr>
                <th className={styles.th}>PO Number</th>
                <th className={styles.th}>Supplier Name</th>
                <th className={styles.th}>Order Date</th>
                <th className={styles.th}>Lines</th>
                <th className={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 100).map((po, idx) => {
                const poNum = po.PONumber || po.po_number || po.RefNo || po.ref_no || po.DocNo || `PO-${idx + 1}`;
                const supp = po.SupplierName || po.supplier_name || po.AccountName || po.account_name || '-';
                const date = po.PODate || po.po_date || po.VouDate || po.vou_date || '-';
                const lineCount = items.filter((it: any) => {
                  const itPo = it.PONumber || it.po_number || it.RefNo || it.ref_no || it.DocNo;
                  return itPo === poNum;
                }).length;

                return (
                  <tr key={`${poNum}-${idx}`} className={styles.tr}>
                    <td className={styles.td} style={{ fontWeight: 600, color: '#0284c7' }}>{poNum}</td>
                    <td className={styles.td} style={{ fontWeight: 500, color: '#1e293b' }}>{supp}</td>
                    <td className={styles.td} style={{ color: '#64748b' }}>{date}</td>
                    <td className={styles.td}>
                      <span style={{ padding: '0.15rem 0.5rem', backgroundColor: '#f1f5f9', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                        {lineCount || 1} line(s)
                      </span>
                    </td>
                    <td className={styles.td} style={{ color: '#059669', fontWeight: 600 }}>DRAFT</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table className={styles.table}>
            <thead className={styles.thead}>
              <tr>
                <th className={styles.th}>Parent PO</th>
                <th className={styles.th}>Product / Item</th>
                <th className={styles.th}>SKU</th>
                <th className={styles.th}>Quantity</th>
                <th className={styles.th}>Rate</th>
                <th className={styles.th}>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.slice(0, 150).map((it, idx) => {
                const poNum = it.PONumber || it.po_number || it.RefNo || it.ref_no || '-';
                const prod = it.ProductName || it.product_name || it.Product || it.Item || it.item_name || '-';
                const sku = it.SKU || it.sku || it.SKUCode || it.sku_code || '-';
                const qty = it.Quantity || it.qty || it.OrderedQuantity || '1';
                const rate = it.Rate || it.rate || it.UnitPrice || it.CostRate || '-';
                const total = it.Amount || it.amount || it.Total || it.NetAmount || (Number(qty) * Number(rate) || '-');

                return (
                  <tr key={`${poNum}-${sku}-${idx}`} className={styles.tr}>
                    <td className={styles.td} style={{ fontWeight: 600, color: '#0284c7' }}>{poNum}</td>
                    <td className={styles.td} style={{ fontWeight: 500, color: '#1e293b' }}>{prod}</td>
                    <td className={styles.td} style={{ color: '#64748b', fontFamily: 'monospace' }}>{sku}</td>
                    <td className={styles.td} style={{ fontWeight: 600, color: '#0f172a' }}>{qty}</td>
                    <td className={styles.td} style={{ color: '#475569' }}>₹{rate}</td>
                    <td className={styles.td} style={{ fontWeight: 600, color: '#059669' }}>₹{total}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
