import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { Plus, Trash2 } from 'lucide-react';
import { CHALLAN_UOM_OPTIONS as UOM_OPTIONS, challanStyles as s } from './SalesChallanFormPage.styles';

interface SalesChallanLinesSectionProps {
  variant: 'desktop' | 'mobile';
  isView: boolean;
  formData: any;
  variants: any[];
  updateField: (field: string, value: any) => void;
  handleAddLine: () => void;
  handleRemoveLine: (idx: number) => void;
  handleLineChange: (idx: number, field: string, value: any) => void;
}

export const SalesChallanLinesSection: React.FC<SalesChallanLinesSectionProps> = ({
  variant,
  isView,
  formData,
  variants,
  updateField,
  handleAddLine,
  handleRemoveLine,
  handleLineChange,
}) => {
  if (variant === 'mobile') {
    return (
      <>
        <div style={s.mobileCard}>
          <div style={s.sectionHeaderRow}>
            <h2 style={s.mobileSectionTitle}>
              📦 Item Lines ({formData.lines.length})
            </h2>
            {!isView && (
              <Button variant="secondary" onClick={handleAddLine} style={s.mobileAddBtn}>
                + Add Item
              </Button>
            )}
          </div>

          <div style={s.mobileLinesList}>
            {formData.lines.length === 0 ? (
              <div style={s.mobileEmptyLines}>
                No items added yet. Click "+ Add Item" to add products.
              </div>
            ) : (
              formData.lines.map((line: any, idx: number) => (
                <div
                  key={line.id || line.variant_id || line.line_id || `challan_line_${idx}`}
                  style={s.mobileLineCard}
                >
                  <div style={s.mobileLineHeader}>
                    <span style={s.mobileLineIndex}>Item #{idx + 1}</span>
                    {!isView && (
                      <button type="button" onClick={() => handleRemoveLine(idx)} style={s.mobileRemoveBtn}>
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  <div style={s.mobileLineFields}>
                    <div>
                      <label style={s.mobileFieldLabel}>Product</label>
                      {isView ? (
                        <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{line.product_name_snapshot || line.product_id}</div>
                      ) : (
                        <Select
                          options={variants.map(v => ({
                            label: `${v.product_name || v.name || 'Product'} (${v.sku || v.id})`,
                            value: String(v.id),
                          }))}
                          value={line.variant_id ? String(line.variant_id) : ''}
                          onChange={(val: any) => {
                            const found = variants.find(v => String(v.id) === String(val));
                            handleLineChange(idx, 'variant_id', val);
                            handleLineChange(idx, 'product_id', found?.product_id ? String(found.product_id) : val);
                            handleLineChange(idx, 'product_name_snapshot', found?.product_name || found?.name || '');
                          }}
                          placeholder="Select product..."
                        />
                      )}
                    </div>

                    <div style={s.mobileTwoColGrid}>
                      <div>
                        <label style={s.mobileFieldLabel}>Quantity</label>
                        {isView ? (
                          <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{line.quantity}</span>
                        ) : (
                          <Input type="number" value={line.quantity} onChange={(e) => handleLineChange(idx, 'quantity', parseFloat(e.target.value) || 0)} min={0.01} />
                        )}
                      </div>
                      <div>
                        <label style={s.mobileFieldLabel}>UOM</label>
                        {isView ? (
                          <span style={{ fontSize: '0.82rem' }}>{line.uom || 'PCS'}</span>
                        ) : (
                          <Select options={UOM_OPTIONS} value={line.uom || 'PCS'} onChange={(val: any) => handleLineChange(idx, 'uom', val)} />
                        )}
                      </div>
                    </div>

                    <div style={s.mobileRefillRow}>
                      <input
                        type="checkbox"
                        checked={!!line.is_refillable}
                        onChange={(e) => handleLineChange(idx, 'is_refillable', e.target.checked)}
                        disabled={isView}
                        id={`refillable-${idx}`}
                        style={{ accentColor: '#2563eb' }}
                      />
                      <label htmlFor={`refillable-${idx}`} style={s.mobileRefillLabel}>
                        Refillable Container Tracking
                      </label>
                    </div>

                    {line.is_refillable && (
                      <div style={s.mobileTwoColGrid}>
                        <div>
                          <label style={s.mobileFieldLabel}>Issued Qty</label>
                          <Input type="number" value={line.issued_container_qty ?? 0} onChange={(e) => handleLineChange(idx, 'issued_container_qty', parseFloat(e.target.value) || 0)} disabled={isView} min={0} />
                        </div>
                        <div>
                          <label style={s.mobileFieldLabel}>Returned Qty</label>
                          <Input type="number" value={line.returned_container_qty ?? 0} onChange={(e) => handleLineChange(idx, 'returned_container_qty', parseFloat(e.target.value) || 0)} disabled={isView} min={0} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div style={s.mobileCard}>
          <h2 style={s.mobileRemarksTitle}>
            📝 Remarks & Dispatch Instructions
          </h2>
          <textarea
            rows={3}
            placeholder="Add dispatch instructions or remarks..."
            value={formData.notes || ''}
            onChange={(e) => updateField('notes', e.target.value)}
            disabled={isView}
            style={s.textarea}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <div style={s.desktopCard}>
        <div style={s.desktopSectionHeaderRow}>
          <h2 style={s.desktopSectionTitle}>
            <span>📦</span> Items & Dispatch Lines ({formData.lines.length})
          </h2>
          {!isView && (
            <Button variant="secondary" onClick={handleAddLine} style={s.desktopAddBtn}>
              <Plus size={15} />
              + Add Line Item
            </Button>
          )}
        </div>

        <div style={s.desktopTableWrap}>
          <table style={s.linesTable}>
            <thead>
              <tr style={s.linesHeadRow}>
                <th style={{ ...s.thCell, width: '50px' }}>#</th>
                <th style={{ ...s.thCell, minWidth: '280px' }}>Product / Variant *</th>
                <th style={{ ...s.thCell, width: '120px' }}>Quantity *</th>
                <th style={{ ...s.thCell, width: '140px' }}>UOM</th>
                <th style={{ ...s.thCell, width: '120px' }}>Refillable?</th>
                <th style={{ ...s.thCell, width: '140px' }}>Issued Qty</th>
                <th style={{ ...s.thCell, width: '140px' }}>Returned Containers</th>
                {!isView && <th style={{ ...s.thCell, width: '60px', textAlign: 'center' }}>Action</th>}
              </tr>
            </thead>
            <tbody>
              {formData.lines.length === 0 ? (
                <tr>
                  <td colSpan={isView ? 7 : 8} style={s.desktopEmptyCell}>
                    No items added yet. Click "+ Add Line Item" above or select a Sales Order Reference to auto-fill products.
                  </td>
                </tr>
              ) : (
                formData.lines.map((line: any, idx: number) => (
                  <tr key={line.id || line.variant_id || line.line_id || `challan_line_${idx}`} style={s.desktopLineRow}>
                    <td style={{ ...s.tdCell, fontWeight: 600, color: '#64748b' }}>{idx + 1}</td>
                    <td style={{ ...s.tdCell, position: 'relative' }}>
                      {isView ? (
                        <div style={{ fontWeight: 600, color: '#1e293b' }}>
                          {line.product_name_snapshot || (variants.find(v => String(v.id) === String(line.variant_id))?.name) || line.product_id}
                        </div>
                      ) : (
                        <Select
                          options={variants.map(v => ({
                            label: `${v.product_name || v.name || 'Product'} (${v.sku || v.id})`,
                            value: String(v.id),
                          }))}
                          value={line.variant_id ? String(line.variant_id) : ''}
                          onChange={(val: any) => {
                            const found = variants.find(v => String(v.id) === String(val));
                            handleLineChange(idx, 'variant_id', val);
                            handleLineChange(idx, 'product_id', found?.product_id ? String(found.product_id) : val);
                            handleLineChange(idx, 'product_name_snapshot', found?.product_name || found?.name || '');
                          }}
                          placeholder="Select product..."
                        />
                      )}
                    </td>
                    <td style={s.tdCell}>
                      {isView ? (
                        <span style={{ fontWeight: 600, color: '#1e293b' }}>{line.quantity}</span>
                      ) : (
                        <Input type="number" value={line.quantity} onChange={(e) => handleLineChange(idx, 'quantity', parseFloat(e.target.value) || 0)} min={0.01} step="any" style={s.lineInput} />
                      )}
                    </td>
                    <td style={s.tdCell}>
                      {isView ? (
                        <span>{line.uom || 'PCS'}</span>
                      ) : (
                        <Select options={UOM_OPTIONS} value={line.uom || 'PCS'} onChange={(val: any) => handleLineChange(idx, 'uom', val)} />
                      )}
                    </td>
                    <td style={s.tdCell}>
                      {isView ? (
                        <span style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: line.is_refillable ? '#eff6ff' : '#f1f5f9', color: line.is_refillable ? '#1d4ed8' : '#64748b' }}>
                          {line.is_refillable ? 'Yes' : 'No'}
                        </span>
                      ) : (
                        <label style={s.refillCheckboxLabel}>
                          <input
                            type="checkbox"
                            checked={!!line.is_refillable}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              handleLineChange(idx, 'is_refillable', checked);
                              if (!checked) {
                                handleLineChange(idx, 'issued_container_qty', line.quantity || 0);
                                handleLineChange(idx, 'returned_container_qty', 0);
                              }
                            }}
                            style={s.refillCheckbox}
                          />
                          <span style={s.refillCheckboxText}>Refillable</span>
                        </label>
                      )}
                    </td>
                    <td style={s.tdCell}>
                      {isView ? (
                        <span>{line.issued_container_qty ?? line.quantity ?? 0}</span>
                      ) : (
                        <Input type="number" value={line.issued_container_qty ?? line.quantity ?? 0} onChange={(e) => handleLineChange(idx, 'issued_container_qty', parseFloat(e.target.value) || 0)} min={0} step="any" style={s.lineInput} />
                      )}
                    </td>
                    <td style={s.tdCell}>
                      {isView ? (
                        <span>{line.is_refillable ? (line.returned_container_qty || 0) : '—'}</span>
                      ) : line.is_refillable ? (
                        <Input type="number" value={line.returned_container_qty ?? 0} onChange={(e) => handleLineChange(idx, 'returned_container_qty', parseFloat(e.target.value) || 0)} min={0} style={s.lineInput} />
                      ) : (
                        <span style={s.naHint}>— (N/A)</span>
                      )}
                    </td>
                    {!isView && (
                      <td style={s.desktopRemoveCell}>
                        <button type="button" onClick={() => handleRemoveLine(idx)} style={s.desktopRemoveBtn} title="Remove item">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div style={s.desktopCard}>
        <h2 style={s.desktopRemarksTitle}>
          <span>📝</span> Remarks & Dispatch Instructions
        </h2>
        <textarea
          rows={3}
          placeholder="Add dispatch instructions, transporter vehicle details, or gate pass remarks..."
          value={formData.notes || ''}
          onChange={(e) => updateField('notes', e.target.value)}
          disabled={isView}
          style={s.textarea}
        />
      </div>
    </>
  );
};
