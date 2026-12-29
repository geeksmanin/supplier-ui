import React from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { DocumentScannerModalProps, DocumentScannerView } from './DocumentScannerView';

export type { DocumentScannerModalProps };

export const DocumentScannerModalDesktop: React.FC<DocumentScannerModalProps> = (props) => (
  <DocumentScannerView {...props} />
);

export const DocumentScannerModalMobile: React.FC<DocumentScannerModalProps> = (props) => (
  <DocumentScannerView {...props} />
);

export const DocumentScannerModal: React.FC<DocumentScannerModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (!props.isOpen) return null;
  return isDesktop ? (
    <DocumentScannerModalDesktop {...props} />
  ) : (
    <DocumentScannerModalMobile {...props} />
  );
};
