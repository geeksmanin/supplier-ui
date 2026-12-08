import React from 'react';
import { MobileBottomBanner, Button, Input, Select } from '@geeksman/core-ui';

export const VariantCreateDrawerMobile: React.FC<any> = (props) => {
  const { isOpen, onClose, editingVariant, productsList, productId, setProductId, name, setName, sku, setSku, mrp, setMrp, salePrice, setSalePrice, loading, handleSubmit } = props;
  return (
    <MobileBottomBanner isOpen={isOpen} onClose={onClose} title={editingVariant ? 'Edit Variant' : 'New Variant'}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '12px' }}>
        <Select value={productId} onChange={setProductId} options={[{ value: '', label: 'Select Product' }, ...productsList]} placeholder="Select Product" />
        <Input value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)} placeholder="Variant Name" required />
        <Input value={sku} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSku(e.target.value)} placeholder="SKU Code" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <Input type="number" value={mrp} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMrp(Number(e.target.value))} placeholder="MRP" />
          <Input type="number" value={salePrice} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSalePrice(Number(e.target.value))} placeholder="Sale Price" />
        </div>
        <Button type="submit" disabled={loading} style={{ width: '100%' }}>
          {loading ? 'Saving...' : 'Save Variant'}
        </Button>
      </form>
    </MobileBottomBanner>
  );
};
