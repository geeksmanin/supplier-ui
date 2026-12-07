import React from 'react';
import { useIsMobile } from '../../hooks/useMediaQuery';
import type { DocumentSeries } from '../../services/documentSeriesService';
import { useSeriesPickerState } from './useSeriesPickerState';
import { SeriesPickerModalDesktop } from './SeriesPickerModal.desktop';
import { SeriesPickerModalMobile } from './SeriesPickerModal.mobile';

export interface SeriesPickerModalProps {
  isOpen: boolean;
  title?: string;
  seriesList: DocumentSeries[];
  selectedSeriesCode?: string;
  onSelect: (series: DocumentSeries) => void;
  onClose: () => void;
}

export const SeriesPickerModal: React.FC<SeriesPickerModalProps> = ({
  isOpen,
  title = 'Select Bill / Document Series',
  seriesList,
  selectedSeriesCode,
  onSelect,
  onClose,
}) => {
  const isMobile = useIsMobile();
  const {
    query,
    setQuery,
    activeIndex,
    setActiveIndex,
    filtered,
    searchRef,
    handleKeyDown,
  } = useSeriesPickerState(isOpen, seriesList, selectedSeriesCode, onSelect, onClose);

  if (!isOpen) return null;

  const viewProps = {
    title,
    query,
    onQueryChange: setQuery,
    activeIndex,
    onHoverIndex: setActiveIndex,
    filtered,
    selectedSeriesCode,
    searchRef,
    handleKeyDown,
    onSelect,
    onClose,
  };

  return isMobile ? (
    <SeriesPickerModalMobile {...viewProps} />
  ) : (
    <SeriesPickerModalDesktop {...viewProps} />
  );
};
