import React from 'react';
import { ConfirmModal, useMediaQuery } from '@geeksman/core-ui';
import { useGRNItems } from '../hooks/useGRNItems';
import { GRNItemsPageDesktop } from './GRNItemsPage.desktop';
import { GRNItemsPageMobile } from './GRNItemsPage.mobile';

export type {
  SourceMode,
  SourceEntityType,
  HeaderFormData,
  GRNItemMetadata,
  GRNItem,
  GRN,
  CatalogueVariant,
  VariantPacking,
  BatchOption,
  ItemFormData,
} from '../hooks/useGRNItems';

export const GRNItemsPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { loading, grn, shared, showDirtyModal, setShowDirtyModal, setIsDirty, goToList } = useGRNItems();

  if (loading || !grn) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1.5rem' }}>
        {[1, 2, 3].map((row) => (
          <div key={row} style={{ height: '64px', borderRadius: '10px', backgroundColor: '#f1f5f9' }} />
        ))}
      </div>
    );
  }

  return (
    <>
      {isDesktop ? <GRNItemsPageDesktop {...shared} /> : <GRNItemsPageMobile {...shared} />}
      <ConfirmModal
        isOpen={showDirtyModal}
        title="Discard changes?"
        message="You have unsaved item form changes. Leave this page?"
        confirmText="Discard"
        cancelText="Stay"
        onConfirm={() => {
          setShowDirtyModal(false);
          setIsDirty(false);
          goToList();
        }}
        onCancel={() => setShowDirtyModal(false)}
      />
    </>
  );
};
