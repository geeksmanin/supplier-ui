import React from 'react';
import { X, Settings, CheckCircle, GitBranch } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { PurchaseAgentSettingsFormFields } from './PurchaseAgentSettingsFormFields';
import { PurchaseAgentSettingsDrawerViewProps } from './PurchaseAgentSettingsDrawer.types';
import '../PurchaseAgent.css';

export const PurchaseAgentSettingsDrawerDesktop: React.FC<PurchaseAgentSettingsDrawerViewProps> = ({
  isOpen,
  onClose,
  activeBranch,
  onBranchChange,
  branchOptions,
  formData,
  setFormData,
  saving,
  onSave,
}) => {
  if (!isOpen) return null;

  return (
    <div className="purchase-settings-drawer fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-sm flex justify-end" onClick={onClose}>
      <div 
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200"
        style={{ borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Settings size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-800">Purchase Agent Settings</h2>
              <p className="text-xs text-slate-500">Configure procurement & stock defaults</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Branch Selector Bar */}
        <div className="px-5 py-3 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <GitBranch size={14} className="text-emerald-600" />
            <span>Target Branch:</span>
          </div>
          <div className="w-56">
            <Select
              options={branchOptions}
              value={activeBranch}
              onChange={onBranchChange}
            />
          </div>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-5">
          <PurchaseAgentSettingsFormFields formData={formData} setFormData={setFormData} />
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors"
          >
            {saving ? (
              <span>Saving...</span>
            ) : (
              <>
                <CheckCircle size={14} />
                <span>Save Settings</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
