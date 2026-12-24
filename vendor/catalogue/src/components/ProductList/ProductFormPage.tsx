import React from 'react';
import { QuickMasterModal } from '@geeksman/core-ui';
import { useProductFormPage } from '../../hooks/useProductFormPage';
import { ProductFormPageDesktop } from './ProductFormPage.desktop';
import { ProductFormPageMobile } from './ProductFormPage.mobile';
import { CustomHSNModal } from './CustomHSNModal';

export type {
  ResourceRuleConfig,
  SubscriptionRuleConfig,
  Variant,
  MetadataItem,
  ProductFormPageProps,
} from '../../hooks/useProductFormPage';

export const ProductFormPage: React.FC = () => {
  const {
    isDesktop,
    props,
    masterCreateConfig,
    setMasterCreateConfig,
    setBrandsList,
    setCategoriesList,
    setGroupsList,
    setHsnList,
    setFormData,
    showToast,
    handleCreateCustomHsn,
  } = useProductFormPage();

  return (
    <>
      {isDesktop ? <ProductFormPageDesktop {...props} /> : <ProductFormPageMobile {...props} />}
      {masterCreateConfig.isOpen && masterCreateConfig.type === 'hsn-masters' && (
        <CustomHSNModal
          key={masterCreateConfig.name || 'new-hsn'}
          isOpen={masterCreateConfig.isOpen}
          initialCode={masterCreateConfig.name || ''}
          onClose={() => setMasterCreateConfig((prev: any) => ({ ...prev, isOpen: false }))}
          onSubmit={handleCreateCustomHsn}
        />
      )}
      {masterCreateConfig.isOpen && masterCreateConfig.type !== 'hsn-masters' && (
        <QuickMasterModal
          isOpen={masterCreateConfig.isOpen}
          onClose={() => setMasterCreateConfig((prev: any) => ({ ...prev, isOpen: false }))}
          title={`New ${masterCreateConfig.label}`}
          endpoint={masterCreateConfig.endpoint}
          initialName={masterCreateConfig.name || ''}
          masterTabUrl={`/#/catalogue-masters?tab=${masterCreateConfig.type}`}
          onSuccess={(newItem: any) => {
            const idStr = String(newItem.id || '');
            const nameStr = newItem.name || masterCreateConfig.name || idStr;
            const itemObj = { id: idStr as any, name: nameStr };
            if (masterCreateConfig.type === 'brands') {
              setBrandsList((prev: any[]) => [...prev.filter((b) => String(b.id) !== idStr), itemObj]);
              setFormData((prev: any) => ({ ...prev, brand_id: idStr }));
              showToast(`Brand "${nameStr}" created successfully`, 'success');
            } else if (masterCreateConfig.type === 'categories') {
              setCategoriesList((prev: any[]) => [...prev.filter((c) => String(c.id) !== idStr), itemObj]);
              setFormData((prev: any) => ({ ...prev, category_id: idStr }));
              showToast(`Category "${nameStr}" created successfully`, 'success');
            } else if (masterCreateConfig.type === 'groups') {
              setGroupsList((prev: any[]) => [...prev.filter((g) => String(g.id) !== idStr), itemObj]);
              setFormData((prev: any) => ({ ...prev, group_id: idStr }));
              showToast(`Group "${nameStr}" created successfully`, 'success');
            } else if (masterCreateConfig.type === 'hsn-masters') {
              const hsnItem = { id: idStr as any, name: nameStr, code: newItem.code || nameStr, gst_rate: newItem.gst_rate ?? 0 };
              setHsnList((prev: any[]) => [...prev.filter((h) => String(h.id) !== idStr), hsnItem]);
              setFormData((prev: any) => ({ ...prev, hsn_id: idStr, tax_percent: Number(newItem.gst_rate ?? prev.tax_percent) }));
              showToast(`HSN "${hsnItem.code}" created successfully`, 'success');
            }
            setMasterCreateConfig((prev: any) => ({ ...prev, isOpen: false }));
          }}
        />
      )}
    </>
  );
};
