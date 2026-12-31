import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient, Button } from '@geeksman/core-ui';

interface VendorVariantComparison {
  vendor_variant_id: number;
  vendor_name: string;
  product_name: string;
  variant_name: string;
  sku_code: string;
  price: number;
  min_order_qty: number;
  packings: Array<{ unit: string; quantity: number }>;
}

export function VendorCatalogueComparator() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [comparisons, setComparisons] = useState<VendorVariantComparison[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiClient
      .get(`/rfq/vendor-catalogue/compare/${id}`)
      .then((res: any) => {
        if (res.data && res.data.data) {
          setComparisons(res.data.data);
        } else {
          setComparisons([]);
        }
      })
      .catch((err: any) => {
        console.error(err);
        setError('Failed to load comparison data');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const filteredComparisons = comparisons.filter(
    (c) =>
      c.vendor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.sku_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-slate-900 min-h-screen text-slate-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            Vendor Price Comparator
          </h1>
          <p className="text-slate-400 mt-1">
            Compare prices and packings across all mapped vendors for this variant
          </p>
        </div>
        <Button onClick={() => navigate('/rfqs')} variant="primary">
          Back to RFQs
        </Button>
      </div>

      {error && (
        <div className="p-4 mb-4 bg-red-900/50 border border-red-500 rounded-lg text-red-200">
          {error}
        </div>
      )}

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-6">
        <input
          type="text"
          placeholder="Filter by vendor, product name or SKU..."
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredComparisons.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 text-center text-slate-400">
          <p className="text-lg">No mapped vendor variants found.</p>
          <p className="text-sm mt-1">
            Link vendor variants to this product to see side-by-side comparison.
          </p>
        </div>
      ) : (
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-700 text-slate-300 font-semibold text-sm">
                <th className="p-4">Vendor</th>
                <th className="p-4">Product / Variant</th>
                <th className="p-4">Vendor SKU</th>
                <th className="p-4">Price</th>
                <th className="p-4">Min Order Qty</th>
                <th className="p-4">Packings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300 text-sm">
              {filteredComparisons.map((item, idx) => (
                <tr
                  key={idx}
                  id={`row-${item.vendor_variant_id}`}
                  className="hover:bg-slate-700/30 transition-colors"
                >
                  <td className="p-4 font-medium text-slate-100">{item.vendor_name}</td>
                  <td className="p-4">
                    <div>{item.product_name}</div>
                    <div className="text-xs text-slate-500">{item.variant_name}</div>
                  </td>
                  <td className="p-4 font-mono">{item.sku_code}</td>
                  <td className="p-4 text-emerald-400 font-bold">
                    ${item.price.toFixed(2)}
                  </td>
                  <td className="p-4">{item.min_order_qty}</td>
                  <td className="p-4">
                    {item.packings && item.packings.map((pkg, pIdx) => (
                      <span
                        key={pIdx}
                        className="inline-block bg-slate-700 text-slate-300 text-xs px-2 py-1 rounded mr-1"
                      >
                        {pkg.quantity} {pkg.unit}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
