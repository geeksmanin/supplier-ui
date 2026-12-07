import React from 'react';
import { Save, Settings } from 'lucide-react';
import { Select, DocumentSeriesManager } from '@geeksman/core-ui';
import { PurchaseSettingsPageViewProps } from './PurchaseSettingsPage.types';
import { PurchaseAgentSettingsFormFields } from '../agent/settings/PurchaseAgentSettingsFormFields';

export const PurchaseSettingsPageMobile: React.FC<PurchaseSettingsPageViewProps> = ({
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
    <div className="min-h-screen bg-slate-50 pb-28">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-md p-4 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white shadow-sm">
              <Settings size={16} />
            </div>
            <h1 className="text-base font-bold text-slate-900">
              Purchase Settings
            </h1>
          </div>

          <button
            onClick={onSave}
            disabled={saving}
            className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] disabled:bg-slate-400 disabled:cursor-not-allowed shadow-sm transition-all"
          >
            <Save size={13} />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>

        {/* Branch Selector */}
        <div className="mt-3">
          <Select
            options={branchOptions}
            value={activeBranch}
            onChange={(val) => onBranchChange(val)}
            placeholder="Select branch"
          />
        </div>
      </div>

      {/* Settings Content */}
      <div className="p-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          {loading ? (
            <div className="space-y-5 animate-pulse">
              <div className="space-y-2.5">
                <div className="h-4 bg-slate-200 rounded w-40" />
                <div className="h-9 bg-slate-100 rounded-lg w-full" />
                <div className="h-9 bg-slate-100 rounded-lg w-full" />
              </div>
              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <div className="h-4 bg-slate-200 rounded w-36" />
                <div className="h-12 bg-slate-50 rounded-lg w-full" />
                <div className="h-12 bg-slate-50 rounded-lg w-full" />
              </div>
            </div>
          ) : (
            <PurchaseAgentSettingsFormFields
              formData={formData}
              setFormData={setFormData}
            />
          )}
        </div>

        <div className="mt-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 mb-3">
            Document Series (Purchase)
          </h2>
          <DocumentSeriesManager domain="PURCHASE" />
        </div>
      </div>
    </div>
  );
};
