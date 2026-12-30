import React from 'react';
import { PricelistListDesktop } from './PricelistList.desktop';
import { PricelistListMobile } from './PricelistList.mobile';
import { PricelistDetail } from './PricelistDetail';
import { PricelistCreateModal } from './PricelistCreateModal';
import { usePricelistList } from '../hooks/usePricelistList';

export const PricelistList: React.FC = () => {
  const {
    isDesktop,
    selectedPricelistId,
    setSelectedPricelistId,
    showModal,
    setShowModal,
    formData,
    setFormData,
    handleSubmit,
    listProps,
  } = usePricelistList();

  if (selectedPricelistId !== null) {
    return <PricelistDetail pricelistId={selectedPricelistId} onBack={() => setSelectedPricelistId(null)} />;
  }

  return (
    <>
      {isDesktop ? <PricelistListDesktop {...listProps} /> : <PricelistListMobile {...listProps} />}
      <PricelistCreateModal
        key={showModal ? 'open' : 'closed'}
        isOpen={showModal}
        isDesktop={isDesktop}
        formData={formData}
        setFormData={setFormData}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
      />
    </>
  );
};
