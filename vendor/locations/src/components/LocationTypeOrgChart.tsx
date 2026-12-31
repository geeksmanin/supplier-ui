import React, { useState } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import type { LocationTypeOrgChartProps } from './LocationTypeOrgChart.types';
import { LocationTypeOrgChartDesktop } from './LocationTypeOrgChart.desktop';
import { LocationTypeOrgChartMobile } from './LocationTypeOrgChart.mobile';

export const LocationTypeOrgChart: React.FC<LocationTypeOrgChartProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [zoom, setZoom] = useState<number>(1);

  const viewProps = {
    ...props,
    zoom,
    onZoomIn: () => setZoom((prev) => Math.min(2.0, parseFloat((prev + 0.15).toFixed(2)))),
    onZoomOut: () => setZoom((prev) => Math.max(0.4, parseFloat((prev - 0.15).toFixed(2)))),
    onZoomReset: () => setZoom(1),
  };

  return isDesktop ? (
    <LocationTypeOrgChartDesktop {...viewProps} />
  ) : (
    <LocationTypeOrgChartMobile {...viewProps} />
  );
};
