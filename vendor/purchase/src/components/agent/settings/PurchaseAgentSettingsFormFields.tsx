import React from 'react';
import { Warehouse, Zap, Shield } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { PurchaseAgentSettings } from '../../../hooks/usePurchaseAgentSettings';
import '../PurchaseAgent.css';

export interface PurchaseAgentSettingsFormFieldsProps {
  formData: PurchaseAgentSettings;
  setFormData: React.Dispatch<React.SetStateAction<PurchaseAgentSettings>>;
}

const paymentOptions = [
  { value: 'CREDIT', label: 'Credit (Vendor Ledger)' },
  { value: 'BANK', label: 'Bank Transfer / Cheque' },
  { value: 'CASH', label: 'Cash on Delivery / Counter' },
  { value: 'UPI', label: 'UPI / Digital Payment' },
];

const fastDeskOptions = [
  { value: 'PO', label: 'Purchase Order (PO)' },
  { value: 'INVOICE', label: 'Purchase Invoice (PINV)' },
];

export const PurchaseAgentSettingsFormFields: React.FC<PurchaseAgentSettingsFormFieldsProps> = ({
  formData,
  setFormData,
}) => {
  return (
    <div className="space-y-6">
      {/* Default Storage Warehouse Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <Warehouse size={14} className="text-emerald-600" />
          <span>Default Storage & Landings</span>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-700">Default Storage Location ID</label>
          <input
            type="text"
            value={formData.default_storage_location_id}
            onChange={(e) => setFormData({ ...formData, default_storage_location_id: e.target.value })}
            placeholder="e.g. loc_br_ho_storage (leave blank for branch default)"
            className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <p className="text-[11px] text-slate-400">Incoming stock from approved invoices/arrivals will post to this bin in stock_bin_records.</p>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-700">Default Warehouse Name</label>
          <input
            type="text"
            value={formData.default_warehouse_name || ''}
            onChange={(e) => setFormData({ ...formData, default_warehouse_name: e.target.value })}
            placeholder="e.g. Main Storage Hub"
            className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Auto Stock Inwarding Rules */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <Zap size={14} className="text-amber-500" />
          <span>Double-Entry Auto Inwarding</span>
        </div>
        <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50/50 cursor-pointer transition-colors">
          <input
            type="checkbox"
            checked={formData.auto_stock_in_on_invoice}
            onChange={(e) => setFormData({ ...formData, auto_stock_in_on_invoice: e.target.checked })}
            className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
          />
          <div className="text-xs">
            <span className="font-semibold text-slate-800 block">Auto Stock IN on Invoice Approval</span>
            <span className="text-slate-500">Automatically creates double-entry stock vouchers and credits inventory upon approving purchase invoices.</span>
          </div>
        </label>
        <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50/50 cursor-pointer transition-colors">
          <input
            type="checkbox"
            checked={formData.auto_stock_in_on_arrival}
            onChange={(e) => setFormData({ ...formData, auto_stock_in_on_arrival: e.target.checked })}
            className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
          />
          <div className="text-xs">
            <span className="font-semibold text-slate-800 block">Auto Stock IN on Direct Arrival</span>
            <span className="text-slate-500">Posts bin balance records directly when marking purchase orders as arrived without requiring manual GRN slips.</span>
          </div>
        </label>
      </div>

      {/* Fast Desk & Payment Preferences */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <Shield size={14} className="text-blue-500" />
          <span>Desk Preferences & Policies</span>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700">Default Payment Mode</label>
          <Select
            options={paymentOptions}
            value={formData.default_payment_mode}
            onChange={(val) => setFormData({ ...formData, default_payment_mode: val })}
            placeholder="Select default mode"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700">Fast Purchase Desk Default Document</label>
          <Select
            options={fastDeskOptions}
            value={formData.fast_desk_default_mode}
            onChange={(val) => setFormData({ ...formData, fast_desk_default_mode: val })}
            placeholder="Select default document type"
          />
        </div>
        <div className="pt-2 space-y-2">
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_round_off_enabled}
              onChange={(e) => setFormData({ ...formData, is_round_off_enabled: e.target.checked })}
              className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
            />
            <span>Enable mathematical round-off on fast vouchers</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(formData.voucher_search_products_first)}
              onChange={(e) => setFormData({ ...formData, voucher_search_products_first: e.target.checked })}
              className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
            />
            <span>Show Products before Variants in Voucher Search</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_photo_mandatory}
              onChange={(e) => setFormData({ ...formData, is_photo_mandatory: e.target.checked })}
              className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
            />
            <span>Mandatory invoice photo / challan photo upload</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_reference_mandatory}
              onChange={(e) => setFormData({ ...formData, is_reference_mandatory: e.target.checked })}
              className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
            />
            <span>Mandatory vendor bill / reference number</span>
          </label>
        </div>
      </div>
    </div>
  );
};
