import React from 'react';
import { Input, Select } from '@geeksman/core-ui';
import type { RuleCreateFormFieldsProps } from './RuleCreateDrawer.types';

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8rem',
  fontWeight: 700,
  color: '#4b5563',
  marginBottom: '0.35rem',
};

export const RuleCreateFormFields: React.FC<RuleCreateFormFieldsProps> = ({
  variantId, setVariantId, priceLevel, setPriceLevel, priceType, setPriceType,
  unitPrice, setUnitPrice, markupPercent, setMarkupPercent, minQty, setMinQty,
  maxQty, setMaxQty, sequence, setSequence, variantsList, priceLevelsList, isEditing,
}) => (
  <>
    <div>
      <label style={labelStyle}>Variant</label>
      <Select
        value={variantId}
        onChange={(val) => setVariantId(val as string)}
        options={variantsList}
        placeholder="Search and Select Variant"
        disabled={isEditing}
      />
    </div>
    <div style={{ display: 'flex', gap: '0.75rem' }}>
      <div style={{ flex: 1 }}>
        <label style={labelStyle}>Price Level</label>
        <Select
          value={priceLevel}
          onChange={(val) => setPriceLevel(val as string)}
          options={priceLevelsList.map((level) => ({ value: level, label: level }))}
        />
      </div>
      <div style={{ flex: 1 }}>
        <label style={labelStyle}>Price Type</label>
        <Select
          value={priceType}
          onChange={(val) => setPriceType(val as string)}
          options={[
            { value: 'FIXED', label: 'Fixed Price' },
            { value: 'MARKUP', label: 'Markup cost' },
          ]}
        />
      </div>
    </div>
    {priceType === 'FIXED' ? (
      <div>
        <label style={labelStyle}>Unit Price ($)</label>
        <Input type="number" step="0.01" required value={unitPrice} onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)} />
      </div>
    ) : (
      <div>
        <label style={labelStyle}>Markup Percent (%)</label>
        <Input type="number" step="0.1" required value={markupPercent} onChange={(e) => setMarkupPercent(parseFloat(e.target.value) || 0)} />
      </div>
    )}
    <div style={{ display: 'flex', gap: '0.75rem' }}>
      <div style={{ flex: 1 }}>
        <label style={labelStyle}>Min Qty</label>
        <Input type="number" value={minQty} onChange={(e) => setMinQty(parseFloat(e.target.value) || 0)} />
      </div>
      <div style={{ flex: 1 }}>
        <label style={labelStyle}>Max Qty</label>
        <Input type="number" value={maxQty} onChange={(e) => setMaxQty(parseFloat(e.target.value) || 0)} />
      </div>
    </div>
    <div>
      <label style={labelStyle}>Priority / Sequence</label>
      <Input type="number" value={sequence} onChange={(e) => setSequence(parseInt(e.target.value, 10) || 0)} />
    </div>
  </>
);
