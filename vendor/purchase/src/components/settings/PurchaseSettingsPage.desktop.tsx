import React from 'react';
import { Save, Settings } from 'lucide-react';
import { Select, DocumentSeriesManager } from '@geeksman/core-ui';
import { PurchaseSettingsPageViewProps } from './PurchaseSettingsPage.types';
import { PurchaseAgentSettingsFormFields } from '../agent/settings/PurchaseAgentSettingsFormFields';

export const PurchaseSettingsPageDesktop: React.FC<PurchaseSettingsPageViewProps> = ({
  activeBranch,
  onBranchChange,
  branchOptions,
  formData,
  setFormData,
  saving,
  loading,
  onSave,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white shadow-sm">
            <Settings size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Purchase Settings
            </h1>
            <p className="text-xs text-slate-500">
              Configure procurement policies, auto-inwarding, and desk preferences
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Branch Selector */}
          <div className="w-56">
            <Select
              options={branchOptions}
              value={activeBranch}
              onChange={(val) => onBranchChange(val)}
              placeholder="Select branch"
            />
          </div>

          <button
            onClick={onSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] disabled:bg-slate-400 disabled:cursor-not-allowed shadow-sm transition-all"
          >
            <Save size={14} />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>

      {/* Settings Card */}
      <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-7 shadow-xs">
        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="space-y-3">
              <div className="h-4 bg-slate-200 rounded w-48" />
              <div className="h-9 bg-slate-100 rounded-lg w-full" />
              <div className="h-9 bg-slate-100 rounded-lg w-full" />
            </div>
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="h-4 bg-slate-200 rounded w-40" />
              <div className="h-14 bg-slate-50 rounded-lg w-full" />
              <div className="h-14 bg-slate-50 rounded-lg w-full" />
            </div>
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="h-4 bg-slate-200 rounded w-52" />
              <div className="h-9 bg-slate-100 rounded-lg w-full" />
              <div className="h-9 bg-slate-100 rounded-lg w-full" />
            </div>
          </div>
        ) : (
          <PurchaseAgentSettingsFormFields
            formData={formData}
            setFormData={setFormData}
          />
        )}
      </div>

      <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-1">
          Series-Wise Document Numbering (Purchase)
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Configure multi-series sequences for Purchase Orders, Purchase Invoices, GRNs, PRs, and RFQs.
        </p>
        <DocumentSeriesManager domain="PURCHASE" />
      </div>
    </div>
  );
};
