import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Select, SelectOption } from '@geeksman/core-ui';
import { AgentStockPlaceholderFields } from './AgentStockPlaceholderFields';
import './StockAgent.css';

export interface AgentStockSettingsFormFieldsProps {
  branchCode: string;
  setBranchCode: (val: string) => void;
  branchOptions: SelectOption[];
  rootWarehouseId: string;
  setRootWarehouseId: (val: string) => void;
  isSingleRoot: boolean;
  rootOptions: SelectOption[];
  storageLocId: string;
  setStorageLocId: (val: string) => void;
  gateLocId: string;
  setGateLocId: (val: string) => void;
  qcLocId: string;
  setQcLocId: (val: string) => void;
  reservedLocId: string;
  setReservedLocId: (val: string) => void;
  damagedLocId: string;
  setDamagedLocId: (val: string) => void;
  locationOptions: SelectOption[];
  isPhotoMandatory: boolean;
  setIsPhotoMandatory: (val: boolean) => void;
  isBalancePhotoMandatory: boolean;
  setIsBalancePhotoMandatory: (val: boolean) => void;
  isReferenceMandatory: boolean;
  setIsReferenceMandatory: (val: boolean) => void;
  isNarrationMandatory: boolean;
  setIsNarrationMandatory: (val: boolean) => void;
  onlyDefaultLocationAllowed: boolean;
  setOnlyDefaultLocationAllowed: (val: boolean) => void;
  imageMaxSizeKB: number | string;
  setImageMaxSizeKB: (val: number | string) => void;
  stockInRefPlaceholder: string;
  setStockInRefPlaceholder: (val: string) => void;
  stockInNarrationPlaceholder: string;
  setStockInNarrationPlaceholder: (val: string) => void;
  stockOutRefPlaceholder: string;
  setStockOutRefPlaceholder: (val: string) => void;
  stockOutNarrationPlaceholder: string;
  setStockOutNarrationPlaceholder: (val: string) => void;
  transferRefPlaceholder: string;
  setTransferRefPlaceholder: (val: string) => void;
  transferNarrationPlaceholder: string;
  setTransferNarrationPlaceholder: (val: string) => void;
}

export const AgentStockSettingsFormFields: React.FC<AgentStockSettingsFormFieldsProps> = ({
  branchCode,
  setBranchCode,
  branchOptions,
  rootWarehouseId,
  setRootWarehouseId,
  isSingleRoot,
  rootOptions,
  storageLocId,
  setStorageLocId,
  gateLocId,
  setGateLocId,
  qcLocId,
  setQcLocId,
  reservedLocId,
  setReservedLocId,
  damagedLocId,
  setDamagedLocId,
  locationOptions,
  isPhotoMandatory,
  setIsPhotoMandatory,
  isBalancePhotoMandatory,
  setIsBalancePhotoMandatory,
  isReferenceMandatory,
  setIsReferenceMandatory,
  isNarrationMandatory,
  setIsNarrationMandatory,
  onlyDefaultLocationAllowed,
  setOnlyDefaultLocationAllowed,
  imageMaxSizeKB,
  setImageMaxSizeKB,
  stockInRefPlaceholder,
  setStockInRefPlaceholder,
  stockInNarrationPlaceholder,
  setStockInNarrationPlaceholder,
  stockOutRefPlaceholder,
  setStockOutRefPlaceholder,
  stockOutNarrationPlaceholder,
  setStockOutNarrationPlaceholder,
  transferRefPlaceholder,
  setTransferRefPlaceholder,
  transferNarrationPlaceholder,
  setTransferNarrationPlaceholder,
}) => {
  return (
    <div className="as-settings-form-fields">
      {/* Branch Selector */}
      <div className="ephemeral-settings-field-group">
        <label className="as-placeholder-label">
          Assigned Branch
        </label>
        <Select
          value={branchCode}
          onChange={(val) => setBranchCode(String(val || ''))}
          options={branchOptions}
          placeholder="Select Branch..."
        />
      </div>

      {/* Root Warehouse */}
      <div className="ephemeral-settings-field-group">
        <div className="ephemeral-settings-header-row">
          <label className="as-placeholder-label">
            Active Root Warehouse
          </label>
          {isSingleRoot && (
            <span className="ephemeral-settings-lock-hint">
              <ShieldCheck size={12} /> Auto-Prefilled & Locked
            </span>
          )}
        </div>
        {isSingleRoot ? (
          <div className="ephemeral-settings-locked-box">
            🏢 {rootOptions[0]?.label || 'Branch Default Warehouse'}
          </div>
        ) : (
          <Select
            value={rootWarehouseId}
            onChange={(val) => setRootWarehouseId(String(val || ''))}
            options={rootOptions}
            placeholder="Select Root Warehouse..."
          />
        )}
      </div>

      {/* 5-Tier Default Operational Locations */}
      <div className="ephemeral-settings-field-group">
        <span className="as-placeholder-title">
          Default Operational Locations
        </span>

        <div className="as-placeholder-grid">
          <div>
            <label className="as-placeholder-label">
              1. Storage (Available Stock)
            </label>
            <Select
              value={storageLocId}
              onChange={(val) => setStorageLocId(String(val || ''))}
              options={locationOptions}
              placeholder="Select Storage Location..."
            />
          </div>

          <div>
            <label className="as-placeholder-label">
              2. Gate Entry (Dock Receiving)
            </label>
            <Select
              value={gateLocId}
              onChange={(val) => setGateLocId(String(val || ''))}
              options={locationOptions}
              placeholder="Select Gate Entry Location..."
            />
          </div>

          <div>
            <label className="as-placeholder-label">
              3. QC Quarantine Area
            </label>
            <Select
              value={qcLocId}
              onChange={(val) => setQcLocId(String(val || ''))}
              options={locationOptions}
              placeholder="Select QC Location..."
            />
          </div>

          <div>
            <label className="as-placeholder-label">
              4. Reserved Stock Area
            </label>
            <Select
              value={reservedLocId}
              onChange={(val) => setReservedLocId(String(val || ''))}
              options={locationOptions}
              placeholder="Select Reserved Location..."
            />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label className="as-placeholder-label">
              5. Damaged / Scrap Area
            </label>
            <Select
              value={damagedLocId}
              onChange={(val) => setDamagedLocId(String(val || ''))}
              options={locationOptions}
              placeholder="Select Damaged Location..."
            />
          </div>
        </div>
      </div>

      {/* Operation Rules & Chat Preferences */}
      <div className="ephemeral-settings-field-group">
        <span className="as-placeholder-title">
          Operation Rules & Preferences
        </span>

        <div className="ephemeral-settings-checkbox-stack">
          <label className="ephemeral-settings-checkbox-label">
            <input
              type="checkbox"
              checked={isPhotoMandatory}
              onChange={(e) => setIsPhotoMandatory(e.target.checked)}
              className="ephemeral-settings-checkbox"
            />
            <div>
              <div className="ephemeral-settings-checkbox-title">Require Photo Attachments</div>
              <div className="ephemeral-settings-checkbox-desc">
                Force users to attach at least one proof photo before recording any stock action
              </div>
            </div>
          </label>

          <label className="ephemeral-settings-checkbox-label">
            <input
              type="checkbox"
              checked={isBalancePhotoMandatory}
              onChange={(e) => setIsBalancePhotoMandatory(e.target.checked)}
              className="ephemeral-settings-checkbox"
            />
            <div>
              <div className="ephemeral-settings-checkbox-title">Require Balance Stock Photos on Stock Out</div>
              <div className="ephemeral-settings-checkbox-desc">
                Force users to attach at least one photo of remaining balance stock when performing Stock Out
              </div>
            </div>
          </label>

          <label className="ephemeral-settings-checkbox-label">
            <input
              type="checkbox"
              checked={isReferenceMandatory}
              onChange={(e) => setIsReferenceMandatory(e.target.checked)}
              className="ephemeral-settings-checkbox"
            />
            <div>
              <div className="ephemeral-settings-checkbox-title">Require Reference Number</div>
              <div className="ephemeral-settings-checkbox-desc">
                Force users to provide a reference number (Challan #, PO #, Memo #) before recording any stock action
              </div>
            </div>
          </label>

          <label className="ephemeral-settings-checkbox-label">
            <input
              type="checkbox"
              checked={isNarrationMandatory}
              onChange={(e) => setIsNarrationMandatory(e.target.checked)}
              className="ephemeral-settings-checkbox"
            />
            <div>
              <div className="ephemeral-settings-checkbox-title">Require Remarks / Narration</div>
              <div className="ephemeral-settings-checkbox-desc">
                Force users to enter remarks or narration explaining the reason for the stock movement
              </div>
            </div>
          </label>

          <label className="ephemeral-settings-checkbox-label">
            <input
              type="checkbox"
              checked={onlyDefaultLocationAllowed}
              onChange={(e) => setOnlyDefaultLocationAllowed(e.target.checked)}
              className="ephemeral-settings-checkbox"
            />
            <div>
              <div className="ephemeral-settings-checkbox-title">Restrict Stock In & Out to Allotted Locations</div>
              <div className="ephemeral-settings-checkbox-desc">
                Only allow product-allotted locations during Stock In and Stock Out (defaults to Sellable Storage if unassigned)
              </div>
            </div>
          </label>

          <div className="ephemeral-settings-compression-box">
            <div className="ephemeral-settings-compression-header">
              <span className="ephemeral-settings-compression-title">
                Max Photo Upload Size (KB)
              </span>
              <span className="ephemeral-settings-compression-badge">
                {imageMaxSizeKB || 100} KB (WebP)
              </span>
            </div>
            <div className="ephemeral-settings-compression-desc">
              Photos will be automatically compressed client-side before upload to conserve bandwidth and speed up chat.
            </div>
            <div className="ephemeral-settings-compression-row">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={imageMaxSizeKB === undefined || imageMaxSizeKB === null ? '' : String(imageMaxSizeKB)}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setImageMaxSizeKB(val);
                }}
                onBlur={() => {
                  const num = Number(imageMaxSizeKB);
                  if (!num || num < 20) {
                    setImageMaxSizeKB(100);
                  } else if (num > 2048) {
                    setImageMaxSizeKB(2048);
                  }
                }}
                placeholder="100"
                className="ephemeral-settings-compression-input"
              />
              <span className="ephemeral-settings-compression-unit">KB per image (20 - 2048 KB, Default: 100 KB)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Placeholders & Input Guidance */}
      <AgentStockPlaceholderFields
        stockInRefPlaceholder={stockInRefPlaceholder}
        setStockInRefPlaceholder={setStockInRefPlaceholder}
        stockInNarrationPlaceholder={stockInNarrationPlaceholder}
        setStockInNarrationPlaceholder={setStockInNarrationPlaceholder}
        stockOutRefPlaceholder={stockOutRefPlaceholder}
        setStockOutRefPlaceholder={setStockOutRefPlaceholder}
        stockOutNarrationPlaceholder={stockOutNarrationPlaceholder}
        setStockOutNarrationPlaceholder={setStockOutNarrationPlaceholder}
        transferRefPlaceholder={transferRefPlaceholder}
        setTransferRefPlaceholder={setTransferRefPlaceholder}
        transferNarrationPlaceholder={transferNarrationPlaceholder}
        setTransferNarrationPlaceholder={setTransferNarrationPlaceholder}
      />
    </div>
  );
};
