import React from 'react';

export interface AgentStockPlaceholderFieldsProps {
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

export const AgentStockPlaceholderFields: React.FC<AgentStockPlaceholderFieldsProps> = ({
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
    <div className="as-placeholder-section">
      <div className="as-placeholder-title">
        Form Placeholders & Input Guidance
      </div>
      <div className="as-placeholder-desc">
        Customize reference number and narration prompt hints shown to warehouse agents in operational dialogs.
      </div>

      {/* Stock In Placeholders */}
      <div className="as-placeholder-group">
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-brand)' }}>
          📥 Stock In Form
        </div>
        <div className="as-placeholder-grid">
          <div>
            <label className="as-placeholder-label">
              Ref Number Placeholder
            </label>
            <input
              type="text"
              value={stockInRefPlaceholder}
              onChange={(e) => setStockInRefPlaceholder(e.target.value)}
              placeholder="e.g. Vendor Invoice # / Challan #"
              className="as-placeholder-input"
            />
          </div>
          <div>
            <label className="as-placeholder-label">
              Narration Placeholder
            </label>
            <input
              type="text"
              value={stockInNarrationPlaceholder}
              onChange={(e) => setStockInNarrationPlaceholder(e.target.value)}
              placeholder="e.g. Inward consignment inspection notes"
              className="as-placeholder-input"
            />
          </div>
        </div>
      </div>

      {/* Stock Out Placeholders */}
      <div className="as-placeholder-group">
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-danger)' }}>
          📤 Stock Out Form
        </div>
        <div className="as-placeholder-grid">
          <div>
            <label className="as-placeholder-label">
              Ref Number Placeholder
            </label>
            <input
              type="text"
              value={stockOutRefPlaceholder}
              onChange={(e) => setStockOutRefPlaceholder(e.target.value)}
              placeholder="e.g. Delivery Order # / Sales Challan #"
              className="as-placeholder-input"
            />
          </div>
          <div>
            <label className="as-placeholder-label">
              Narration Placeholder
            </label>
            <input
              type="text"
              value={stockOutNarrationPlaceholder}
              onChange={(e) => setStockOutNarrationPlaceholder(e.target.value)}
              placeholder="e.g. Dispatched to clinic via local courier"
              className="as-placeholder-input"
            />
          </div>
        </div>
      </div>

      {/* Stock Transfer Placeholders */}
      <div className="as-placeholder-group">
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-info)' }}>
          🔄 Stock Transfer Form
        </div>
        <div className="as-placeholder-grid">
          <div>
            <label className="as-placeholder-label">
              Ref Number Placeholder
            </label>
            <input
              type="text"
              value={transferRefPlaceholder}
              onChange={(e) => setTransferRefPlaceholder(e.target.value)}
              placeholder="e.g. Transfer Challan # / Memo #"
              className="as-placeholder-input"
            />
          </div>
          <div>
            <label className="as-placeholder-label">
              Narration Placeholder
            </label>
            <input
              type="text"
              value={transferNarrationPlaceholder}
              onChange={(e) => setTransferNarrationPlaceholder(e.target.value)}
              placeholder="e.g. Inter-branch replenishment / bin relocation"
              className="as-placeholder-input"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
