import React from 'react';
import { SeriesSelectorPill, useDocumentSeries } from '@geeksman/core-ui';

interface SalesChallanSeriesBannerProps {
  documentSeries?: ReturnType<typeof useDocumentSeries>;
  isEdit: boolean;
  isView: boolean;
}

export const SalesChallanSeriesBanner: React.FC<SalesChallanSeriesBannerProps> = ({
  documentSeries,
  isEdit,
  isView,
}) => {
  if (isEdit || isView || !documentSeries || documentSeries.seriesList.length === 0) {
    return null;
  }

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '0.5rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        flexWrap: 'wrap',
      }}
    >
      <SeriesSelectorPill
        seriesList={documentSeries.seriesList}
        selectedSeriesId={documentSeries.selectedSeriesId}
        selectedSeriesCode={documentSeries.selectedSeriesCode}
        nextPreview={documentSeries.nextPreview}
        onSelectSeries={(s) => documentSeries.selectSeriesById(s.id)}
      />
      {documentSeries.selectedSeries && (
        <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
          Next auto number: <strong>{documentSeries.selectedSeries.next_preview}</strong>
        </span>
      )}
    </div>
  );
};
