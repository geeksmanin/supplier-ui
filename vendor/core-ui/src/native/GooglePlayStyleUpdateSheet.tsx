import React from 'react';
import { useIsMobile } from '../hooks/useMediaQuery';
import { GooglePlayStyleUpdateSheetMobile } from './GooglePlayStyleUpdateSheet.mobile';
import { GooglePlayStyleUpdateSheetDesktop } from './GooglePlayStyleUpdateSheet.desktop';

export type UpdateSheetSource = 'ota' | 'playstore' | 'msstore';

export interface GooglePlayStyleUpdateSheetProps {
  isOpen: boolean;
  source: UpdateSheetSource;
  appName?: string;
  appIconUrl?: string;
  version?: string;
  sizeLabel?: string;
  lastUpdated?: string;
  title?: string;
  description?: string;
  releaseNotes?: string[];
  primaryLabel?: string;
  secondaryLabel?: string;
  updating?: boolean;
  onPrimaryAction: () => void;
  onDismiss: () => void;
  testId?: string;
}

export const GooglePlayStyleUpdateSheet: React.FC<GooglePlayStyleUpdateSheetProps> = (props) => {
  const isMobile = useIsMobile();
  if (!props.isOpen) return null;
  return isMobile ? (
    <GooglePlayStyleUpdateSheetMobile {...props} />
  ) : (
    <GooglePlayStyleUpdateSheetDesktop {...props} />
  );
};
